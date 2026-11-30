"use server";
import { findDesertJourney } from "@/content/desert-journeys";
import { priceDesertBooking, validateDesertSelection, type DesertSelection } from "@/lib/desert-pricing";
import { getDesertInventory } from "@/lib/desert-inventory";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { submitPublicRequest } from "./requests";
import { isValidWeeklyDepartureDate } from "@/lib/weekly-departures";

export type DesertBookingInput = {
  selection: DesertSelection; fullName: string; email: string; phone: string;
  guests: { name: string; phone: string }[]; notes: string; consent: boolean; website: string;
  requestKey: string; offerVersion?: string;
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
    if (input.selection.slug === "siwa-oasis" && input.selection.mode === "private") {
      const inventory = await getDesertInventory("siwa-oasis");
      const weeklyDay = inventory.weeklyDepartureDay ?? journey.weeklyDepartureDay ?? "none";
      const weeklyStart = inventory.weeklyDepartureStartDate ?? journey.weeklyDepartureStartDate;
      if (weeklyDay !== "none" && !isValidWeeklyDepartureDate(input.selection.requestedDate, weeklyDay, new Date(), weeklyStart)) {
        return { ok: false as const, error: `Choose a future ${weeklyDay} date for the Siwa request.` };
      }
    }
    if (!journey.tiers.some(t => t.id === input.selection.tier)) return { ok: false as const, error: "Choose an accommodation option for this journey." };
    if (!Array.isArray(input.guests) || input.guests.length !== input.selection.travelers || input.guests.some(g => typeof g?.name !== "string" || g.name.trim().length < 2 || g.name.length > 120 || typeof g.phone !== "string" || !/^[+\d\s()-]{6,40}$/.test(g.phone))) return { ok: false as const, error: "Enter a name and mobile number for every traveler." };
    if (inquiry || input.selection.mode === "private") {
      const inventory = await getDesertInventory(journey.slug);
      const result = await submitPublicRequest({ requestType: "trip", productId: inventory.tripId ?? undefined, subjectSlug: journey.slug, subjectTitle: journey.title,
        fullName: input.fullName, email: input.email, phone: input.phone, guestCount: input.selection.travelers,
        termsAccepted: true, notes: input.notes, selections: { kind: "desert-journey-inquiry", ...input.selection, guestRoster: input.guests, priceStatus: "Quote and availability require review; no payment authorized" } });
      return result.ok ? { ok: true as const, reference: result.requestNumber } : result;
    }
    if (!/^[0-9a-f-]{36}$/i.test(input.requestKey) || !isSupabaseServiceConfigured()) return { ok: false as const, error: "Online booking is temporarily unavailable. Please send an inquiry." };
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
    return { ok: true as const, reference: String(data[0].booking_number), paymentToken: String(data[0].payment_token) };
  } catch { return { ok: false as const, error: "Your booking was not confirmed. Check the selection or send an inquiry." }; }
}
