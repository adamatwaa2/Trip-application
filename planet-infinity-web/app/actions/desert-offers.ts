"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { findDesertJourney } from "@/content/desert-journeys";
import type { DesertOffer } from "@/lib/desert-pricing";

export async function saveDesertOffer(tripId: string, input: DesertOffer, previousVersion: string | null, enabled: boolean) {
  await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(tripId) || !input || JSON.stringify(input).length > 15000 || typeof enabled !== "boolean") return { ok: false as const, error: "Invalid offer." };
  const db = await createClient();
  const { data: trip, error } = await db.from("trips").select("slug,media,updated_at").eq("id", tripId).maybeSingle();
  const journey = findDesertJourney(trip?.slug ?? "");
  if (error || !trip || !journey) return { ok: false as const, error: "This is not a desert journey record." };
  if (typeof input.departureId !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(input.departureId)
    || !/(Z|[+-]\d{2}:\d{2})$/.test(input.departureAt) || !/(Z|[+-]\d{2}:\d{2})$/.test(input.validUntil)
    || !Number.isFinite(Date.parse(input.departureAt)) || !Number.isFinite(Date.parse(input.validUntil))
    || Date.parse(input.validUntil) <= Date.now() || Date.parse(input.departureAt) <= Date.now()
    || Date.parse(input.validUntil) > Date.parse(input.departureAt)
    || !Number.isInteger(input.capacity) || input.capacity < 1 || input.capacity > 1000
    || typeof input.policy !== "string" || !input.policy.trim() || input.policy.length > 2000
    || typeof input.transportIncluded !== "boolean"
    || !Array.isArray(input.rates) || !input.rates.length || input.rates.length > 40
    || input.rates.some(r => !journey.tiers.some(t => t.id === r.tier) || !Number.isInteger(r.occupancy) || r.occupancy < 1 || r.occupancy > 4 || !Number.isSafeInteger(r.perPerson) || r.perPerson < 1)
    || new Set(input.rates.map(r => `${r.tier}:${r.occupancy}`)).size !== input.rates.length
    || [input.cairoTransfer, input.safari].some(n => n !== null && (!Number.isSafeInteger(n) || n < 0))
    || (input.depositPercent !== null && (!Number.isInteger(input.depositPercent) || input.depositPercent < 1 || input.depositPercent > 99))
    || (input.djara !== null && (journey.slug !== "white-desert-3-days" || !Number.isInteger(input.djara.capacity) || input.djara.capacity < 1 || input.djara.capacity > 20 || !Number.isSafeInteger(input.djara.perVehicle) || input.djara.perVehicle < 0 || typeof input.djara.confirmed !== "boolean"))) return { ok: false as const, error: "Check future dates, expiry, capacity, room rates, transport and the approved payment policy." };
  const current = Array.isArray(trip.media?.desertOffers) ? trip.media.desertOffers as DesertOffer[] : [];
  const prior = current.find(o => o.departureId === input.departureId);
  if ((prior?.version ?? null) !== previousVersion) return { ok: false as const, error: "This departure changed. Refresh before editing." };
  const version = crypto.randomUUID();
  const offer = { ...input, version, confirmed: enabled, cairoTransfer: input.transportIncluded ? null : input.cairoTransfer, rates: input.rates.map(r => ({ tier: r.tier, occupancy: r.occupancy, perPerson: r.perPerson })) };
  const { data: updated, error: updateError } = await db.from("trips").update({ media: { ...trip.media, desertOffers: [...current.filter(o => o.departureId !== input.departureId), offer] } }).eq("id", tripId).eq("updated_at", trip.updated_at).select("id");
  if (updateError || !updated?.length) return { ok: false as const, error: "The trip changed while saving. Refresh and try again." };
  revalidatePath(`/trips/${journey.slug}`); revalidatePath(`/trips/${journey.slug}/book`); revalidatePath(`/admin/trips/${tripId}`);
  return { ok: true as const, version };
}

export async function removeDesertOffer(tripId: string, departureId: string, version: string) {
  await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(tripId) || !/^[a-zA-Z0-9-]{1,100}$/.test(departureId) || !/^[0-9a-f-]{36}$/i.test(version)) {
    return { ok: false as const, error: "Choose a valid desert departure." };
  }

  const db = await createClient();
  const { data: trip, error } = await db.from("trips").select("id,slug,media,updated_at").eq("id", tripId).maybeSingle();
  const journey = findDesertJourney(trip?.slug ?? "");
  if (error || !trip || !journey) return { ok: false as const, error: "This is not a desert journey record." };

  const current = Array.isArray(trip.media?.desertOffers) ? trip.media.desertOffers as DesertOffer[] : [];
  const prior = current.find(offer => offer.departureId === departureId);
  if (!prior || prior.version !== version) return { ok: false as const, error: "This departure changed. Refresh before removing it." };

  const { count, error: bookingsError } = await db.from("bookings").select("id", { count: "exact", head: true })
    .eq("trip_id", tripId).eq("scheduled_at", prior.departureAt).in("status", ["pending", "confirmed"]);
  if (bookingsError) return { ok: false as const, error: "We could not check existing bookings. Close this date instead of removing it." };
  if ((count ?? 0) > 0) return { ok: false as const, error: "This departure has active bookings. Close it for new guests so existing bookings keep their date." };

  const { data: updated, error: updateError } = await db.from("trips")
    .update({ media: { ...trip.media, desertOffers: current.filter(offer => offer.departureId !== departureId) } })
    .eq("id", tripId).eq("updated_at", trip.updated_at).select("id");
  if (updateError || !updated?.length) return { ok: false as const, error: "The trip changed while removing this date. Refresh and try again." };

  revalidatePath(`/trips/${journey.slug}`);
  revalidatePath(`/trips/${journey.slug}/book`);
  revalidatePath(`/admin/trips/${tripId}`);
  return { ok: true as const };
}
