import Link from "next/link";
import { getUpcomingWorlds } from "@/lib/upcoming-catalog";
import { UpcomingCatalogGrid } from "@/components/UpcomingCatalogGrid";

import { getPageSeoMetadata } from "@/lib/site-presentation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Container";
import { EmptyState } from "@/components/EmptyState";
import { Eyebrow } from "@/components/Eyebrow";
import { Grid } from "@/components/Grid";
import { Section } from "@/components/Section";
import { TripContinuityCards } from "@/components/TripContinuity";
import { TripCard } from "@/components/TripCard";
import { CTA } from "@/content/cta";
import { getListedTrips } from "@/content/source";
import { getSiteCopy } from "@/lib/site-copy";

export function generateMetadata() { return getPageSeoMetadata("/trips", "Travel", "Planet Infinity trips and experiences — desert and sea, camping and stargazing, long roads and short escapes."); }

export default async function TripsPage() {
  void getUpcomingWorlds();
  const [{ trips, usingDemoData, temporarilyUnavailable }, copy] = await Promise.all([getListedTrips(), getSiteCopy()]);

  return (
    <>
      <Section tone="ivory" className="pi-listing-hero">
        <Container>
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel" }]} />
          <Eyebrow>Travel</Eyebrow>
          <h1 className="pi-listing-hero__title">{copy.trips_title}</h1>
          <p className="pi-listing-hero__lede">{copy.trips_lede}</p>
        </Container>
      </Section>

      <Section tone="white" id="existing-trips">
        <Container>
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
      <Section tone="ivory">
        <Container>
          <div className="pi-home-catalog-actions">
            <Link href="/destinations" className="pi-btn pi-btn--secondary" prefetch={false}>Explore destinations</Link>
            <Link href="/travel-calendar" className="pi-btn pi-btn--tertiary" prefetch={false}>Trip dates &amp; events</Link>
          </div>
        </Container>
      </Section>
    </>
  );
}

