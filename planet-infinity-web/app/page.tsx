import { splitEvents } from "@/lib/event-archive";
import type { Metadata } from "next";
import Link from "next/link";
import { HomeDestinations } from "@/components/HomeDestinations";
import { HomePlanSection } from "@/components/HomePlanSection";
import { SchoolHuntSpotlight } from "@/components/SchoolHuntPage";
import "@/app/home-context-links.css";
import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Container";
import { EmptyState } from "@/components/EmptyState";
import { EventCard } from "@/components/EventCard";
import { Grid } from "@/components/Grid";
import { HomeExperienceDecks } from "@/components/HomeExperienceDecks";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { TripContinuityCards } from "@/components/TripContinuity";
import { TripCard } from "@/components/TripCard";
import { getEvents, getTripCatalogue } from "@/content/source";
import { getSiteCopy } from "@/lib/site-copy";
import { getSitePresentation } from "@/lib/site-presentation";
import { WhiteDesertCombinedCard } from "@/components/WhiteDesertCombinedCard";
import { isWhiteDesertDurationSlug } from "@/content/desert-journeys";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSitePresentation();
  return {
  title: { absolute: settings.seoTitle },
  description: settings.seoDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: settings.seoTitle,
    description: settings.seoDescription,
    images: [settings.shareImage],
    url: "https://planetinfinity.online/",
    siteName: "Planet Infinity",
    locale: "en_EG",
    type: "website",
  },
};
}

export default async function HomePage() {
  const [{ trips, temporarilyUnavailable }, allEvents, copy, presentation] = await Promise.all([getTripCatalogue(), getEvents(), getSiteCopy(), getSitePresentation()]);
  const { upcoming: events } = splitEvents(allEvents);
  return (
    <>
      <section className="pi-home-hero">
        <Container className="pi-home-hero__grid">
          <div className="pi-home-hero__copy">
            <p className="pi-home-hero__eyebrow">{copy.home_eyebrow}</p>
            <h1>{copy.home_title}</h1>
            <p className="pi-home-hero__lede">{copy.home_lede}</p>
          </div>

          <div className="pi-home-hero__visual">
            <div className="pi-home-hero__orbit" aria-hidden="true">∞</div>
            <HomeExperienceDecks trips={trips} events={events} />
          </div>
        </Container>
      </section>

      <SchoolHuntSpotlight />
      <Section tone="white" id="trips" className="pi-home-catalog pi-home-catalog--travel">
        <Container>
          <SectionHeading
            eyebrow="Travel"
            title={temporarilyUnavailable ? "Explore our trips" : copy.home_trips_title}
            lede={temporarilyUnavailable ? "Explore the trip details and contact us about future departures." : copy.home_trips_lede}
            action={<div className="pi-home-catalog-actions"><ButtonLink href="/trips" variant="secondary">{copy.home_trips_all}</ButtonLink><Link className="pi-home-special-link" href="/requests?category=senior">{copy.home_senior_cta} →</Link></div>}
          />
          {trips.length > 0 || temporarilyUnavailable ? <Grid columns={3}>{temporarilyUnavailable ? <TripContinuityCards /> : null}<WhiteDesertCombinedCard trips={trips} />{trips.filter(trip => !isWhiteDesertDurationSlug(trip.slug)).map((trip) => <TripCard key={trip.id} trip={trip} scheduleLabel={trip.slug === "white-desert-new-year-2026" && trip.departureDate ? `New Year’s Eve · ${trip.departureDate}` : undefined} />)}</Grid> : <EmptyState title={copy.home_trips_empty_title} body={copy.home_trips_empty_body} />}
        </Container>
      </Section>

      <HomeDestinations />

      <Section tone="ivory" id="events" className="pi-home-catalog pi-home-catalog--events pi-world-events">
        <Container>
          <SectionHeading
            eyebrow="Events"
            title={copy.home_events_title}
            lede={copy.home_events_lede}
            action={<div className="pi-home-catalog-actions"><ButtonLink href="/events" variant="secondary">{copy.home_events_all}</ButtonLink><Link className="pi-home-special-link" href="/requests?category=prom">{copy.home_prom_cta} →</Link></div>}
          />
          {events.length > 0 ? <Grid columns={3}>{events.map((event) => <EventCard key={event.id} event={event} />)}</Grid> : <EmptyState title={copy.home_events_empty_title} body={copy.home_events_empty_body} />}
        </Container>
      </Section>
      <Container className="pi-home-upcoming-links">
        <span>Coming up</span>
        <Link href="/trips#upcoming-trips">Upcoming trips <span aria-hidden="true">↗</span></Link>
        <Link href="/events#upcoming-events">Upcoming events <span aria-hidden="true">↗</span></Link>
      </Container>
      {presentation.showHomePlan ? <HomePlanSection copy={copy} /> : null}
    </>
  );
}
