import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { isSafeCatalogUrl } from "@/lib/catalog-media";
import type { TripChoice } from "@/content/trips/types";
import type { DesertOffer } from "./desert-pricing";
import type { WeeklyDepartureDay } from "./weekly-departures";

export type DesertCatalogMedia = {
  hero?: string;
  heroAlt?: string;
  gallery?: { src: string; alt: string; type?: "image" | "video"; poster?: string }[];
  documentUrl?: string;
  documentLabel?: string;
  admin?: {
    duration?: string;
    shortDescription?: string;
    description?: string;
    packageLabel?: string;
    accommodation?: string;
    transportation?: string;
    importantInformation?: string[];
    inclusions?: string[];
    exclusions?: string[];
  };
};

export type DesertDepartureChoice = Pick<TripChoice, "id" | "label" | "detail" | "scheduledAt" | "returnAt" | "soldOut"> & { tripSlug: string; groupId: string; available: boolean };

const safeCatalogMedia = (value: unknown): DesertCatalogMedia | null => {
  if (!value || typeof value !== "object") return null;
  const media = value as Record<string, unknown>;
  const hero = typeof media.hero === "string" && isSafeCatalogUrl(media.hero) ? media.hero : undefined;
  const heroAlt = typeof media.heroAlt === "string" ? media.heroAlt : undefined;
  const gallery = Array.isArray(media.gallery) ? media.gallery.flatMap(item => {
    if (!item || typeof item !== "object") return [];
    const image = item as Record<string, unknown>;
    if (typeof image.src !== "string" || !isSafeCatalogUrl(image.src)) return [];
    const poster = typeof image.poster === "string" && isSafeCatalogUrl(image.poster) ? image.poster : undefined;
    return [{ src: image.src, alt: typeof image.alt === "string" ? image.alt : "", ...(image.type === "video" ? { type: "video" as const } : {}), ...(poster ? { poster } : {}) }];
  }) : undefined;
  const documentUrl = typeof media.documentUrl === "string" && isSafeCatalogUrl(media.documentUrl) ? media.documentUrl : undefined;
  const documentLabel = typeof media.documentLabel === "string" ? media.documentLabel.slice(0, 120) : undefined;
  const rawAdmin = media.admin && typeof media.admin === "object" ? media.admin as Record<string, unknown> : {};
  const readText = (key: string) => typeof rawAdmin[key] === "string" ? (rawAdmin[key] as string).slice(0, 10000) : undefined;
  const readLines = (key: string) => Array.isArray(rawAdmin[key]) ? (rawAdmin[key] as unknown[]).filter((line): line is string => typeof line === "string").slice(0, 80).map(line => line.slice(0, 500)) : undefined;
  const admin = {
    duration: readText("duration"),
    shortDescription: readText("shortDescription"),
    description: readText("description"),
    packageLabel: readText("packageLabel"),
    accommodation: readText("accommodation"),
    transportation: readText("transportation"),
    importantInformation: readLines("importantInformation"),
    inclusions: readLines("inclusions"),
    exclusions: readLines("exclusions"),
  };
  const hasAdmin = Object.values(admin).some(value => Array.isArray(value) ? value.length > 0 : Boolean(value));
  return hero || gallery?.length || documentUrl || hasAdmin ? {
    ...(hero ? { hero } : {}), ...(heroAlt ? { heroAlt } : {}), ...(gallery?.length ? { gallery } : {}),
    ...(documentUrl ? { documentUrl } : {}), ...(documentLabel ? { documentLabel } : {}), ...(hasAdmin ? { admin } : {}),
  } : null;
};

export const getDesertInventory = cache(async (slug: string): Promise<{ tripId: string | null; offers: DesertOffer[]; departureChoices: DesertDepartureChoice[]; unavailable: boolean; weeklyDepartureDay: WeeklyDepartureDay | null; weeklyDepartureStartDate: string | null; media: DesertCatalogMedia | null }> => {
  if (!isSupabaseConfigured()) return { tripId: null, offers: [], departureChoices: [], unavailable: true, weeklyDepartureDay: null, weeklyDepartureStartDate: null, media: null };
  try {
    const db = await createClient();
    const slugs = slug === "white-desert" ? ["white-desert-2-days", "white-desert-3-days"] : [slug];
    const results = await Promise.all(slugs.map(async tripSlug => {
      const { data, error } = await db.from("trips").select("id,media,options,booking_mode,application_required,duration_label,short_description,description,package_label,accommodation,transportation,important_information,inclusions,exclusions,document_url,document_label")
        .eq("slug", tripSlug).eq("is_published", true).abortSignal(AbortSignal.timeout(3000)).maybeSingle();
      return { tripSlug, data, error };
    }));
    if (results.some(result => result.error)) return { tripId: null, offers: [], departureChoices: [], unavailable: true, weeklyDepartureDay: null, weeklyDepartureStartDate: null, media: null };
    const first = results.find(result => result.data)?.data;
    const storedMedia = first?.media && typeof first.media === "object" ? first.media : {};
    const safeTextArray = (value: unknown) => Array.isArray(value) ? value.filter((line): line is string => typeof line === "string").slice(0, 80) : undefined;
    const media = safeCatalogMedia({
      ...storedMedia,
      documentUrl: first?.document_url,
      documentLabel: first?.document_label,
      admin: first ? {
        duration: first.duration_label,
        shortDescription: first.short_description,
        description: first.description,
        packageLabel: first.package_label,
        accommodation: first.accommodation,
        transportation: first.transportation,
        importantInformation: safeTextArray(first.important_information),
        inclusions: safeTextArray(first.inclusions),
        exclusions: safeTextArray(first.exclusions),
      } : undefined,
    });
    const rawWeekday = first?.media?.weeklyDepartureDay;
    const weekdayValues = ["none", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const weeklyDepartureDay = typeof rawWeekday === "string" && weekdayValues.includes(rawWeekday) ? rawWeekday as WeeklyDepartureDay : null;
    const rawStartDate = first?.media?.weeklyDepartureStartDate;
    const weeklyDepartureStartDate = typeof rawStartDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawStartDate)
      && Number.isFinite(Date.parse(`${rawStartDate}T00:00:00.000Z`))
      && new Date(`${rawStartDate}T00:00:00.000Z`).toISOString().slice(0, 10) === rawStartDate ? rawStartDate : null;
    const departureChoices: DesertDepartureChoice[] = results.flatMap(({ data, tripSlug }) => {
      const groups = Array.isArray(data?.options) ? data.options as unknown[] : [];
      return groups.flatMap(rawGroup => {
        if (!rawGroup || typeof rawGroup !== "object") return [];
        const group = rawGroup as Record<string, unknown>;
        if (group.kind !== "date" || typeof group.id !== "string" || !group.id || !Array.isArray(group.choices)) return [];
        const groupId = group.id.slice(0, 100);
        return group.choices.slice(0, 100).flatMap(rawChoice => {
          if (!rawChoice || typeof rawChoice !== "object") return [];
          const choice = rawChoice as Record<string, unknown>;
          if (typeof choice.id !== "string" || typeof choice.label !== "string" || typeof choice.scheduledAt !== "string" || !Number.isFinite(Date.parse(choice.scheduledAt))) return [];
          const scheduledAt = new Date(choice.scheduledAt).toISOString();
          const returnAt = typeof choice.returnAt === "string" && Number.isFinite(Date.parse(choice.returnAt)) ? new Date(choice.returnAt).toISOString() : undefined;
          return [{
            id: choice.id.slice(0, 100), groupId, label: choice.label.slice(0, 120), tripSlug, scheduledAt, available: Date.parse(scheduledAt) > Date.now(),
            ...(typeof choice.detail === "string" ? { detail: choice.detail.slice(0, 240) } : {}),
            ...(returnAt ? { returnAt } : {}), ...(typeof choice.soldOut === "boolean" ? { soldOut: choice.soldOut } : {}),
          } satisfies DesertDepartureChoice];
        });
      });
    });
    const active = results.flatMap(result => {
      const { data, tripSlug } = result;
      const offers = data?.booking_mode === "booking" && !data.application_required && Array.isArray(data?.media?.desertOffers)
        ? (data.media.desertOffers as DesertOffer[]).filter(o => o.confirmed === true && o.version && o.policy && Date.parse(o.validUntil) > Date.now() && Date.parse(o.departureAt) > Date.now()) : [];
      return offers.map(offer => ({ ...offer, tripSlug, capacity: Math.max(0, offer.capacity) }));
    });
    if (active.length && isSupabaseServiceConfigured()) {
      const tripIds = results.flatMap(result => result.data?.id ? [{ id: result.data.id, tripSlug: result.tripSlug }] : []);
      const { data: bookings, error: availabilityError } = await createServiceClient().from("bookings").select("trip_id,scheduled_at,guest_count")
        .in("trip_id", tripIds.map(item => item.id)).in("status", ["pending", "confirmed"]).abortSignal(AbortSignal.timeout(3000));
      if (availabilityError) return { tripId: null, offers: [], departureChoices, unavailable: true, weeklyDepartureDay, weeklyDepartureStartDate, media };
      const offers = active.map(offer => {
        const tripId = tripIds.find(item => item.tripSlug === offer.tripSlug)?.id;
        const booked = (bookings ?? []).filter(b => b.trip_id === tripId && Date.parse(b.scheduled_at) === Date.parse(offer.departureAt)).reduce((sum, b) => sum + Number(b.guest_count), 0);
        return { ...offer, capacity: Math.max(0, offer.capacity - booked) };
      }).filter(offer => offer.capacity > 0);
      return { tripId: results.length === 1 ? first?.id ?? null : null, offers, departureChoices, unavailable: false, weeklyDepartureDay, weeklyDepartureStartDate, media };
    }
    return { tripId: results.length === 1 ? first?.id ?? null : null, offers: [], departureChoices, unavailable: false, weeklyDepartureDay, weeklyDepartureStartDate, media };
  } catch {
    return { tripId: null, offers: [], departureChoices: [], unavailable: true, weeklyDepartureDay: null, weeklyDepartureStartDate: null, media: null };
  }
});
