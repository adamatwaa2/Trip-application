import type { TravelProgram } from "./travel-catalog";

export type MoroccoProgram = {
  slug: string; title: string; summary: string; duration: string; startingPrice: number;
  minimumDays: number; itineraryDays: number; startingPoint: string; route: string[];
  itinerary: string[]; shorterVersions: string; accommodation: string; confirmationNote?: string;
  brochureFilename: string;
  // Guest brochures reviewed 2026-11-30; provisional, with illustration and timing disclosures.
  brochureUrl: string | null;
  photo: { alt: string; author: string; source: string; license: string; licenseUrl: string; authorUrl?: string };
};

export const MOROCCO_PROGRAMS: MoroccoProgram[] = [
  {
    slug: "surf-ocean", title: "Surf & Ocean", summary: "Atlantic surf sessions, fishing villages and a coastal escape based in Taghazout.",
    duration: "6–9 days", minimumDays: 6, itineraryDays: 9, startingPrice: 676,
    startingPoint: "Agadir Al Massira Airport · arrival and departure",
    route: ["Agadir", "Taghazout", "Paradise Valley", "Essaouira", "Imsouane"],
    itinerary: ["Arrive in Agadir and transfer to Taghazout Bay; welcome briefing and sunset walk.", "First surf lesson, with beach time in the afternoon.", "Morning surf lesson, followed by a Paradise Valley excursion.", "Surf session and an Agadir city tour.", "Coastal day trip to Essaouira, its medina, ramparts and fishing port; return to Taghazout.", "Surf excursion to Imsouane; return to Taghazout.", "Morning surf and an afternoon walk through Taghazout and Banana Village.", "Final surf session and a free afternoon; optional activities quoted separately.", "Breakfast and departure transfer to Agadir Airport."],
    shorterVersions: "6 days: follow days 1–5, then depart on day 6. 7 days: follow days 1–6, then depart on day 7. 8 days: follow days 1–7, then depart on day 8. Imsouane is an idea for the longer versions, not part of the 6-day starting-price route.",
    accommodation: "Proposed 4-star accommodation in Taghazout Bay, sharing a twin/double room, with breakfast. Property and surf arrangements require confirmation.",
    brochureFilename: "Planet_Infinity_Morocco_Surf_Ocean.pdf", brochureUrl: "/documents/travel/morocco/Planet_Infinity_Morocco_Surf_Ocean.pdf",
    photo: { alt: "Blue fishing boats on the beach at Taghazout, Morocco", author: "Heather Cowper", authorUrl: "https://www.heatheronhertravels.com", source: "https://commons.wikimedia.org/wiki/File:Blue_fishing_boats_on_the_beach_at_Taghazout_(8591461201).jpg", license: "CC BY 2.0", licenseUrl: "https://creativecommons.org/licenses/by/2.0/" },
  },
  {
    slug: "imperial-cities", title: "Imperial Cities", summary: "Royal cities, historic medinas and the architecture of Morocco, from Casablanca to Marrakech.",
    duration: "7–9 days", minimumDays: 7, itineraryDays: 9, startingPrice: 832,
    startingPoint: "Arrive Casablanca Mohammed V Airport · depart Marrakech Menara Airport",
    route: ["Casablanca", "Rabat", "Chefchaouen (8–9 days)", "Fes", "Meknes", "Volubilis", "Ifrane", "Marrakech"],
    itinerary: ["Arrival in Casablanca; proposed Hassan II Mosque visit, Corniche and Mohammed V Square, subject to arrival time and opening hours.", "Discover Rabat, then continue through the Rif Mountains to Chefchaouen.", "Walk through Chefchaouen’s blue medina, then travel to Fes.", "Guided exploration of Fes el-Bali, its madrasas, tannery and palace gates.", "Excursion to Meknes and the Roman ruins of Volubilis; return to Fes.", "Travel through the Middle Atlas via Ifrane and Azrou to Marrakech.", "Marrakech city tour, gardens, souks and Jemaa el-Fna; final visits subject to opening hours.", "Marrakech at leisure; optional activities quoted separately.", "Breakfast and departure transfer to Marrakech Airport."],
    shorterVersions: "7 days: travel from Casablanca via Rabat directly to Fes, omitting Chefchaouen and the Marrakech leisure day. 8 days: include Chefchaouen, omit the Marrakech leisure day. The USD 832 estimate applies to the 7-day version.",
    accommodation: "Proposed 4-star hotels in Casablanca, Fes and Marrakech, with a Chefchaouen stay in the 8–9 day versions. Twin/double sharing with breakfast; final hotels and night allocations to be confirmed.",
    brochureFilename: "Planet_Infinity_Morocco_Imperial_Cities.pdf", brochureUrl: "/documents/travel/morocco/Planet_Infinity_Morocco_Imperial_Cities.pdf",
    photo: { alt: "Bab Bou Jeloud, the blue gate into the old medina of Fes, Morocco", author: "Petar Milošević", source: "https://commons.wikimedia.org/wiki/File:Bab_Bou_Jeloud_(Fes,_Marocco).jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  },
  {
    slug: "marrakech-sahara", title: "Marrakech & Sahara", summary: "The Red City, High Atlas passes, southern kasbahs and the golden dunes of Erg Chebbi.",
    duration: "5–7 days · 5-day timing pending", minimumDays: 5, itineraryDays: 7, startingPrice: 592,
    startingPoint: "Marrakech Menara Airport · arrival and departure",
    route: ["Marrakech", "Ait Ben Haddou", "Dades Valley", "Todra Gorge", "Merzouga", "Ouarzazate"],
    itinerary: ["Arrive in Marrakech, transfer to the hotel and discover Jemaa el-Fna in the evening.", "Guided Marrakech city discovery, gardens and souks; final visits subject to opening hours.", "Cross the High Atlas via Tizi n’Tichka, visit Ait Ben Haddou and continue to Dades Valley.", "Walk in Todra Gorge, continue to Merzouga and experience the Erg Chebbi dunes; proposed camel ride and camp night with dinner.", "Sunrise in the dunes, a Khamlia village visit and travel onward to Ouarzazate.", "Visit Taourirt Kasbah and return over the High Atlas to Marrakech.", "Breakfast and departure transfer to Marrakech Airport."],
    shorterVersions: "6-day option: the supplier proposes days 1–5 followed by a transfer from Ouarzazate to Marrakech Airport on day 6; flight compatibility must be checked. The 5-day route is withheld until its daily schedule and airport transfer are clarified.",
    accommodation: "Proposed 4-star hotels in Marrakech, Dades Valley and Ouarzazate, plus an en-suite desert camp in Merzouga. Twin/double sharing, breakfast and proposed camp dinner; final properties require confirmation.",
    confirmationNote: "The USD 592 starting estimate is for the proposed 5-day option. Its return-day timing and airport connection are not yet confirmed. The itinerary shown is the provisional 7-day version and is priced separately on request.",
    brochureFilename: "Planet_Infinity_Morocco_Marrakech_Sahara.pdf", brochureUrl: "/documents/travel/morocco/Planet_Infinity_Morocco_Marrakech_Sahara.pdf",
    photo: { alt: "Golden Merzouga sand dunes in Morocco", author: "Mustang Joe", source: "https://commons.wikimedia.org/wiki/File:The_Merzouga_dunes_of_Morocco.jpg", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
  },
  {
    slug: "northern-morocco", title: "Northern Morocco", summary: "Tangier’s coastal character, Tetouan’s medina and the blue lanes of Chefchaouen.",
    duration: "5–7 days · 5-day timing pending", minimumDays: 5, itineraryDays: 7, startingPrice: 540,
    startingPoint: "Tangier Ibn Battouta Airport · arrival and departure",
    route: ["Tangier", "Cap Spartel", "Asilah", "Tetouan", "Chefchaouen", "Akchour"],
    itinerary: ["Arrival in Tangier, hotel transfer and an evening Corniche walk.", "Tangier medina and Kasbah discovery, with proposed visits to the Caves of Hercules and Cap Spartel.", "Day excursion to Asilah’s whitewashed medina, ramparts and murals; return to Tangier.", "Travel via Tetouan for a medina walk, then continue to Chefchaouen.", "Explore Chefchaouen’s blue medina, Outa El Hammam and Kasbah, with a sunset viewpoint walk.", "Proposed guided Akchour excursion in Talassemtane National Park; route and access depend on local conditions.", "Breakfast and transfer from Chefchaouen to Tangier Airport; departure time to be agreed."],
    shorterVersions: "6-day option: the supplier proposes days 1–5 and departure on day 6, without Akchour. The 5-day route is withheld until its Chefchaouen sightseeing and return-to-airport timing are clarified. Asilah and Akchour are not part of the proposed 5-day option.",
    accommodation: "Proposed 4-star hotels in Tangier and Chefchaouen, twin/double sharing with breakfast. Final hotels and the split of nights require confirmation.",
    confirmationNote: "The USD 540 starting estimate is for the proposed 5-day option. Its sightseeing and departure-day timing are not yet confirmed. The itinerary shown is the provisional 7-day version and is priced separately on request.",
    brochureFilename: "Planet_Infinity_Morocco_Northern_Morocco.pdf", brochureUrl: "/documents/travel/morocco/Planet_Infinity_Morocco_Northern_Morocco.pdf",
    photo: { alt: "A blue-painted lane in Chefchaouen, Morocco", author: "Mark Fischer", source: "https://commons.wikimedia.org/wiki/File:Chefchaouen_Street.jpg", license: "CC BY-SA 2.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/" },
  },
];

export const MOROCCO_PRICE_BASIS = "Provisional USD starting estimates per person, based on 15–18 guests sharing twin/double rooms. International flights and visa fees excluded. Subject to travel date, availability and supplier confirmation.";

export const MOROCCO_CATALOG: TravelProgram[] = MOROCCO_PROGRAMS.map(p => ({
  destination: "morocco", slug: p.slug, title: p.title, summary: p.summary,
  status: "enquiry", startingPoint: p.startingPoint, duration: p.duration, ideas: p.route,
  supplier: { documents: [], reviewedAt: null }, gallery: [], quote: null,
}));
