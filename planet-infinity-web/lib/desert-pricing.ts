/** Integer piasters throughout. Client calculations are explanatory; the locked DB offer is authoritative. */
import { cairoToday } from "./weekly-departures";
export type DesertSelection = {
  slug: string; mode: "group" | "private"; departureId: string; requestedDate: string; dateChoiceId?: string;
  travelers: number; tier: string; rooms: { occupancy: number; count: number }[];
  cairoTransfer: boolean; safariTravelers: number; djaraVehicles: number; payment: "full" | "deposit";
};
export type DesertOffer = {
  version: string; confirmed: true; departureId: string; departureAt: string; validUntil: string; capacity: number;
  rates: { tier: string; occupancy: number; perPerson: number }[];
  transportIncluded: boolean; cairoTransfer: number | null; safari: number | null;
  djara: { perVehicle: number; capacity: number; confirmed: boolean } | null;
  depositPercent: number | null; policy: string;
  /** The database trip attached to this offer when two programs share one page. */
  tripSlug?: string;
};
export type PriceLine = { label: string; quantity: number; unit: string; unitAmount: number; amount: number };
export function defaultDesertBookingMode(slug: string, hasGroupOffer: boolean, inquiryOnly: boolean): "group" | "private" {
  if (["siwa-oasis", "dune-siwa"].includes(slug)) return "group";
  return hasGroupOffer && !inquiryOnly ? "group" : "private";
}
export function validateDesertSelection(s: DesertSelection, now = Date.now()): string | null {
  if (!s || !["group", "private"].includes(s.mode) || !["full", "deposit"].includes(s.payment)) return "Choose a valid booking type and payment option.";
  if (["dune-siwa", "siwa-oasis"].includes(s.slug) && s.mode !== "group") return s.slug === "dune-siwa" ? "DUNE is a group departure. Choose its published group date." : "Siwa departures are group trips. Choose a Thursday group date.";
  if (!Number.isInteger(s.travelers) || s.travelers < 1 || s.travelers > 40) return "Choose 1–40 travelers.";
  if (!Array.isArray(s.rooms) || !s.rooms.length || s.rooms.length > 4 || s.rooms.some(r => !Number.isInteger(r.occupancy) || r.occupancy < 1 || r.occupancy > 4 || !Number.isInteger(r.count) || r.count < 1 || r.count > 40)) return "Choose a valid room distribution.";
  if (s.rooms.reduce((n, r) => n + r.occupancy * r.count, 0) !== s.travelers) return "Room occupancy must match the number of travelers.";
  if (typeof s.cairoTransfer !== "boolean" || !Number.isInteger(s.safariTravelers) || s.safariTravelers < 0 || s.safariTravelers > s.travelers || !Number.isInteger(s.djaraVehicles) || s.djaraVehicles < 0 || s.djaraVehicles > 10) return "Check your add-on quantities.";
  if (s.safariTravelers && !["siwa-oasis", "dune-siwa"].includes(s.slug)) return "Siwa safari is available only for Siwa and DUNE.";
  if (s.cairoTransfer && !["white-desert-2-days", "white-desert-3-days"].includes(s.slug)) return "The Cairo transfer add-on is available only for White Desert programs.";
  if (s.djaraVehicles && (s.slug !== "white-desert-3-days" || s.travelers < 4)) return "Djara requires the 3-day White Desert program and at least 4 travelers.";
  if (typeof s.tier !== "string" || !s.tier || s.tier.length > 80) return "Choose accommodation.";
  if (s.dateChoiceId !== undefined && (typeof s.dateChoiceId !== "string" || s.dateChoiceId.length > 100)) return "Choose a valid departure date.";
  const groupDateRequest = s.mode === "group" && !s.departureId && (s.slug === "siwa-oasis" || Boolean(s.dateChoiceId));
  if (s.mode === "group" && !groupDateRequest && (typeof s.departureId !== "string" || !s.departureId || s.departureId.length > 100)) return "Choose an available group departure date.";
  if ((s.mode === "private" || groupDateRequest) && (!/^\d{4}-\d{2}-\d{2}$/.test(s.requestedDate) || !Number.isFinite(Date.parse(s.requestedDate)) || new Date(s.requestedDate).toISOString().slice(0, 10) !== s.requestedDate || s.requestedDate <= cairoToday(new Date(now)))) return "Choose a future departure date.";
  return null;
}
function money(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error("The confirmed pricing configuration is invalid.");
  return value;
}
export function priceDesertBooking(s: DesertSelection, offer: DesertOffer, now = Date.now()) {
  const error = validateDesertSelection(s, now); if (error) throw new Error(error);
  if (s.mode !== "group" || !offer || offer.confirmed !== true || offer.departureId !== s.departureId || !offer.version || !offer.policy?.trim()
    || !Number.isFinite(Date.parse(offer.validUntil)) || Date.parse(offer.validUntil) <= now
    || !Number.isFinite(Date.parse(offer.departureAt)) || Date.parse(offer.departureAt) <= now) throw new Error("Price and availability need confirmation before payment.");
  if (!Number.isInteger(offer.capacity) || offer.capacity < s.travelers) throw new Error("There are not enough places for this group.");
  const lines: PriceLine[] = s.rooms.map(room => {
    const matches = offer.rates.filter(r => r.tier === s.tier && r.occupancy === room.occupancy);
    if (matches.length !== 1 || money(matches[0].perPerson) <= 0) throw new Error("This room occupancy needs a confirmed rate.");
    const quantity = room.occupancy * room.count;
    return { label: `${room.count} × ${room.occupancy}-person ${s.tier === "camp" ? "camping allocation" : "room"}`, quantity, unit: "person", unitAmount: matches[0].perPerson, amount: money(quantity * matches[0].perPerson) };
  });
  const add = (label: string, quantity: number, unit: string, amount: number | null) => {
    if (!quantity) return;
    if (amount === null || amount === undefined) throw new Error(`${label} needs confirmation.`);
    lines.push({ label, quantity, unit, unitAmount: money(amount), amount: money(quantity * amount) });
  };
  if (s.cairoTransfer) {
    if (offer.transportIncluded) throw new Error("Transport is already included; remove the extra transfer.");
    add("Cairo round-trip transfer", s.travelers, "person", offer.cairoTransfer);
  }
  add("Siwa safari", s.safariTravelers, "person", offer.safari);
  if (s.djaraVehicles) {
    if (!offer.djara?.confirmed || !Number.isInteger(offer.djara.capacity) || offer.djara.capacity < 1 || offer.djara.capacity * s.djaraVehicles < s.travelers) throw new Error("Confirm enough Djara vehicle capacity for every traveler.");
    add("Djara Cave extension", s.djaraVehicles, "vehicle", offer.djara.perVehicle);
  }
  const total = money(lines.reduce((sum, line) => sum + line.amount, 0));
  if (s.payment === "deposit" && (!Number.isInteger(offer.depositPercent) || offer.depositPercent! < 1 || offer.depositPercent! > 99)) throw new Error("A deposit policy has not been configured for this departure.");
  const dueNow = s.payment === "deposit" ? Math.ceil(total * offer.depositPercent! / 100) : total;
  return { lines, total, dueNow, remaining: total - dueNow, currency: "EGP" as const, version: offer.version };
}
