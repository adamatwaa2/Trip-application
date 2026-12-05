"use server";

import { eventPriceSchedule } from "@/lib/scheduled-event-price";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { parseCairoDateTime } from "@/lib/cairo-datetime";
import {
  catalogMediaExtension,
  isSafeCatalogUrl,
  type CatalogMediaKind,
  validateCatalogMedia,
} from "@/lib/catalog-media";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import {
  normaliseBookingFormFields,
  type BookingFormField,
} from "@/lib/booking-form";
import { SITE_COPY_FIELDS, type SiteCopy } from "@/content/site-copy";
import {
  CATALOG_BACKGROUNDS,
  CATALOG_CHANNELS,
  CATALOG_DEPTHS,
  CATALOG_EXPLORER_MOTIONS,
  CATALOG_FINISHES,
  CATALOG_SURFACES,
  CATALOG_TYPOGRAPHIES,
  isHexColor,
  type CatalogVisualTheme,
} from "@/lib/catalog-visual-theme";
import { normaliseRequestFormTheme, type RequestFormTheme } from "@/lib/request-form";
import type { GalleryLayout, TripOptionGroup } from "@/content/trips/types";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const paymentMethods = ["cash", "bank_transfer", "instapay", "vodafone_cash", "card_terminal", "other"] as const;
const paymentStatuses = ["pending", "recorded", "void"] as const;
const bookingModes = ["booking", "request", "application"] as const;
const CATALOG_MEDIA_BUCKET = "catalog-media";

function text(value: string, max = 2000) { return value.trim().slice(0, max); }
export type ActionResult = { ok: true } | { ok: false; error: string };

export async function inviteAdmin(input: { fullName: string; email: string }): Promise<ActionResult> {
  await requireAdmin();
  const fullName = text(input.fullName, 120);
  const email = text(input.email, 254).toLowerCase();
  if (fullName.length < 2 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: "Enter a name and a valid email address." };
  }
  if (!isSupabaseServiceConfigured()) {
    return { ok: false, error: "Administrator invitations need the Supabase server key to be configured." };
  }

  const supabase = createServiceClient();
  const appUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://planetinfinity.online").replace(/\/$/, "");
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
    redirectTo: `${appUrl}/admin`,
  });
  if (error || !data.user?.id) {
    return { ok: false, error: error?.message || "The administrator invitation could not be sent." };
  }
  const { error: profileError } = await supabase.from("admin_users").upsert({
    id: data.user.id,
    full_name: fullName,
    role: "admin",
    is_active: true,
  });
  if (profileError) {
    return { ok: false, error: "The invitation was created, but access could not be granted. Please try again." };
  }
  revalidatePath("/admin/team");
  return { ok: true };
}

type CatalogMediaInput = {
  planningWindow?: string;
  weeklyDepartureDay?: "none" | "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday";
  weeklyDepartureStartDate?: string;
  backgroundAudio?: string;
  hero?: string;
  heroAlt?: string;
  gallery?: { src: string; alt: string; type?: "image" | "video"; poster?: string }[];
  galleryLayout?: GalleryLayout;
  video?: string;
  visualTheme?: CatalogVisualTheme;
  linkedTripSlug?: string;
};

type CatalogItemInput = {
  bookingFee?: number;
  ticketLabel?: string;
  id?: string;
  kind: "trips" | "events";
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  destinationOrCategory: string;
  durationOrVenue: string;
  meetingPoint: string;
  date?: string;
  endDate?: string;
  departurePoint: string;
  returnPoint: string;
  packageLabel: string;
  accommodation: string;
  transportation: string;
  importantInformation: string[];
  price?: number;
  currency: "EGP" | "USD";
  priceUnit: string;
  capacity?: number;
  bookingMode: (typeof bookingModes)[number];
  applicationRequired: boolean;
  seatSelectionEnabled: boolean;
  songRequestEnabled: boolean;
  seatConfig?: unknown;
  bookingFormFields: BookingFormField[];
  requestFormFields: BookingFormField[];
  optionGroups?: TripOptionGroup[];
  requestFormTheme?: RequestFormTheme;
  paymentProofRequired: boolean;
  inclusions: string[];
  exclusions: string[];
  media: CatalogMediaInput;
  documentUrl: string;
  documentLabel: string;
  published: boolean;
  featured: boolean;
};

type UploadTargetResult =
  | { ok: true; bucket: string; path: string; token: string; publicUrl: string }
  | { ok: false; error: string };

function textList(values: string[]) {
  return values
    .map((value) => text(value, 240))
    .filter(Boolean)
    .slice(0, 80);
}

function normaliseTripOptionGroups(groups: TripOptionGroup[] | undefined): TripOptionGroup[] | null {
  if (!Array.isArray(groups) || groups.length > 20) return groups === undefined ? [] : null;
  try {
    if (JSON.stringify(groups).length > 50_000) return null;
  } catch {
    return null;
  }
  const groupIds = new Set<string>();
  const result: TripOptionGroup[] = [];
  for (const raw of groups as unknown[]) {
    if (!raw || typeof raw !== "object") return null;
    const group = raw as Partial<TripOptionGroup>;
    const kinds = ["date", "package", "variant", "edition", "option"];
    if (typeof group.id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(group.id) || groupIds.has(group.id)
      || !kinds.includes(String(group.kind)) || typeof group.label !== "string" || !text(group.label, 120)
      || !Array.isArray(group.choices) || group.choices.length > 100) return null;
    groupIds.add(group.id);
    const choiceIds = new Set<string>();
    const choices: TripOptionGroup["choices"] = [];
    for (const rawChoice of group.choices as unknown[]) {
      if (!rawChoice || typeof rawChoice !== "object") return null;
      const choice = rawChoice as Record<string, unknown>;
      if (typeof choice.id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,99}$/.test(choice.id) || choiceIds.has(choice.id)
        || typeof choice.label !== "string" || !text(choice.label, 120)) return null;
      choiceIds.add(choice.id);
      const scheduledAt = typeof choice.scheduledAt === "string" ? choice.scheduledAt : undefined;
      const returnAt = typeof choice.returnAt === "string" ? choice.returnAt : undefined;
      if (group.kind === "date" && (!scheduledAt || !Number.isFinite(Date.parse(scheduledAt)))) return null;
      if (scheduledAt && !Number.isFinite(Date.parse(scheduledAt))) return null;
      if (returnAt && (!Number.isFinite(Date.parse(returnAt)) || !scheduledAt || Date.parse(returnAt) <= Date.parse(scheduledAt))) return null;
      if (choice.priceEgp !== undefined && (typeof choice.priceEgp !== "number" || !Number.isFinite(choice.priceEgp) || choice.priceEgp < 0 || choice.priceEgp > 999_999_999)) return null;
      if (choice.priceDeltaEgp !== undefined && (typeof choice.priceDeltaEgp !== "number" || !Number.isFinite(choice.priceDeltaEgp) || Math.abs(choice.priceDeltaEgp) > 999_999_999)) return null;
      choices.push({
        id: choice.id,
        label: text(choice.label, 120),
        ...(typeof choice.detail === "string" && text(choice.detail, 240) ? { detail: text(choice.detail, 240) } : {}),
        ...(scheduledAt ? { scheduledAt: new Date(scheduledAt).toISOString() } : {}),
        ...(returnAt ? { returnAt: new Date(returnAt).toISOString() } : {}),
        ...(typeof choice.duration === "string" && text(choice.duration, 120) ? { duration: text(choice.duration, 120) } : {}),
        ...(typeof choice.priceEgp === "number" ? { priceEgp: choice.priceEgp } : {}),
        ...(typeof choice.priceDeltaEgp === "number" ? { priceDeltaEgp: choice.priceDeltaEgp } : {}),
        ...(typeof choice.soldOut === "boolean" ? { soldOut: choice.soldOut } : {}),
      });
    }
    result.push({
      id: group.id,
      kind: group.kind!,
      label: text(group.label, 120),
      ...(typeof group.hint === "string" && text(group.hint, 240) ? { hint: text(group.hint, 240) } : {}),
      ...(group.kind === "date" ? { required: true } : typeof group.required === "boolean" ? { required: group.required } : {}),
      choices,
    });
  }
  return result;
}

function normaliseMedia(media: CatalogMediaInput): CatalogMediaInput | null {
  const backgroundAudio = text(media.backgroundAudio ?? "",2000);
  const hero = text(media.hero ?? "", 2000);
  const video = text(media.video ?? "", 2000);
  const rawTheme = media.visualTheme;
  const visualLogo = text(rawTheme?.logo ?? "", 2000);
  const visualBackgroundImage = text(rawTheme?.backgroundImage ?? "", 2000);
  const linkedTripSlug = text(media.linkedTripSlug ?? "", 160);
  const galleryLayout = media.galleryLayout === "grid" ? "grid" : media.galleryLayout === "swipe" ? "swipe" : undefined;
  const weeklyDepartureDay = media.weeklyDepartureDay ?? "none";
  const weeklyDepartureDays = ["none", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  const weeklyDepartureStartDate = text(media.weeklyDepartureStartDate ?? "", 10);
  const startTimestamp = Date.parse(`${weeklyDepartureStartDate}T00:00:00.000Z`);
  const requestedDayIndex: Record<string, number> = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
  const primaryColor = text(rawTheme?.primaryColor ?? "", 7);
  const secondaryColor = text(rawTheme?.secondaryColor ?? "", 7);
  const explorerScale = Number(rawTheme?.explorerScale ?? 1);
  const channels = Array.isArray(rawTheme?.channels)
    ? Array.from(new Set(rawTheme.channels.filter((channel) => CATALOG_CHANNELS.includes(channel))))
    : [];
  const gallery = (media.gallery ?? [])
    .map((image) => ({
      src: text(image.src ?? "", 2000),
      alt: text(image.alt ?? "", 240),
      ...(image.type === "video" ? { type: "video" as const } : {}),
      ...(text(image.poster ?? "", 2000) ? { poster: text(image.poster ?? "", 2000) } : {}),
    }))
    .filter((image) => image.src)
    .slice(0, 20);

  if (
    !isSafeCatalogUrl(backgroundAudio) ||
    !isSafeCatalogUrl(hero) ||
    !isSafeCatalogUrl(video) ||
    gallery.some((image) => !isSafeCatalogUrl(image.src)) ||
    !isSafeCatalogUrl(visualLogo) ||
    !isSafeCatalogUrl(visualBackgroundImage) ||
    (linkedTripSlug !== "" && !slugPattern.test(linkedTripSlug)) ||
    (primaryColor !== "" && !isHexColor(primaryColor)) ||
    (secondaryColor !== "" && !isHexColor(secondaryColor)) ||
    (rawTheme?.surface !== undefined && !CATALOG_SURFACES.includes(rawTheme.surface)) ||
    (rawTheme?.finish !== undefined && !CATALOG_FINISHES.includes(rawTheme.finish)) ||
    (rawTheme?.background !== undefined && !CATALOG_BACKGROUNDS.includes(rawTheme.background)) ||
    (rawTheme?.depth !== undefined && !CATALOG_DEPTHS.includes(rawTheme.depth))
    || (rawTheme?.typography !== undefined && !CATALOG_TYPOGRAPHIES.includes(rawTheme.typography))
    || (rawTheme?.explorerMotion !== undefined && !CATALOG_EXPLORER_MOTIONS.includes(rawTheme.explorerMotion))
    || (media.galleryLayout !== undefined && galleryLayout === undefined)
    || !weeklyDepartureDays.includes(weeklyDepartureDay)
    || (weeklyDepartureStartDate !== "" && (!/^\d{4}-\d{2}-\d{2}$/.test(weeklyDepartureStartDate) || !Number.isFinite(startTimestamp) || new Date(startTimestamp).toISOString().slice(0, 10) !== weeklyDepartureStartDate || (weeklyDepartureDay !== "none" && new Date(startTimestamp).getUTCDay() !== requestedDayIndex[weeklyDepartureDay])))
    || !Number.isFinite(explorerScale) || explorerScale < 0.75 || explorerScale > 1.3
  ) {
    return null;
  }

  return {
    ...(backgroundAudio ? { backgroundAudio } : {}),
    ...(media.planningWindow ? { planningWindow: text(media.planningWindow, 120) } : {}),
    weeklyDepartureDay,
    ...(weeklyDepartureStartDate ? { weeklyDepartureStartDate } : {}),
    ...(hero ? { hero, heroAlt: text(media.heroAlt ?? "", 240) } : {}),
    ...(gallery.length ? { gallery } : {}),
    ...(galleryLayout ? { galleryLayout } : {}),
    ...(video ? { video } : {}),
    ...(linkedTripSlug ? { linkedTripSlug } : {}),
    ...(rawTheme ? {
      visualTheme: {
        ...(visualLogo ? { logo: visualLogo, logoAlt: text(rawTheme.logoAlt ?? "", 240) } : {}),
        ...(primaryColor ? { primaryColor } : {}),
        ...(secondaryColor ? { secondaryColor } : {}),
        ...(rawTheme.surface ? { surface: rawTheme.surface } : {}),
        ...(rawTheme.finish ? { finish: rawTheme.finish } : {}),
        ...(rawTheme.background ? { background: rawTheme.background } : {}),
        ...(rawTheme.depth ? { depth: rawTheme.depth } : {}),
        ...(rawTheme.typography ? { typography: rawTheme.typography } : {}),
        ...(rawTheme.explorerMotion ? { explorerMotion: rawTheme.explorerMotion } : {}),
        ...(channels.length ? { channels } : {}),
        explorerScale,
        ...(visualBackgroundImage ? { backgroundImage: visualBackgroundImage } : {}),
      },
    } : {}),
  };
}

export async function createCatalogUploadTarget(input: {
  kind: CatalogMediaKind;
  mimeType: string;
  size: number;
}): Promise<UploadTargetResult> {
  const profile = await requireAdmin();
  const validationError = validateCatalogMedia(input.kind, input.mimeType, input.size);
  const extension = catalogMediaExtension(input.mimeType);

  if (validationError || !extension) {
    return { ok: false, error: validationError ?? "That file type is not supported." };
  }

  const supabase = await createClient();
  const month = new Date().toISOString().slice(0, 7);
  const path = `${profile.id}/${input.kind}/${month}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage
    .from(CATALOG_MEDIA_BUCKET)
    .createSignedUploadUrl(path);

  if (error || !data?.token) {
    return { ok: false, error: "A secure upload could not be started. Please try again." };
  }

  const { data: publicData } = supabase.storage
    .from(CATALOG_MEDIA_BUCKET)
    .getPublicUrl(path);

  return {
    ok: true,
    bucket: CATALOG_MEDIA_BUCKET,
    path,
    token: data.token,
    publicUrl: publicData.publicUrl,
  };
}

export async function createCatalogItem(input: CatalogItemInput): Promise<ActionResult> {
  await requireAdmin();
  if (!["trips", "events"].includes(input.kind)) return { ok: false, error: "Choose a trip or event." };
  if (input.kind === "events" && input.bookingFee !== undefined && (!Number.isFinite(input.bookingFee) || input.bookingFee < 0 || input.bookingFee > 9999999999)) return {ok:false,error:"Enter a valid booking fee."};
  if (
    !text(input.title, 160) ||
    !slugPattern.test(input.slug) ||
    (input.id !== undefined && !uuidPattern.test(input.id)) ||
    !bookingModes.includes(input.bookingMode) ||
    (input.price !== undefined && (!Number.isFinite(input.price) || input.price < 0)) ||
    (input.capacity !== undefined && (!Number.isInteger(input.capacity) || input.capacity < 1))
  ) {
    return { ok: false, error: "Enter a title, a lowercase slug, and valid optional amounts." };
  }

  const media = normaliseMedia(input.media);
  const documentUrl = text(input.documentUrl, 2000);
  if (!media || !isSafeCatalogUrl(documentUrl)) {
    return { ok: false, error: "Use valid http or https links for media and documents." };
  }

  let seatConfig: unknown = {};
  if (input.kind === "trips" && input.seatSelectionEnabled) {
    const serialisedSeatConfig = JSON.stringify(input.seatConfig ?? {});
    if (serialisedSeatConfig.length > 20_000) {
      return { ok: false, error: "The seat layout is too large." };
    }
    seatConfig = input.seatConfig ?? {};
  }
  const bookingFormFields = normaliseBookingFormFields(input.bookingFormFields);
  if (input.kind === "trips" && bookingFormFields === null) {
    return { ok: false, error: "Check the custom booking questions and their options." };
  }
  const requestFormFields = normaliseBookingFormFields(input.requestFormFields);
  if (input.kind === "trips" && requestFormFields === null) {
    return { ok: false, error: "Check the Trip Application questions and their options." };
  }
  const requestFormTheme = normaliseRequestFormTheme(input.requestFormTheme);
  const optionGroups = input.kind === "trips" ? normaliseTripOptionGroups(input.optionGroups) : [];
  if (input.kind === "trips" && optionGroups === null) return { ok: false, error: "Check the Book Now date choices. Each departure needs a valid date, unique ID, and a return after departure." };

  const supabase = await createClient();
  // A routine editor save must not erase an already configured price transition.
  if (input.id) {
    const { data: existing, error: readError } = await supabase.from(input.kind).select("media").eq("id", input.id).maybeSingle();
    if (readError || !existing) return { ok: false, error: "We could not read the existing item. Please retry before saving." };
    const schedule = input.kind === "events" ? eventPriceSchedule(existing.media) : null;
    if (input.kind === "trips" && Array.isArray(existing.media?.desertOffers)) Object.assign(media, { desertOffers: existing.media.desertOffers });
    if (schedule) Object.assign(media, { priceSchedule: schedule });
    if (existing.media?.conceptPreview === true) Object.assign(media, { conceptPreview: true, launchStatus: "draft", planningWindow: media.planningWindow || existing.media.planningWindow });
  }
  const parseDate = parseCairoDateTime;
  let date = input.date ? parseDate(input.date) : null;
  let endDate = input.endDate ? parseDate(input.endDate) : null;
  const dateChoices = optionGroups?.flatMap((group) => group.kind === "date" ? group.choices : []).filter((choice) => choice.scheduledAt && Number.isFinite(Date.parse(choice.scheduledAt))) ?? [];
  if (input.kind === "trips" && dateChoices.length) {
    const sortedDepartures = [...dateChoices].sort((left, right) => Date.parse(left.scheduledAt!) - Date.parse(right.scheduledAt!));
    const firstDeparture = sortedDepartures.find((choice) => Date.parse(choice.scheduledAt!) > Date.now()) ?? sortedDepartures[0];
    date = new Date(firstDeparture.scheduledAt!);
    if (firstDeparture.returnAt) endDate = new Date(firstDeparture.returnAt);
  }
  if (input.date && Number.isNaN(date?.getTime())) return { ok: false, error: "Enter a valid date and time." };
  if (input.endDate && Number.isNaN(endDate?.getTime())) return { ok: false, error: "Enter a valid end or return date and time." };
  if (input.kind === "events" && date && endDate && endDate <= date) return { ok: false, error: "The event must end after it starts. For an overnight event, choose the following date for the end time." };
  if (input.kind === "trips" && date && endDate && endDate <= date) return { ok: false, error: "A trip return must be after departure." };
  const shared = {
    title: text(input.title, 160),
    slug: input.slug,
    short_description: text(input.shortDescription, 320),
    description: text(input.description, 12_000),
    price_egp: input.price ?? null,
    capacity: input.capacity ?? null,
    booking_mode: input.bookingMode,
    application_required: input.applicationRequired,
    media,
    inclusions: textList(input.inclusions),
    exclusions: textList(input.exclusions),
    important_information: textList(input.importantInformation),
    document_url: documentUrl || null,
    document_label: documentUrl
      ? text(input.documentLabel, 120) || `${input.kind === "trips" ? "Trip" : "Event"} information PDF`
      : null,
    is_published: input.published,
    is_featured: input.featured,
  };
  const isUpdate = Boolean(input.id);
  const { error } = input.kind === "trips"
    ? isUpdate
      ? await supabase.from("trips").update({
          ...shared,
          destination: text(input.destinationOrCategory, 240) || null,
          duration_label: text(input.durationOrVenue, 160) || null,
          meeting_point: text(input.meetingPoint, 500) || null,
          departure_at: date?.toISOString() ?? null,
          return_at: endDate?.toISOString() ?? null,
          departure_point: text(input.departurePoint, 500) || null,
          return_point: text(input.returnPoint, 500) || null,
          package_label: text(input.packageLabel, 160) || null,
          accommodation: text(input.accommodation, 1000) || null,
          transportation: text(input.transportation, 1000) || null,
          currency: input.currency,
          price_unit: text(input.priceUnit, 120) || null,
          seat_selection_enabled: input.seatSelectionEnabled,
          song_request_enabled: input.songRequestEnabled,
          seat_config: seatConfig,
          booking_form_fields: bookingFormFields ?? [],
          request_form_fields: requestFormFields ?? [],
          request_form_theme: requestFormTheme,
          payment_proof_required: input.paymentProofRequired,
          options: optionGroups,
        }).eq("id", input.id!)
      : await supabase.from("trips").insert({
          ...shared,
          destination: text(input.destinationOrCategory, 240) || null,
          duration_label: text(input.durationOrVenue, 160) || null,
          meeting_point: text(input.meetingPoint, 500) || null,
          departure_at: date?.toISOString() ?? null,
          return_at: endDate?.toISOString() ?? null,
          departure_point: text(input.departurePoint, 500) || null,
          return_point: text(input.returnPoint, 500) || null,
          package_label: text(input.packageLabel, 160) || null,
          accommodation: text(input.accommodation, 1000) || null,
          transportation: text(input.transportation, 1000) || null,
          currency: input.currency,
          price_unit: text(input.priceUnit, 120) || null,
          seat_selection_enabled: input.seatSelectionEnabled,
          song_request_enabled: input.songRequestEnabled,
          seat_config: seatConfig,
          booking_form_fields: bookingFormFields ?? [],
          request_form_fields: requestFormFields ?? [],
          request_form_theme: requestFormTheme,
          payment_proof_required: input.paymentProofRequired,
          options: optionGroups,
        })
    : isUpdate
      ? await supabase.from("events").update({
          ...shared,
          booking_fee_egp: input.bookingFee ?? 0,
          ticket_label: text(input.ticketLabel ?? "", 120) || null,
          category: text(input.destinationOrCategory, 160) || null,
          venue: text(input.durationOrVenue, 500) || null,
          starts_at: date?.toISOString() ?? null,
          ends_at: endDate?.toISOString() ?? null,
        }).eq("id", input.id!)
      : await supabase.from("events").insert({
          ...shared,
          booking_fee_egp: input.bookingFee ?? 0,
          ticket_label: text(input.ticketLabel ?? "", 120) || null,
          category: text(input.destinationOrCategory, 160) || null,
          venue: text(input.durationOrVenue, 500) || null,
          starts_at: date?.toISOString() ?? null,
          ends_at: endDate?.toISOString() ?? null,
        });
  if (error) return { ok: false, error: "The item could not be saved. The slug may already be in use." };
  revalidatePath(`/admin/${input.kind}`);
  if (input.id) revalidatePath(`/admin/${input.kind}/${input.id}`);
  revalidatePath(input.kind === "trips" ? "/trips" : "/events");
  revalidatePath(input.kind === "trips" ? `/trips/${input.slug}` : `/events/${input.slug}`);
  revalidatePath(input.kind === "trips" ? `/trips/${input.slug}/book` : `/events/${input.slug}/book`);
  revalidatePath("/");
  revalidatePath("/trips");
  revalidatePath("/events");
  revalidatePath("/themes");
  revalidatePath("/explore");
  return { ok: true };
}

export async function recordPayment(input: { bookingId: string; amount: number; method: string; status: string; receivedAt?: string; reference?: string; notes?: string }): Promise<ActionResult> {
  await requireAdmin();
  if (!uuidPattern.test(input.bookingId) || !Number.isFinite(input.amount) || input.amount <= 0 || !paymentMethods.includes(input.method as typeof paymentMethods[number]) || !paymentStatuses.includes(input.status as typeof paymentStatuses[number])) return { ok: false, error: "Enter valid payment details." };
  const receivedAt = input.receivedAt ? new Date(input.receivedAt) : null;
  if (input.receivedAt && Number.isNaN(receivedAt?.getTime())) return { ok: false, error: "Enter a valid payment date." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("record_manual_payment", { p_booking_id: input.bookingId, p_amount: input.amount, p_method: input.method, p_status: input.status, p_received_at: receivedAt?.toISOString() ?? null, p_reference: text(input.reference ?? "", 200) || null, p_notes: text(input.notes ?? "") || null });
  if (error) {
    if (error.message.includes("Invalid payment method")) {
      return { ok: false, error: "This payment method needs the latest database update. Publish the latest update, then try again." };
    }
    return { ok: false, error: "The payment could not be recorded." };
  }
  revalidatePath("/admin/payments"); revalidatePath("/admin/bookings");
  return { ok: true };
}

export async function savePolicy(input: { id: string; body: string; version: string; active: boolean }): Promise<ActionResult> {
  await requireAdmin();
  if (!uuidPattern.test(input.id) || !text(input.version, 80)) return { ok: false, error: "A policy version is required." };
  const supabase = await createClient();
  const { error } = await supabase.from("policies").update({ body: input.body.trim(), version: text(input.version, 80), is_active: input.active }).eq("id", input.id);
  if (error) return { ok: false, error: "The policy could not be saved." };
  revalidatePath("/admin/settings"); revalidatePath("/policies/[slug]", "page");
  return { ok: true };
}

export async function saveSiteCopy(input: SiteCopy): Promise<ActionResult> {
  await requireAdmin();
  const rows = SITE_COPY_FIELDS.map((field) => ({
    key: field.key,
    value: text(input[field.key] ?? "", 4000) || field.fallback,
    label: field.label,
    is_public: true,
    updated_at: new Date().toISOString(),
  }));
  const supabase = await createClient();
  const { error } = await supabase.from("settings").upsert(rows, { onConflict: "key" });
  if (error) return { ok: false, error: "The website copy could not be saved." };
  revalidatePath("/");
  revalidatePath("/events");
  revalidatePath("/trips");
  revalidatePath("/themes");
  revalidatePath("/careers");
  revalidatePath("/explore");
  revalidatePath("/admin/pages");
  revalidatePath("/admin/settings");
  return { ok: true };
}

export async function saveCareersForm(input: BookingFormField[]): Promise<ActionResult> {
  await requireAdmin();
  const fields = normaliseBookingFormFields(input);
  if (fields === null) return { ok: false, error: "Check the Careers questions and their choices." };
  const supabase = await createClient();
  const { error } = await supabase.from("settings").upsert({
    key: "careers_form_fields",
    value: JSON.stringify(fields),
    label: "Careers application questions",
    is_public: true,
    updated_at: new Date().toISOString(),
  }, { onConflict: "key" });
  if (error) return { ok: false, error: "The Careers questions could not be saved." };
  revalidatePath("/careers");
  revalidatePath("/admin/pages");
  return { ok: true };
}

export async function updateCustomerNotes(input: { customerId: string; notes: string }): Promise<ActionResult> {
  await requireAdmin();
  if (!uuidPattern.test(input.customerId)) return { ok: false, error: "Invalid customer reference." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("customers")
    .update({ notes: text(input.notes, 4000) || null })
    .eq("id", input.customerId);
  if (error) return { ok: false, error: "Customer notes could not be saved." };
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${input.customerId}`);
  return { ok: true };
}


