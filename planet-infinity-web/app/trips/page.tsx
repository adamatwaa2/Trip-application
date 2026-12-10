import Link from "next/link";
import { getUpcomingWorlds } from "@/lib/upcoming-catalog";
import { UpcomingCatalogGrid } from "@/components/UpcomingCatalogGrid";

import { getPageSeoMetadata } from "@/lib/site-presentation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Container";
import { EmptyState } from "@/components/EmptyState";
import { DestinationGrid } from "@/components/TravelCatalog";
import { Grid } from "@/components/Grid";
import { Section } from "@/components/Section";
import { TripContinuityCards } from "@/components/TripContinuity";
import { TripCard } from "@/components/TripCard";
import { CTA } from "@/content/cta";
import { getListedTrips } from "@/content/source";
import { getSiteCopy } from "@/lib/site-copy";
import { DesertJourneyCards } from "@/components/DesertJourneyPage";
import { WhiteDesertCombinedCard } from "@/components/WhiteDesertCombinedCard";
import { findDesertJourney, isWhiteDesertDurationSlug } from "@/content/desert-journeys";

export function generateMetadata() { return getPageSeoMetadata("/trips", "Travel", "Planet Infinity trips and experiences — desert and sea, camping and stargazing, long roads and short escapes."); }

export default async function TripsPage() {
  void getUpcomingWorlds();
  const [{ trips, usingDemoData, temporarilyUnavailable }, copy] = await Promise.all([getListedTrips(), getSiteCopy()]);

  return (
    <>
      <Section tone="ivory" className="pi-listing-hero pi-travel-entry">
        <Container>
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel" }]} />
          <div className="pi-travel-entry__header">
            <h1 className="pi-listing-hero__title">Destinations</h1>
            <div className="pi-travel-entry__links">
              <Link href="#existing-trips">Browse trips</Link>
              <Link href="/travel-calendar" prefetch={false}>Trip dates &amp; events</Link>
            </div>
          </div>
        </Container>
      </Section>

      <DestinationGrid placement="travel" />

      <Section tone="white" id="existing-trips">
        <Container>
          <div className="pi-travel-heading"><div><h2>{temporarilyUnavailable ? "Explore trips" : copy.trips_title}</h2>{!temporarilyUnavailable ? <p>{copy.trips_lede}</p> : null}</div></div>
          <DesertJourneyCards excludeSlugs={["white-desert"]} />
          {usingDemoData ? (
            <div className="pi-demo-banner" role="note">
              <strong>These are architecture test cases, not real trips.</strong>{" "}
              The four demo configurations below exist to prove that trip
              selection and seat booking work independently. Real trips replace
              them entirely — nothing here is a Planet Infinity departure, and
              no price, date or detail on them is real.
            </div>
          ) : null}

          {trips.length > 0 || temporarilyUnavailable ? (
            <Grid columns={3}>
              {temporarilyUnavailable ? <TripContinuityCards /> : null}
              <WhiteDesertCombinedCard key="white-desert-combined" trips={trips} />
              {trips.filter(trip => !findDesertJourney(trip.slug) && !isWhiteDesertDurationSlug(trip.slug)).map((trip) => (
                <TripCard key={trip.id} trip={trip} scheduleLabel={trip.slug === "white-desert-new-year-2026" && trip.departureDate ? `New Year’s Eve · ${trip.departureDate}` : undefined} />
              ))}
            </Grid>
          ) : (
            <EmptyState
              title={copy.trips_empty_title}
              body={copy.trips_empty_body}
              action={
                <ButtonLink href="/events" variant="secondary">
                  {CTA.exploreEvents}
                </ButtonLink>
              }
            />
          )}
        </Container>
      </Section>
      <UpcomingCatalogGrid id="upcoming-trips" channel="trips" publishedSlugs={[...trips.map(trip => trip.slug).filter(slug => slug !== "dune-siwa"), "white-desert"]} />
    </>
  );
}

