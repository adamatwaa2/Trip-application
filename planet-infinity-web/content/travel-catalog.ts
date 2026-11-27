/** Editorial catalog, separate from bookable inventory. Never infer availability from these records. */
export type Destination = { slug: string; name: string; theme: string; description: string; places: readonly string[] };
export type TravelProgram = {
  slug: string; destination: string; title: string; summary: string;
  status: "enquiry" | "coming-soon"; startingPoint: string | null;
  ideas: string[]; duration: string | null;
  supplier: { documents: { url: string; label: string }[]; reviewedAt: string | null };
  gallery: { src: string; alt: string }[];
  quote: { amount: number; currency: string; validUntil: string; inclusions: string[]; exclusions: string[]; admissionRules: string[] } | null;
};
export const DESTINATIONS: Destination[] = [
  { slug: "egypt", name: "Egypt", theme: "Pyramids, oases & the Nile", description: "From the pyramids of Giza to the salt lakes of Siwa and the White Desert.", places: ["Giza", "Siwa", "White Desert", "Luxor & Aswan"] },
  { slug: "jordan", name: "Jordan", theme: "Red desert & ancient stone", description: "Walk Petra’s sandstone passages, explore Wadi Rum and head south to Aqaba.", places: ["Petra", "Wadi Rum", "Amman", "Aqaba"] },
  { slug: "morocco", name: "Morocco", theme: "Marrakech, the Atlas & the Sahara", description: "Start in the medina at Jemaa el-Fna, then discover mountain villages and desert routes.", places: ["Marrakech", "Atlas Mountains", "Sahara", "Chefchaouen"] },
  { slug: "georgia", name: "Georgia", theme: "Tbilisi & the Caucasus", description: "Explore old Tbilisi, head into the mountains around Kazbegi, or add a few days on the Black Sea.", places: ["Tbilisi", "Kazbegi", "Gudauri", "Batumi"] },
  { slug: "turkiye", name: "Türkiye", theme: "Istanbul & Cappadocia", description: "Explore the Bosphorus and Istanbul’s old city, then head for the valleys and rock formations of Cappadocia.", places: ["Istanbul", "Cappadocia", "Göreme"] },
  { slug: "kenya", name: "Kenya", theme: "Safari & the Rift Valley", description: "Explore safari ideas from Nairobi to the Maasai Mara and Lake Naivasha.", places: ["Nairobi", "Maasai Mara", "Lake Naivasha"] },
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
  program("turkiye", "istanbul", "Istanbul City Break", "Explore the old city and the Bosphorus.", ["Istanbul", "Bosphorus"]),
  program("turkiye", "istanbul-cappadocia", "Istanbul & Cappadocia", "Pair Istanbul with the valleys and rock formations around Göreme.", ["Istanbul", "Göreme"]),
  program("kenya", "maasai-mara", "Maasai Mara Safari", "A safari concept starting in Nairobi.", ["Nairobi", "Maasai Mara"]),
  program("kenya", "naivasha", "Lake Naivasha & the Rift Valley", "A lake and wildlife extension to a Kenya itinerary.", ["Lake Naivasha", "Rift Valley"]),
];
export const findDestination = (slug: string) => DESTINATIONS.find(d => d.slug === slug);
export const findTravelProgram = (country: string, slug: string) => TRAVEL_PROGRAMS.find(p => p.destination === country && p.slug === slug);
