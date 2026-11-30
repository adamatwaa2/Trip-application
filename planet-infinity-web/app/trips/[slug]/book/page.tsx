import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import { TripBookingFlow } from "@/components/TripBookingFlow";
import { CatalogThemeFrame } from "@/components/CatalogThemeFrame";
import { getTripBySlug } from "@/content/source";
import { getUpcomingWorld } from "@/lib/upcoming-catalog";
import { PiratesBookingFrame, PiratesBookingSoon } from "@/components/PiratesBookingFrame";
import { findDesertJourney } from "@/content/desert-journeys";
import { getDesertInventory } from "@/lib/desert-inventory";
import { DesertBookingFlow } from "@/components/DesertBookingFlow";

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
export default async function TripBookingPage({ params, searchParams }: Params & { searchParams: Promise<{ inquiry?: string; program?: string }> }) {
  const { slug } = await params;
  const journey = findDesertJourney(slug);
  if (journey) {
    const [inventory, search] = await Promise.all([getDesertInventory(slug), searchParams]);
    return <Section tone="white"><Container><Breadcrumbs trail={[{ label: "Travel", href: "/trips" }, { label: journey.title, href: `/trips/${slug}` }, { label: "Your journey" }]} /><h1 className="pi-flow__heading">{journey.title}</h1><DesertBookingFlow journey={journey} offers={inventory.offers} serviceAvailable={!inventory.unavailable} inquiryOnly={search.inquiry === "1"} initialProgram={search.program} weeklyDepartureDay={inventory.weeklyDepartureDay ?? journey.weeklyDepartureDay} weeklyDepartureStartDate={inventory.weeklyDepartureStartDate ?? journey.weeklyDepartureStartDate} /></Container></Section>;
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

