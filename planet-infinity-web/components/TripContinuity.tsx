import { Breadcrumbs } from "./Breadcrumbs";
import { ButtonLink } from "./Button";
import { Card } from "./Card";
import { Container } from "./Container";
import { MediaBlock } from "./MediaBlock";
import { Section } from "./Section";
import snapshot from "@/content/public-trip-snapshot.json";

type ArchivedTrip = (typeof snapshot)[number];

export function findArchivedTrip(slug: string) {
  return snapshot.find((trip) => trip.slug === slug);
}

/** Show verified public cards in their usual grid when the live catalogue cannot be read. */
export function TripContinuityCards() {
  return snapshot.map((trip) => (
    <Card key={trip.slug} href={`/trips/${trip.slug}`} className="pi-tripcard">
      <MediaBlock src={trip.image} alt="" ratio="3-2" />
      <div className="pi-card__body">
        <p className="pi-card__meta">{trip.destination}</p>
        <h3 className="pi-card__title">{trip.title}</h3>
        <p className="pi-card__summary">{trip.summary}</p>
        <div className="pi-card__foot"><span>Dates and booking temporarily unavailable</span></div>
      </div>
    </Card>
  ));
}

export function TripContinuityPage({ trip }: { trip: ArchivedTrip }) {
  return (
    <Section tone="ivory" className="pi-listing-hero">
      <Container>
        <Breadcrumbs trail={[{ label: "Travel", href: "/trips" }, { label: trip.title }]} />
        <p className="pi-eyebrow">{trip.destination}</p>
        <h1 className="pi-listing-hero__title">{trip.title}</h1>
        <p className="pi-listing-hero__lede">{trip.summary}</p>
        <p>Online booking and live dates are temporarily unavailable. Contact us to ask about a future departure.</p>
        <ButtonLink href="/contact">Contact us about this trip</ButtonLink>
        <div style={{ maxWidth: "var(--pi-read)", marginTop: "var(--pi-s4)" }}>
          <MediaBlock src={trip.image} alt={trip.destination} ratio="3-2" />
        </div>
      </Container>
    </Section>
  );
}
