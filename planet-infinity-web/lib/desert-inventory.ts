import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";
import type { DesertOffer } from "./desert-pricing";

export const getDesertInventory = cache(async (slug: string): Promise<{ tripId: string | null; offers: DesertOffer[]; unavailable: boolean }> => {
  if (!isSupabaseConfigured()) return { tripId: null, offers: [], unavailable: true };
  try {
    const db = await createClient();
    const { data, error } = await db.from("trips").select("id,media,booking_mode,application_required")
      .eq("slug", slug).eq("is_published", true).abortSignal(AbortSignal.timeout(3000)).maybeSingle();
    if (error) return { tripId: null, offers: [], unavailable: true };
    const offers = data?.booking_mode === "booking" && !data.application_required && Array.isArray(data?.media?.desertOffers)
      ? (data.media.desertOffers as DesertOffer[]).filter(o => o.confirmed === true && o.version && o.policy && Date.parse(o.validUntil) > Date.now() && Date.parse(o.departureAt) > Date.now()) : [];
    if (offers.length && data && isSupabaseServiceConfigured()) {
      const { data: bookings, error: availabilityError } = await createServiceClient().from("bookings").select("scheduled_at,guest_count")
        .eq("trip_id", data.id).in("status", ["pending", "confirmed"]).abortSignal(AbortSignal.timeout(3000));
      if (availabilityError) return { tripId: data.id, offers: [], unavailable: true };
      return { tripId: data.id, offers: offers.map(offer => ({ ...offer, capacity: Math.max(0, offer.capacity - (bookings ?? []).filter(b => Date.parse(b.scheduled_at) === Date.parse(offer.departureAt)).reduce((sum, b) => sum + Number(b.guest_count), 0)) })).filter(o => o.capacity > 0), unavailable: false };
    }
    return { tripId: data?.id ?? null, offers: [], unavailable: false };
  } catch { return { tripId: null, offers: [], unavailable: true }; }
});
