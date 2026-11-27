import { UpcomingCatalogGrid } from "@/components/UpcomingCatalogGrid";
import { DestinationGrid, TravelModes } from "@/components/TravelCatalog";

import { getPageSeoMetadata } from "@/lib/site-presentation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Container";
import { EmptyState } from "@/components/EmptyState";
import { Eyebrow } from "@/components/Eyebrow";
import { Grid } from "@/components/Grid";
import { Section } from "@/components/Section";
import { TripCard } from "@/components/TripCard";
import { CTA } from "@/content/cta";
import { getListedTrips } from "@/content/source";
import { getSiteCopy } from "@/lib/site-copy";

export function generateMetadata() { return getPageSeoMetadata("/trips", "Travel", "Planet Infinity trips and experiences — desert and sea, camping and stargazing, long roads and short escapes."); }

export default async function TripsPage() {
  const [{ trips, usingDemoData }, copy] = await Promise.all([getListedTrips(), getSiteCopy()]);

  return (
    <>
      <Section tone="ivory" className="pi-listing-hero">
        <Container>
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel" }]} />
          <Eyebrow>Travel</Eyebrow>
          <h1 className="pi-listing-hero__title">Your world. Your way.</h1>
          <p className="pi-listing-hero__lede">Explore destinations for private travel on your own dates, join an announced group departure, or find a special experience in the calendar.</p>
          <TravelModes />
        </Container>
      </Section>

      <DestinationGrid compact />
      <Section tone="white" id="existing-trips">
        <Container>
          <div className="pi-travel-heading"><div><p className="pi-eyebrow">Existing experiences</p><h2>Trips & journeys</h2><p>Each experience keeps its own details and booking process. Confirm dates and departure points on its page.</p></div></div>
          {usingDemoData ? (
            <div className="pi-demo-banner" role="note">
              <strong>These are architecture test cases, not real trips.</strong>{" "}
              The four demo configurations below exist to prove that trip
              selection and seat booking work independently. Real trips replace
              them entirely — nothing here is a Planet Infinity departure, and
              no price, date or detail on them is real.
            </div>
          ) : null}

          {trips.length > 0 ? (
            <Grid columns={3}>
              {trips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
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
      <UpcomingCatalogGrid channel="trips" publishedSlugs={trips.map(trip=>trip.slug)} />
    </>
  );
}

