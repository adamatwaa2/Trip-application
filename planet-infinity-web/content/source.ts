/**
 * Planet Infinity's public catalogue source.
 *
 * Supabase is the operational source whenever the new project is configured.
 * Local content remains a safe fallback while the database has no published
 * catalogue yet. The legacy Shopify files are not imported or executed.
 */
import "server-only";
import { publicReadSignal } from "@/lib/supabase/public-read";
import { eventPriceAt } from "@/lib/scheduled-event-price";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient,isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { EVENTS, FEATURED_EVENTS, allEvents, findEvent, type PlanetEvent } from "./events";
import { FEATURED_TRIPS, TRIPS, allTrips, findTrip, type Trip } from "./trips";
import { SOCOTRA_TRIP } from "./socotra";

type DatabaseTrip = {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  destination: string | null;
  duration_label: string | null;
  departure_at: string | null;
  meeting_point: string | null;
  return_at: string | null;
  departure_point: string | null;
  return_point: string | null;
  package_label: string | null;
  accommodation: string | null;
  transportation: string | null;
  important_information: string[];
  price_egp: number | null;
  currency: "EGP" | "USD";
  price_unit: string | null;
  capacity: number | null;
  booking_mode: Trip["bookingMode"];
  application_required: boolean;
  seat_selection_enabled: boolean;
  seat_config: Trip["seat"] | null;
  booking_form_fields: Trip["bookingFormFields"];
  payment_proof_required: boolean;
  song_request_enabled: boolean;
  document_url: string | null;
  document_label: string | null;
  is_featured: boolean;
  media: Trip["media"] | null;
  inclusions: string[];
  exclusions: string[];
  itinerary: Trip["itinerary"];
  options: Trip["optionGroups"];
};
type DatabaseEvent = {
  booking_fee_egp: number;
  ticket_label: string | null;
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  category: string | null;
  venue: string | null;
  starts_at: string | null;
  ends_at: string | null;
  price_egp: number | null;
  capacity: number | null;
  booking_mode: PlanetEvent["bookingMode"];
  application_required: boolean;
  document_url: string | null;
  document_label: string | null;
  important_information: string[];
  is_featured: boolean;
  media: PlanetEvent["media"] | null;
  ticket_options: PlanetEvent["ticketOptions"];
  inclusions: string[];
  exclusions: string[];
};

function dateParts(value: string | null) {
  if (!value) return {};
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return {};
  return { date: new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", day: "numeric", month: "short", year: "numeric" }).format(date), time: new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit" }).format(date) };
}
function mapTrip(row: DatabaseTrip): Trip {
  const departure = dateParts(row.departure_at);
  const returning = dateParts(row.return_at);
  return { id: row.id, slug: row.slug, title: row.title, shortDescription: row.short_description, description: row.description ? row.description.split("\n").filter(Boolean) : [], destination: row.destination ?? "Trip", duration: row.duration_label ?? undefined, meetingPoint: row.meeting_point ?? undefined, scheduledAt: row.departure_at ?? undefined, departureDate: departure.date, returnDate: returning.date, departureTime: departure.time, returnTime: returning.time, departurePoint: row.departure_point ?? undefined, returnPoint: row.return_point ?? undefined, packageLabel: row.package_label ?? undefined, accommodation: row.accommodation ?? undefined, transportation: row.transportation ?? undefined, priceEgp: row.price_egp ?? undefined, currency: row.currency ?? "EGP", priceUnit: row.price_unit ?? undefined, featured: row.is_featured, bookingMode: row.booking_mode, applicationRequired: row.application_required, tripSelectionEnabled: Array.isArray(row.options) && row.options.length > 0, seatBookingEnabled: row.seat_selection_enabled, optionGroups: row.options, seat: row.seat_selection_enabled && row.seat_config?.layout ? row.seat_config : undefined, bookingFormFields: row.booking_form_fields ?? [], paymentProofRequired: row.payment_proof_required, songRequestEnabled: row.song_request_enabled, document: row.document_url ? { url: row.document_url, label: row.document_label ?? "Trip information PDF" } : undefined, media: row.media ?? {}, included: row.inclusions, notIncluded: row.exclusions, itinerary: row.itinerary, importantInformation: row.important_information };
}
function mapEvent(row: DatabaseEvent): PlanetEvent {
  const starts = dateParts(row.starts_at); const ends = dateParts(row.ends_at);
  return { id: row.id, slug: row.slug, title: row.title, shortDescription: row.short_description, description: row.description ? row.description.split("\n").filter(Boolean) : [], bookingFeeEgp: Number(row.booking_fee_egp ?? 0), ticketLabel: row.ticket_label ?? undefined, category: row.category ?? "Event", venue: row.venue ?? undefined, eventDate: starts.date, startsAt: row.starts_at ?? undefined, endsAt: row.ends_at ?? undefined, startTime: starts.time, endTime: ends.time, priceEgp: eventPriceAt(row.price_egp, row.media), currency: "EGP", capacity: row.capacity ?? undefined, featured: row.is_featured, bookingMode: row.booking_mode, applicationRequired: row.application_required, ticketSelectionEnabled: Array.isArray(row.ticket_options) && row.ticket_options.length > 0, quantityEnabled: false, ticketOptions: row.ticket_options, document: row.document_url ? { url: row.document_url, label: row.document_label ?? "Event information PDF" } : undefined, media: row.media ?? {}, whatIsIncluded: row.inclusions, whatIsNotIncluded: row.exclusions, importantInformation: row.important_information };
}

async function databaseTrips(onUnavailable?: () => void): Promise<Trip[] | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const signal = publicReadSignal();
  const baseColumns = "id, slug, title, short_description, description, destination, duration_label, departure_at, return_at, meeting_point, departure_point, return_point, package_label, accommodation, transportation, important_information, price_egp, currency, price_unit, capacity, booking_mode, application_required, seat_selection_enabled, seat_config, booking_form_fields, payment_proof_required, document_url, document_label, is_featured, media, inclusions, exclusions, itinerary, options";
  let tripQuery = supabase.from("trips").select(`${baseColumns}, song_request_enabled`).order("departure_at", { ascending: true, nullsFirst: false });
  tripQuery = tripQuery.eq("is_published", true).abortSignal(signal);
  let { data, error } = await tripQuery;
  // Keep the public catalogue online while a newly deployed optional field is
  // waiting for its database migration. Core trip and booking data must not
  // disappear just because the playlist toggle is not available yet.
  if (error?.code === "42703" && error.message.includes("song_request_enabled")) {
    let fallbackQuery = supabase.from("trips").select(baseColumns).order("departure_at", { ascending: true, nullsFirst: false });
    fallbackQuery = fallbackQuery.eq("is_published", true).abortSignal(signal);
    const fallback = await fallbackQuery;
    data = fallback.data?.map((row) => ({ ...row, song_request_enabled: false })) ?? null;
    error = fallback.error;
  }
  // An empty operational catalogue is not a valid replacement for the
  // local fallback. This keeps the public site usable immediately after the
  // database schema is created, before the team publishes its first trip.
  if (error) {
    onUnavailable?.();
    console.warn("Public trip catalogue read failed", error.code || "request_failed");
    return null;
  }
  if (!data?.length) return null;
  return (data as unknown as DatabaseTrip[]).map(mapTrip);
}
async function databaseEvents(): Promise<PlanetEvent[] | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const signal = publicReadSignal();
  let eventQuery = supabase.from("events").select("id, slug, title, short_description, description, category, venue, starts_at, ends_at, important_information, price_egp, booking_fee_egp, ticket_label, capacity, booking_mode, application_required, document_url, document_label, is_featured, media, ticket_options, inclusions, exclusions").order("starts_at", { ascending: true, nullsFirst: false });
  if (process.env.NODE_ENV !== "development") eventQuery = eventQuery.eq("is_published", true);
  const { data, error } = await eventQuery.abortSignal(signal);
  // The configured catalogue controls visibility even when it has no published events.
  if (error || !data?.length) return [];
  const events=(data as unknown as DatabaseEvent[]).map(mapEvent);
  if(isSupabaseServiceConfigured()){
    await Promise.all(events.filter(e=>e.slug==="halloween-party-2026").map(async event=>{
      const {data:summary}=await createServiceClient().rpc("event_sales_summary",{p_event_id:event.id}).abortSignal(signal);
      if(summary?.nextPrice)event.priceEgp=Number(summary.nextPrice);
    }));
  }
  return events;
}

export function dataSource(): "local" | "supabase" { return isSupabaseConfigured() ? "supabase" : "local"; }
function withSocotra(trips: Trip[]): Trip[] {
  const configured = trips.find(trip => trip.slug === SOCOTRA_TRIP.slug);
  // Keep the curated trip content, but use the visual identity saved in Admin.
  const socotra: Trip = {
    ...SOCOTRA_TRIP,
    media: {
      ...SOCOTRA_TRIP.media,
      visualTheme: {
        ...SOCOTRA_TRIP.media.visualTheme,
        ...configured?.media.visualTheme,
      },
    },
  };
  return [...trips.filter(trip => trip.slug !== SOCOTRA_TRIP.slug), socotra];
}
export async function getTrips(): Promise<Trip[]> { return withSocotra((await databaseTrips()) ?? TRIPS); }
export async function getTripCatalogue() {
  let temporarilyUnavailable = false;
  const items = await databaseTrips(() => { temporarilyUnavailable = true; });
  // Architecture fixtures are useful for direct developer testing, but they
  // must never become public catalogue content when Supabase is unavailable.
  return { trips: withSocotra(items ?? TRIPS), temporarilyUnavailable };
}
export async function getListedTrips() {
  const { trips, temporarilyUnavailable } = await getTripCatalogue();
  return { trips: trips.filter((item) => (item.media.visualTheme?.channels ?? ["trips"]).includes("trips")), usingDemoData: false, temporarilyUnavailable };
}
export async function getFeaturedTrips(): Promise<Trip[]> { const items = await databaseTrips(); return withSocotra(items === null ? FEATURED_TRIPS : items.filter((item) => item.featured)); }
export async function getTripBySlug(slug: string, onUnavailable?: () => void): Promise<Trip | undefined> {
  if (slug === SOCOTRA_TRIP.slug) return withSocotra((await databaseTrips()) ?? []).find(trip => trip.slug === slug) ?? SOCOTRA_TRIP;
  const items = await databaseTrips(onUnavailable);
  if (items === null) return findTrip(slug);
  const trip = items.find((item) => item.slug === slug);
  if (!trip?.seatBookingEnabled || !trip.seat) return trip;

  const supabase = await createClient();
  const { data } = await supabase.rpc("trip_taken_seats", { p_trip_id: trip.id });
  const liveTaken = (data ?? [])
    .map((row: { seat_number?: unknown }) => Number(row.seat_number))
    .filter((seat: number) => Number.isInteger(seat));
  return {
    ...trip,
    seat: {
      ...trip.seat,
      taken: Array.from(new Set([...(trip.seat.taken ?? []), ...liveTaken])),
    },
  };
}
export async function getTripSlugs(): Promise<string[]> { const items = await databaseTrips(); return Array.from(new Set([...(items === null ? allTrips().map((trip) => trip.slug) : items.map((trip) => trip.slug)), SOCOTRA_TRIP.slug])); }
export async function getEvents(): Promise<PlanetEvent[]> { return (await databaseEvents()) ?? EVENTS; }
export async function getListedEvents(): Promise<{ events: PlanetEvent[]; usingDemoData: boolean }> {
  const items = await databaseEvents();
  const events = items ?? EVENTS;
  return { events: events.filter((item) => (item.media.visualTheme?.channels ?? ["events"]).includes("events")), usingDemoData: false };
}

export async function getCrossListedTrips(channel: "events" | "themes"): Promise<Trip[]> {
  const trips = (await databaseTrips()) ?? TRIPS;
  return trips.filter((item) => item.media.visualTheme?.channels?.includes(channel));
}

export async function getThemedEvents(): Promise<PlanetEvent[]> {
  const events = (await databaseEvents()) ?? EVENTS;
  return events.filter((item) => item.media.visualTheme?.channels?.includes("themes"));
}
export async function getFeaturedEvents(): Promise<PlanetEvent[]> { const items = await databaseEvents(); return items === null ? FEATURED_EVENTS : items.filter((item) => item.featured); }
export async function getEventBySlug(slug: string): Promise<PlanetEvent | undefined> { const items = await databaseEvents(); return items === null ? findEvent(slug) : items.find((item) => item.slug === slug); }
export async function getEventSlugs(): Promise<string[]> { const items = await databaseEvents(); return items === null ? allEvents().map((event) => event.slug) : items.map((event) => event.slug); }
