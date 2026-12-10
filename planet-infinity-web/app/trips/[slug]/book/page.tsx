import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { TripBookingFlow } from "@/components/TripBookingFlow";
import { CatalogThemeFrame } from "@/components/CatalogThemeFrame";
import { Price } from "@/components/Price";
import { getTripBySlug } from "@/content/source";
import { getUpcomingWorld } from "@/lib/upcoming-catalog";
import { PiratesBookingFrame, PiratesBookingSoon } from "@/components/PiratesBookingFrame";
import { findDesertJourney, isWhiteDesertDurationSlug } from "@/content/desert-journeys";
import { getDesertInventory } from "@/lib/desert-inventory";
import { DesertBookingFlow } from "@/components/DesertBookingFlow";
import { cairoDateFromTimestamp, isValidConfiguredDepartureChoice } from "@/lib/weekly-departures";

type Params = { params: Promise<{ slug: string }> };

// The trip catalogue is operational data, so booking pages are rendered on
// demand and never call cookies() during generateStaticParams at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const journey = findDesertJourney(slug);
  if (journey) return { title: `Book — ${journey.title}`, robots: { index: false, follow: false } };
  const trip = await getTripBySlug(slug);
  if (!trip && slug === "pirates-red-sea") return { title: "Come aboard — Pirates of the Red Sea", robots: { index: false, follow: false } };
  return { title: trip ? `Book — ${trip.title}` : "Booking" };
}

/**
 * The booking flow for one trip. Which steps exist is decided per trip, not
 * per site: selection and seats are independent and both are optional.
 *
 * Nothing here submits, saves or charges anything.
 */
export default async function TripBookingPage({ params, searchParams }: Params & { searchParams: Promise<{ departure?: string; inquiry?: string; program?: string }> }) {
  const { slug } = await params;
  const isNewYearWhiteDesert = slug === "white-desert-new-year-2026";
  if (isWhiteDesertDurationSlug(slug) || isNewYearWhiteDesert) {
    const [trip, search] = await Promise.all([getTripBySlug(slug), searchParams]);
    if (!trip) notFound();
    if (isNewYearWhiteDesert && !search.departure) redirect("/trips/white-desert/book");
    const dateGroup = trip.optionGroups?.find((group) => group.kind === "date" && group.required !== false);
    const departure = dateGroup?.choices.find((choice) => choice.id === search.departure && isValidConfiguredDepartureChoice(cairoDateFromTimestamp(choice.scheduledAt ?? "") ?? "", choice.id, dateGroup.choices));
    if (!dateGroup || !departure || trip.bookingMode !== "booking") redirect("/trips/white-desert/book");
    const dateLabel = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(departure.scheduledAt!));
    const summary = isNewYearWhiteDesert ? <aside className="pi-white-desert-booking-summary" aria-label="New Year’s special details">
      <div><p className="pi-card__meta">New Year’s special · {dateLabel}</p><h2>{trip.duration ?? "3 days / 2 nights"}</h2><p>Cairo departure at 7:00 AM. Return to Cairo on {trip.returnDate ?? "2 January 2027"}.</p><p>Two camping nights, New Year’s Eve stargazing and Djara Cave are included for this departure only.</p></div>
      <Price egp={trip.priceEgp} currency={trip.currency} unit="per person · New Year special" size="large" />
    </aside> : <aside className="pi-white-desert-selected-departure"><p><strong>{dateLabel}</strong> · {departure.detail ?? "Group departure"}</p><p>{trip.priceEgp?.toLocaleString("en-US")} EGP per person · Early Bird</p></aside>;
    return <CatalogThemeFrame theme={trip.media.visualTheme} kind="trip"><Section tone="white" className="pi-catalog-booking"><Container><Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel", href: "/trips" }, { label: "White & Black Desert", href: "/trips/white-desert" }, { label: "Book this departure" }]} /><h1 className="pi-flow__heading">{trip.title}</h1>{summary}<TripBookingFlow trip={trip} initialSelection={{ [dateGroup.id]: departure.id }} /></Container></Section></CatalogThemeFrame>;
  }
  const journey = findDesertJourney(slug);
  if (journey) {
    const [inventory, search] = await Promise.all([getDesertInventory(slug), searchParams]);
    return <Section tone="white"><Container><Breadcrumbs trail={[{ label: "Travel", href: "/trips" }, { label: journey.title, href: `/trips/${slug}` }, { label: "Your journey" }]} /><h1 className="pi-flow__heading">{journey.title}</h1><DesertBookingFlow journey={journey} offers={inventory.offers} departureChoices={inventory.departureChoices} serviceAvailable={!inventory.unavailable} inquiryOnly={search.inquiry === "1"} initialProgram={search.program} weeklyDepartureDay={inventory.weeklyDepartureDay ?? journey.weeklyDepartureDay} weeklyDepartureStartDate={inventory.weeklyDepartureStartDate ?? journey.weeklyDepartureStartDate} /></Container></Section>;
  }
  const trip = await getTripBySlug(slug);
  if (!trip && slug === "pirates-red-sea") {
    const world = await getUpcomingWorld(slug, "trip");
    if (world) return <PiratesBookingSoon world={world} />;
  }
  if (!trip) notFound();
  if (trip.applicationRequired || trip.bookingMode === "application") {
    redirect(`/apply?product=${encodeURIComponent(trip.id)}&type=trip&title=${encodeURIComponent(trip.title)}`);
  }

  if (slug === "pirates-red-sea") return <PiratesBookingFrame><h1 className="pi-flow__heading">Join the crew.</h1><TripBookingFlow trip={trip} /></PiratesBookingFrame>;

  return (
    <CatalogThemeFrame theme={trip.media.visualTheme} kind="trip">
      <Section tone="white" className="pi-catalog-booking">
        <Container>
        <Breadcrumbs
          trail={[
            { label: "Home", href: "/" },
            { label: "Travel", href: "/trips" },
            { label: trip.title, href: `/trips/${trip.slug}` },
            { label: "Book" },
          ]}
        />
        <h1 className="pi-flow__heading">{trip.title}</h1>
        <TripBookingFlow trip={trip} />
        </Container>
      </Section>
    </CatalogThemeFrame>
  );
}

