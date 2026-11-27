/** Editorial catalog, separate from bookable inventory. Never infer availability from these records. */
export type Destination = { slug: string; name: string; theme: string; line: string; description: string; motif: "oasis" | "canyon" | "arches" | "mountains" };
export type TravelProgram = {
  slug: string; destination: string; title: string; summary: string;
  status: "enquiry" | "coming-soon"; startingPoint: string | null;
  ideas: string[]; duration: string | null;
  supplier: { documents: { url: string; label: string }[]; reviewedAt: string | null };
  gallery: { src: string; alt: string }[];
  quote: { amount: number; currency: string; validUntil: string; inclusions: string[]; exclusions: string[]; admissionRules: string[] } | null;
};
export const DESTINATIONS: Destination[] = [
  { slug: "egypt", name: "Egypt", theme: "Desert & Heritage", line: "Find your own horizon.", description: "Oases, open desert, the Nile and the Red Sea. Start with Siwa and the White & Black Desert; more journeys are taking shape.", motif: "oasis" },
  { slug: "jordan", name: "Jordan", theme: "Adventure & Exploration", line: "Follow the red earth.", description: "Petra, Wadi Rum and the Red Sea. A small collection of journey ideas, being prepared for private travel.", motif: "canyon" },
  { slug: "morocco", name: "Morocco", theme: "Culture & Discovery", line: "Take the road less familiar.", description: "Medinas, mountain roads and desert horizons. These provisional routes will grow into supplier-reviewed programs.", motif: "arches" },
  { slug: "georgia", name: "Georgia", theme: "Nature & Mountains", line: "A little closer to the sky.", description: "City stories and Caucasus landscapes. Explore our direction for Georgia while the program details are being prepared.", motif: "mountains" },
];
const program = (destination: string, slug: string, title: string, summary: string, ideas: string[], status: TravelProgram["status"] = "coming-soon"): TravelProgram => ({ destination, slug, title, summary, ideas, status, startingPoint: null, duration: null, supplier: { documents: [], reviewedAt: null }, gallery: [], quote: null });
export const TRAVEL_PROGRAMS: TravelProgram[] = [
  program("egypt", "siwa", "Siwa Oasis", "Salt-lake landscapes, oasis culture and desert time, shaped around your pace.", ["Salt lakes & oasis landscapes", "Local heritage & slow exploration", "Desert experiences, subject to arrangements"], "enquiry"),
  program("egypt", "white-black-desert", "White & Black Desert", "A journey into Egypt’s contrasting desert landscapes, with your own dates and a tailored route.", ["White Desert chalk landscapes", "Black Desert scenery", "Camping options to discuss with the supplier"], "enquiry"),
  program("egypt", "fayoum", "Fayoum", "Day escapes and overnight ideas around the oasis.", []),
  program("egypt", "wadi-el-hitan", "Wadi El Hitan", "Desert and heritage journeys, in preparation.", []),
  program("egypt", "luxor-aswan", "Luxor & Aswan", "A Nile and heritage itinerary, in preparation.", []),
  program("egypt", "aswan-nubia", "Aswan & Nubia", "Nile-side stays and cultural discovery, in preparation.", []),
  program("egypt", "dahab", "Dahab", "Red Sea escapes at your own pace, in preparation.", []),
  program("egypt", "cairo-giza", "Cairo & Giza", "City and heritage day-tour ideas, in preparation.", []),
  program("jordan", "petra-wadi-rum", "Petra & Wadi Rum", "Heritage and desert exploration.", ["Petra", "Wadi Rum"]),
  program("jordan", "amman-discovery", "Amman & Beyond", "City culture and a custom onward route.", ["Amman", "A tailored onward journey"]),
  program("jordan", "aqaba", "Aqaba Escape", "A Red Sea extension at your own pace.", ["Aqaba", "Coastal time"]),
  program("morocco", "marrakech-atlas", "Marrakech & Atlas", "Medina stories and mountain landscapes.", ["Marrakech", "Atlas Mountains"]),
  program("morocco", "sahara", "Sahara Journey", "A desert route to shape with a local supplier.", ["Desert landscapes", "Route and overnight stops to confirm"]),
  program("morocco", "chefchaouen", "Chefchaouen Discovery", "An idea for a slower northern Morocco journey.", ["Chefchaouen", "Local exploration"]),
  program("georgia", "tbilisi-kazbegi", "Tbilisi & Kazbegi", "City discovery and mountain horizons.", ["Tbilisi", "Kazbegi"]),
  program("georgia", "gudauri", "Gudauri Mountains", "A mountain escape with seasonal activities to confirm.", ["Gudauri", "Season-dependent experiences"]),
  program("georgia", "batumi", "Batumi Extension", "A coastal chapter for a custom Georgia itinerary.", ["Batumi", "Black Sea coast"]),
];
export const findDestination = (slug: string) => DESTINATIONS.find(d => d.slug === slug);
export const findTravelProgram = (country: string, slug: string) => TRAVEL_PROGRAMS.find(p => p.destination === country && p.slug === slug);
