export type DesertJourney = {
  slug: string; title: string; destination: string; duration: string; summary: string;
  hero: string; gallery: string[]; tiers: { id: string; label: string; startingEgp: number; property?: string }[];
  days: { title: string; body: string }[]; included: string[]; excluded: string[];
  variants?: { slug: string; title: string; duration: string; startingEgp: number; earlyBirdEgp?: number; summary: string }[];
  weeklyDepartureDay?: import("@/lib/weekly-departures").WeeklyDepartureDay;
  weeklyDepartureStartDate?: string;
};
const photos = "/media/dune/destinations/";
export const DESERT_JOURNEYS: DesertJourney[] = [
  {
    slug: "dune-siwa", title: "DUNE — White Desert × Siwa", destination: "Western Desert, Egypt", duration: "6 days / 5 nights",
    summary: "White chalk, black hills and an oasis chapter. Two themed nights, each with its own rhythm.",
    hero: photos + "white-desert-night.webp", gallery: ["white-desert", "black-desert", "siwa-oasis", "siwa-shali"],
    tiers: [{ id: "seliyaa-huts", label: "Seliyaa Huts", startingEgp: 13400 }, { id: "seliyaa-standard", label: "Seliyaa Standard", startingEgp: 13500 }, { id: "seliyaa-deluxe", label: "Seliyaa Deluxe", startingEgp: 14700 }, { id: "taghaghien-standard", label: "Taghaghien Standard", startingEgp: 15900 }, { id: "taghaghien-lake", label: "Taghaghien Lake View", startingEgp: 17000 }, { id: "taghaghien-suite", label: "Taghaghien Suite", startingEgp: 18400 }],
    days: [
      { title: "Into the White Desert", body: "Begin the 2-day / 1-night White Desert chapter through Bahariya and the Black Desert. Camp overnight; DUNE Night I — The Sand Signal is planned for an approved desert setting." },
      { title: "Desert morning / transit night", body: "A final White Desert morning, then a coordinated onward journey. One transit night is included in the proposed 5-night structure; its stop and transport arrangements need confirmation." },
      { title: "Arrive in Siwa", body: "Settle into your selected accommodation for the first of three oasis nights. Explore at an unhurried pace." },
      { title: "Salt lakes / Oasis Frequency", body: "A proposed salt-lake and heritage day, followed by DUNE Night II — Oasis Frequency: a different atmosphere from the desert night. Venues and permissions remain subject to approval." },
      { title: "Your oasis chapter", body: "Oasis time or optional safari. A DUNE movie night is proposed, subject to venue, screening rights and practical arrangements. Third night in Siwa." },
      { title: "The road home", body: "Return transfer following the confirmed route. Meeting points, timing and final inclusions are supplied with the approved departure." },
    ], included: ["Proposed structure: 1 camping night, 1 transit night and 3 Siwa nights", "Two differently themed DUNE nights, subject to venue and permit confirmation", "Accommodation tier and transport confirmed in your written proposal"], excluded: ["Optional Siwa safari", "Movie night is proposed, not guaranteed", "Any item outside the approved proposal"],
  },
  ...([2, 3] as const).map(days => ({
    slug: days === 2 ? "white-desert-2-days" : "white-desert-3-days", title: `White Desert — ${days} days / ${days - 1} ${days === 2 ? "night" : "nights"}`,
    destination: "Bahariya & White Desert, Egypt", duration: `${days} days / ${days - 1} ${days === 2 ? "night" : "nights"}`,
    summary: days === 2 ? "One night under the stars, with White Desert chalk landscapes and the Black Desert along the way." : "More time among the chalk formations, two camping nights and an optional Djara extension.",
    hero: photos + "white-desert.webp", gallery: ["white-desert", "black-desert", "white-desert-night"],
    tiers: [{ id: "camp", label: "Desert camping", startingEgp: days === 2 ? 4600 : 7450 }],
    days: [
      { title: "Bahariya / Black Desert / camp", body: "Start from Bahariya, meet your desert crew and explore contrasting black hills and white chalk landscapes. Overnight camping. The final route, meals and equipment are confirmed in your proposal." },
      ...(days === 3 ? [{ title: "A deeper desert day", body: "A second day to explore and camp. Djara Cave may be requested only on this 3-day program: EGP 7,000 per vehicle, minimum 4 travelers, with vehicle capacity and route confirmation required." }] : []),
      { title: "Sunrise / return to Bahariya", body: "Enjoy the desert morning before returning to Bahariya. Cairo return transport is optional at a provisional EGP 900 per person only when it is not already included in your selected offer." },
    ], included: ["Proposed desert program from Bahariya", `${days - 1} camping ${days === 2 ? "night" : "nights"}`, "Final guiding, meals, permits and equipment listed in your confirmed offer"], excluded: ["Cairo transport unless explicitly included or selected", ...(days === 3 ? ["Djara Cave vehicle extension unless confirmed and selected"] : []), "Items not listed in your written proposal"],
  })),
  {
    slug: "siwa-oasis", title: "Siwa Oasis", destination: "Siwa, Egypt", duration: "4 days / 3 nights",
    summary: "Salt lakes, old streets and time to slow down. Choose Seliyaa or Taghaghien Island Resort.",
    hero: photos + "siwa-oasis.webp", gallery: ["siwa-oasis", "siwa-shali"],
    tiers: [
      { id: "seliyaa-huts", label: "Huts", startingEgp: 7400, property: "Seliyaa" },
      { id: "seliyaa-standard", label: "Standard", startingEgp: 7600, property: "Seliyaa" },
      { id: "seliyaa-deluxe", label: "Deluxe", startingEgp: 8800, property: "Seliyaa" },
      { id: "taghaghien-rooftop", label: "Sunlink Rooftop", startingEgp: 9900, property: "Taghaghien Island Resort" },
      { id: "taghaghien-bungalow", label: "Hut Bungalow", startingEgp: 9900, property: "Taghaghien Island Resort" },
      { id: "taghaghien-suite-balcony", label: "Suite Balcony", startingEgp: 12400, property: "Taghaghien Island Resort" },
      { id: "taghaghien-standard", label: "Hut Standard", startingEgp: 9900, property: "Taghaghien Island Resort" },
      { id: "taghaghien-lake", label: "Hut Lake View", startingEgp: 11000, property: "Taghaghien Island Resort" },
    ],
    days: [
      { title: "Arrive / meet the oasis", body: "Check into your selected Seliyaa stay or Taghaghien Island Resort room. A first evening to meet the people sharing your trip." },
      { title: "Salt lakes / Siwa stories", body: "Proposed salt-lake and local heritage visits. The final sequence, entry fees and operating conditions are confirmed before payment." },
      { title: "Slow down / optional safari", body: "Choose oasis time or request the optional safari at a provisional EGP 1,500 per person. Third night at your selected property." },
      { title: "One last morning / return", body: "Check out and return using the transport arrangements listed in your approved offer." },
    ], included: ["Three nights in your selected room category", "Transport and meals exactly as itemised in your approved offer"], excluded: ["Optional safari unless selected", "Any services outside your approved offer"],
    weeklyDepartureDay: "thursday", weeklyDepartureStartDate: "2026-12-10",
  },
];
export const WHITE_DESERT_JOURNEY: DesertJourney = {
  slug: "white-desert", title: "White Desert", destination: "Bahariya & White Desert, Egypt",
  duration: "Choose 2 days / 1 night or 3 days / 2 nights",
  summary: "One White Desert card, with two camping programs and separate departure dates.",
  hero: photos + "white-desert.webp", gallery: ["white-desert", "black-desert", "white-desert-night"],
  tiers: [{ id: "camp", label: "Desert camping", startingEgp: 5500 }],
  variants: [
    { slug: "white-desert-2-days", title: "2 days / 1 night", duration: "2 days / 1 night", startingEgp: 4600, earlyBirdEgp: 3900, summary: "One camping night, White Desert chalk formations and the Black Desert." },
    { slug: "white-desert-3-days", title: "3 days / 2 nights", duration: "3 days / 2 nights", startingEgp: 7450, earlyBirdEgp: 6500, summary: "Two camping nights, with an optional Djara extension after confirmation." },
  ],
  days: [
    { title: "Bahariya / Black Desert / camp", body: "Meet your desert crew and explore contrasting black hills and white chalk landscapes. The two-day program returns after sunrise; the three-day program continues for a second camping night." },
    { title: "A deeper desert day", body: "Available only on the 3-day / 2-night choice. Djara Cave can be requested at EGP 7,000 per vehicle, minimum four travelers, with route and capacity approval." },
    { title: "Sunrise / return to Bahariya", body: "The return timing and any Cairo transfer are confirmed with the selected date. A Cairo transfer is charged only when it is not already included." },
  ],
  included: ["Choose either 2 days / 1 night or 3 days / 2 nights", "The approved offer states the camping nights, route, meals, equipment and transfer basis"],
  excluded: ["Cairo transfer unless selected and not already included", "Djara Cave unless confirmed for the 3-day program", "Any item outside the written offer"],
};
export const DESERT_CARD_JOURNEYS = [DESERT_JOURNEYS[0], WHITE_DESERT_JOURNEY, DESERT_JOURNEYS[3]];
export const findDesertJourney = (slug: string) => slug === WHITE_DESERT_JOURNEY.slug ? WHITE_DESERT_JOURNEY : DESERT_JOURNEYS.find(j => j.slug === slug);
export const DESERT_PHOTOS = photos;

// Historical proposal only. These numbers never authorize a checkout.
export const SIWA_ESTIMATES: Record<string, Record<number, number>> = {
  "seliyaa-huts": { 1: 8400, 2: 7400 }, "seliyaa-standard": { 1: 9700, 2: 7900, 3: 7800, 4: 7600 },
  "seliyaa-deluxe": { 1: 11400, 2: 8900, 3: 8800 },
  "taghaghien-rooftop": { 1: 12700, 2: 10400, 3: 9900 }, "taghaghien-bungalow": { 1: 12700, 2: 10400, 3: 9900 },
  "taghaghien-suite-balcony": { 1: 15700, 2: 13400, 3: 12400 }, "taghaghien-standard": { 1: 12700, 2: 10400, 3: 9900 },
  "taghaghien-lake": { 1: 13800, 2: 11500, 3: 11000 },
};
