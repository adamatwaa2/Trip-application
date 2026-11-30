import type { TravelProgram } from "./travel-catalog";

export const JORDAN_ROUTE = "Amman → Dead Sea → Petra → Wadi Rum → Aqaba → Queen Alia airport";
export const JORDAN_PRICE_BASIS = "Indicative USD per person, sharing a double, twin or triple room, based on 20–24 travelers. Flights excluded. Prices, hotels and all services require availability and supplier reconfirmation. Quote expires December 5, 2026.";
export const JORDAN_PROGRAMS = [
  { slug: "explorer", name: "Explorer", category: "3-star hotels + panoramic desert dome", low: 689, high: 689, description: "Ancient stone, desert roads and the Red Sea, with welcoming stays and room for adventure.", hotels: ["New Merryland Hotel", "La Maison Hotel – Petra", "Beyond Wadi Rum Camp · Panoramic Dome", "Laverda Hotel Aqaba"], photo: "petra" },
  { slug: "signature", name: "Signature", category: "4-star hotels + panoramic desert dome", low: 739, high: 819, description: "The same iconic route with more hotel comfort, from Amman to your Red Sea escape.", hotels: ["Ayass Amman", "Petra Moon Hotel", "Beyond Wadi Rum Camp · Panoramic Dome", "LaCosta Hotel Aqaba"], photo: "wadi-rum" },
  { slug: "premium", name: "Premium", category: "5-star hotels + panoramic desert dome", low: 849, high: 1039, description: "Extraordinary places and elevated stays, pairing Petra and desert nights with a Red Sea resort.", hotels: ["Landmark Amman Hotel · Premium Room", "Petra Moon Luxury", "Beyond Wadi Rum Camp · Panoramic Dome", "InterContinental Resort, Aqaba"], photo: "aqaba" },
] as const;
export type JordanProgram = typeof JORDAN_PROGRAMS[number];
export const jordanBrochure = (program: JordanProgram) => `/jordan/Planet_Infinity_Jordan_${program.name}.pdf`;
export const JORDAN_DAYS = [
  { title: "Welcome to Amman", body: "Meet and assist at Queen Alia International Airport, then a private transfer to your Amman hotel. Free time to settle in; no organized city tour.", stay: "Amman", meals: "No meals" },
  { title: "Dead Sea escape", body: "Enjoy Dead Sea resort day-use, beach and pool access, with lunch. Continue to Petra for your overnight stay. Petra by Night is optional, at extra cost and only if operating.", stay: "Petra", meals: "Breakfast + lunch" },
  { title: "The lost city", body: "Explore Petra, walking the Siq to the Treasury and discovering the ancient city. Continue to Wadi Rum for a panoramic dome stay and dinner.", stay: "Wadi Rum", meals: "Breakfast + dinner" },
  { title: "Mars to the Red Sea", body: "Take a two-hour 4×4 jeep tour through Wadi Rum, then transfer to Aqaba. Check in and enjoy free time by the Red Sea; boat trips and snorkeling are not included.", stay: "Aqaba", meals: "Breakfast" },
  { title: "Until next time", body: "Breakfast, then transfer from Aqaba to Queen Alia International Airport. Flight timing must allow for the drive of around four hours, plus airport check-in time.", stay: "Departure", meals: "Breakfast" },
];
export const JORDAN_INCLUDED = ["4 nights in shared hotel rooms / panoramic dome", "4 breakfasts, 1 Dead Sea lunch and 1 Wadi Rum dinner", "Private air-conditioned transfers and airport arrival assistance", "Licensed tour guide throughout the group tour", "Entry fees for sites listed in the itinerary", "Dead Sea resort day-use (Holiday Inn or similar) with lunch", "Two-hour Wadi Rum jeep tour"];
export const JORDAN_EXCLUDED = ["International flights and airline tickets", "Travel insurance, tips and personal expenses", "Meals and drinks not listed as included", "Optional activities, including Petra by Night", "Single-room supplements and requested upgrades"];
export const JORDAN_CATALOG: TravelProgram[] = JORDAN_PROGRAMS.map(p => ({
  slug: p.slug, destination: "jordan", title: `Jordan ${p.name}`, summary: p.description,
  status: "enquiry", startingPoint: "Queen Alia International Airport", duration: "5 days / 4 nights",
  ideas: JORDAN_DAYS.map(d => d.title), supplier: { documents: [{ url: jordanBrochure(p), label: `Jordan ${p.name} brochure` }], reviewedAt: "2026-11-30" }, gallery: [], quote: null,
}));
