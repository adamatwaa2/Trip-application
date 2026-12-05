export type DesertJourney = {
  slug: string; title: string; destination: string; duration: string; summary: string;
  startingPrice?: number;
  nextDepartureDate?: string;
  nextDepartureTime?: string;
  hero: string; gallery: string[]; tiers: { id: string; label: string; startingEgp: number }[];
  days: { title: string; body: string }[]; included: string[]; excluded: string[];
};
const photos = "/media/dune/destinations/";
export const DESERT_JOURNEYS: DesertJourney[] = [
  {
    slug: "dune-siwa", title: "DUNE — White Desert × Siwa", destination: "Western Desert, Egypt", duration: "6 days / 5 nights", startingPrice: 13400,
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
  {
    slug: "siwa-oasis", title: "Siwa Oasis", destination: "Siwa, Egypt", duration: "4 days / 3 nights", startingPrice: 7400, nextDepartureDate: "Every Thursday from 24 December 2026", nextDepartureTime: "10:00 PM Cairo time",
    summary: "Four days exploring Siwa’s salt lakes, heritage and desert, with a choice of two local hotel options.",
    hero: photos + "siwa-oasis.webp", gallery: ["siwa-oasis", "siwa-shali"],
    tiers: [{ id: "taghaghien-standard", label: "Taghaghien Standard Hut", startingEgp: 9900 }, { id: "taghaghien-rooftop", label: "Taghaghien Rooftop", startingEgp: 9900 }, { id: "taghaghien-lake", label: "Taghaghien Lake View", startingEgp: 11000 }, { id: "taghaghien-suite", label: "Taghaghien Suite", startingEgp: 12400 }, { id: "seliyaa-huts", label: "Seliyaa Huts", startingEgp: 7400 }, { id: "seliyaa-standard", label: "Seliyaa Standard", startingEgp: 7600 }, { id: "seliyaa-deluxe", label: "Seliyaa Deluxe", startingEgp: 8800 }],
    days: [
      { title: "Arrival & sunset", body: "Arrive in Siwa and check in at your selected hotel. Settle into the oasis with a visit to Old Houses Island and sunset by the water. The boat trip is optional. Siwan dinner in the evening." },
      { title: "History & nature", body: "Visit the Temple of Amun and the site associated with Alexander’s Coronation, then the salt lakes and Cleopatra’s Spring. Return for a relaxed Siwan camp evening. Lunch and dinner in the oasis." },
      { title: "Desert safari adventure", body: "Explore the Mountain of the Dead and Shali Fortress. A Great Sand Sea safari and desert sunset are optional. The evening brings Bedouin dinner in the desert with Siwan hosts, followed by time for a local shopping walk after dinner." },
      { title: "Breakfast & departure", body: "Have breakfast, check out and depart for Cairo. The confirmed offer states the transport arrangements and return timing." },
    ], included: ["Three hotel nights at one of two local accommodation options, subject to availability", "Program meals: Siwan dinner on Day 1, lunch and dinner on Day 2, Bedouin dinner on Day 3, and breakfast on Day 4"], excluded: ["Optional boat trip to Old Houses Island", "Optional Great Sand Sea safari and desert sunset", "Transport, room category and final price as specified in the confirmed offer"],
  },
];
export const findDesertJourney = (slug: string) => DESERT_JOURNEYS.find(j => j.slug === slug);
export const DESERT_PHOTOS = photos;

// Historical proposal only. These numbers never authorize a checkout.
export const SIWA_ESTIMATES: Record<string, Record<number, number>> = {
  "seliyaa-huts": { 1: 8400, 2: 7400 }, "seliyaa-standard": { 1: 9700, 2: 7900, 3: 7800, 4: 7600 },
  "seliyaa-deluxe": { 1: 11400, 2: 8900, 3: 8800 },
  "taghaghien-rooftop": { 1: 12700, 2: 10400, 3: 9900 }, "taghaghien-standard": { 1: 12700, 2: 10400, 3: 9900 },
  "taghaghien-lake": { 1: 13800, 2: 11500, 3: 11000 }, "taghaghien-suite": { 1: 15700, 2: 13400, 3: 12400 },
};
