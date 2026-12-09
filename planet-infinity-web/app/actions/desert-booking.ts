"use server";
import { findDesertJourney } from "@/content/desert-journeys";
import { priceDesertBooking, validateDesertSelection, type DesertSelection } from "@/lib/desert-pricing";
import { getDesertInventory } from "@/lib/desert-inventory";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { submitPublicRequest } from "./requests";
import { isValidConfiguredDepartureChoice, isValidWeeklyDepartureDate } from "@/lib/weekly-departures";

const PAYMENT_PROOF_BUCKET = "payment-proofs";
const PAYMENT_PROOF_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function createDesertPaymentProofUploadTarget(input: {
  tripSlug: string; departureId: string; offerVersion: string; mimeType: string; size: number;
}) {
  const extension = PAYMENT_PROOF_TYPES[input?.mimeType];
  if (!findDesertJourney(input?.tripSlug) || typeof input.departureId !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(input.departureId)
    || typeof input.offerVersion !== "string" || !/^[0-9a-f-]{36}$/i.test(input.offerVersion)
    || !extension || !Number.isInteger(input.size) || input.size < 1 || input.size > 10 * 1024 * 1024) {
    return { ok: false as const, error: "Upload a valid JPG, PNG, or WebP receipt up to 10 MB." };
  }
  if (!isSupabaseServiceConfigured()) return { ok: false as const, error: "Secure receipt upload is not configured." };
  const supabase = createServiceClient();
  const { data: trip } = await supabase.from("trips").select("id,media,booking_mode,application_required,is_published").eq("slug", input.tripSlug).maybeSingle();
  const offers = Array.isArray(trip?.media?.desertOffers) ? trip.media.desertOffers as Record<string, unknown>[] : [];
  const offer = offers.find(item => item.departureId === input.departureId && item.version === input.offerVersion);
  const offerExpiry = typeof offer?.validUntil === "string" ? Date.parse(offer.validUntil) : Number.NaN;
  const departure = typeof offer?.departureAt === "string" ? Date.parse(offer.departureAt) : Number.NaN;
  if (!trip?.is_published || trip.booking_mode !== "booking" || trip.application_required || offer?.confirmed !== true
    || !Number.isFinite(offerExpiry) || offerExpiry <= Date.now()
    || !Number.isFinite(departure) || departure <= Date.now()) {
    return { ok: false as const, error: "This departure is no longer open for receipt upload. Refresh the booking page." };
  }
  const month = new Date().toISOString().slice(0, 7);
  const path = `pending/${month}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await supabase.storage.from(PAYMENT_PROOF_BUCKET).createSignedUploadUrl(path);
  if (error || !data?.token) return { ok: false as const, error: "The secure receipt upload could not start." };
  return { ok: true as const, bucket: PAYMENT_PROOF_BUCKET, path, token: data.token };
}

export type DesertBookingInput = {
  selection: DesertSelection; fullName: string; email: string; phone: string;
  guests: { name: string; phone: string }[]; notes: string; consent: boolean; website: string;
  requestKey: string; offerVersion?: string; paymentMethod?: "paymob" | "manual";
  paymentProof?: { method: "instapay" | "vodafone_cash"; path: string } | null;
};
export async function submitDesertBooking(input: DesertBookingInput, inquiry: boolean) {
  try {
    if (!input || typeof inquiry !== "boolean" || JSON.stringify(input).length > 18000) return { ok: false as const, error: "Check your request details." };
    const journey = findDesertJourney(input.selection?.slug);
    if (!journey || input.website || typeof input.fullName !== "string" || input.fullName.trim().length < 2 || input.fullName.length > 120
      || typeof input.email !== "string" || input.email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)
      || typeof input.phone !== "string" || !/^[+\d\s()-]{6,40}$/.test(input.phone) || input.consent !== true
      || typeof input.notes !== "string" || input.notes.length > 2000) return { ok: false as const, error: "Enter your contact details and accept the policies." };
    const invalid = validateDesertSelection(input.selection); if (invalid) return { ok: false as const, error: invalid };
    const siwaGroupRequest = input.selection.slug === "siwa-oasis" && input.selection.mode === "group" && !input.selection.departureId;
    const configuredGroupRequest = input.selection.mode === "group" && !input.selection.departureId && Boolean(input.selection.dateChoiceId);
    const groupDateRequest = siwaGroupRequest || configuredGroupRequest;
    if (["dune-siwa", "siwa-oasis"].includes(input.selection.slug) && input.selection.mode !== "group") {
      return { ok: false as const, error: input.selection.slug === "dune-siwa" ? "DUNE is a group trip. Choose the January group date." : "Siwa is a group trip. Choose a Thursday date." };
    }
    if (input.selection.mode === "private" || groupDateRequest) {
      const inventory = await getDesertInventory(input.selection.slug);
      const dateChoices = inventory.departureChoices.filter(choice => choice.tripSlug === input.selection.slug);
      if (dateChoices.length && !isValidConfiguredDepartureChoice(input.selection.requestedDate, input.selection.dateChoiceId ?? "", dateChoices)) {
        return { ok: false as const, error: "Choose an upcoming departure from the dates currently listed on the booking page." };
      }
      if (input.selection.slug === "dune-siwa" && (!dateChoices.length || !input.selection.dateChoiceId)) {
        return { ok: false as const, error: "DUNE has no open group date configured. Refresh the page and contact the team." };
      }
      if (configuredGroupRequest && !dateChoices.length) return { ok: false as const, error: "That group date is not configured. Refresh the page and choose a published date." };
      if (input.selection.slug === "siwa-oasis" && !dateChoices.length) {
      const storedWeeklyDay = inventory.weeklyDepartureDay;
      const weeklyDay = storedWeeklyDay ?? journey.weeklyDepartureDay ?? "thursday";
      const weeklyStart = inventory.weeklyDepartureStartDate ?? journey.weeklyDepartureStartDate;
      if (weeklyDay === "none") return { ok: false as const, error: "No Siwa departure dates are currently open. Please contact us or check back later." };
      if (!isValidWeeklyDepartureDate(input.selection.requestedDate, weeklyDay, new Date(), weeklyStart)) {
        return { ok: false as const, error: `Choose a future ${weeklyDay} date for the Siwa request.` };
      }
      }
    }
    if (!journey.tiers.some(t => t.id === input.selection.tier)) return { ok: false as const, error: "Choose an accommodation option for this journey." };
    if (!Array.isArray(input.guests) || input.guests.length !== input.selection.travelers || input.guests.some(g => typeof g?.name !== "string" || g.name.trim().length < 2 || g.name.length > 120 || typeof g.phone !== "string" || !/^[+\d\s()-]{6,40}$/.test(g.phone))) return { ok: false as const, error: "Enter a name and mobile number for every traveler." };
    if (inquiry || input.selection.mode === "private" || groupDateRequest) {
      const inventory = await getDesertInventory(journey.slug);
      const dateChoice = inventory.departureChoices.find(choice => choice.tripSlug === input.selection.slug && choice.id === input.selection.dateChoiceId);
      const result = await submitPublicRequest({ requestType: "trip", productId: inventory.tripId ?? undefined, subjectSlug: journey.slug, subjectTitle: journey.title,
        scheduledAt: dateChoice?.scheduledAt ?? input.selection.requestedDate,
        fullName: input.fullName, email: input.email, phone: input.phone, guestCount: input.selection.travelers,
        termsAccepted: true, notes: input.notes, selections: { kind: "desert-journey-inquiry", ...input.selection, ...(dateChoice ? { selected: { [dateChoice.groupId]: dateChoice.id } } : {}), guestRoster: input.guests, requestKind: groupDateRequest ? "group-booking-request" : "trip-inquiry", priceStatus: "Starting price shown; final room price and availability require review; no payment authorized" } });
      return result.ok ? { ok: true as const, reference: result.requestNumber } : result;
    }
    if (!/^[0-9a-f-]{36}$/i.test(input.requestKey) || !isSupabaseServiceConfigured()) return { ok: false as const, error: "Online booking is temporarily unavailable. Please send an inquiry." };
    const paymentMethod = input.paymentMethod ?? "paymob";
    if (!["paymob", "manual"].includes(paymentMethod)) return { ok: false as const, error: "Choose a valid payment method." };
    if (!inquiry && input.selection.mode === "group" && paymentMethod === "manual"
      && (!input.paymentProof || !["instapay", "vodafone_cash"].includes(input.paymentProof.method)
        || !/^pending\/\d{4}-\d{2}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(input.paymentProof.path))) {
      return { ok: false as const, error: "Upload your InstaPay or Vodafone Cash receipt before submitting." };
    }
    const { tripId, offers } = await getDesertInventory(journey.slug);
    const offer = offers.find(o => o.departureId === input.selection.departureId);
    if (!tripId || !offer || offer.version !== input.offerVersion) return { ok: false as const, error: "This offer has changed. Refresh and review the current price before paying." };
    const quote = priceDesertBooking(input.selection, offer);
    const { data, error } = await createServiceClient().rpc("submit_desert_booking", {
      p_trip_id: tripId, p_request_key: input.requestKey, p_offer_version: offer.version,
      p_selection: input.selection, p_total_piasters: quote.total, p_due_piasters: quote.dueNow,
      p_full_name: input.fullName.trim(), p_email: input.email.trim().toLowerCase(), p_phone: input.phone.trim(),
      p_guests: input.guests, p_notes: input.notes,
    });
    if (error || !data?.[0]?.payment_token) return { ok: false as const, error: "We could not confirm this booking. Availability or pricing may have changed. Refresh before trying again, or send an inquiry." };
    if (paymentMethod === "manual" && !inquiry) {
      const { error: paymentError } = await createServiceClient().rpc("submit_desert_manual_payment", {
        p_payment_token: data[0].payment_token,
        p_payment_method: input.paymentProof!.method,
        p_payment_proof: input.paymentProof!.path,
      });
      if (paymentError) return { ok: false as const, error: `Booking ${String(data[0].booking_number)} was created, but the receipt could not be attached. Retry with the same details or contact Planet Infinity with this reference.` };
      return { ok: true as const, reference: String(data[0].booking_number), receiptPending: true };
    }
    return { ok: true as const, reference: String(data[0].booking_number), paymentToken: String(data[0].payment_token) };
  } catch { return { ok: false as const, error: "Your booking was not confirmed. Check the selection or send an inquiry." }; }
}
