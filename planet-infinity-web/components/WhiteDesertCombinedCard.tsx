import { Card } from "./Card";
import { MediaBlock } from "./MediaBlock";
import type { Trip } from "@/content/trips";

const WHITE_DESERT_SLUGS = ["white-desert-3-days", "white-desert-2-days"] as const;

export function WhiteDesertCombinedCard({ trips }: { trips: Trip[] }) {
  const departures = WHITE_DESERT_SLUGS
    .map(slug => trips.find(trip => trip.slug === slug))
    .filter((trip): trip is Trip => Boolean(trip));

  if (!departures.length) return null;

  return (
    <Card href="/trips/white-desert/book" className="pi-tripcard">
      <MediaBlock
        src={departures[0].media.hero}
        alt={departures[0].media.heroAlt ?? "White and Black Desert, Egypt"}
        ratio="3-2"
        emptyLabel="White & Black Desert"
      />
      <div className="pi-card__body">
        <p className="pi-card__meta">Bahariya &amp; White Desert · December 2026</p>
        <h3 className="pi-card__title">White &amp; Black Desert</h3>
        <p className="pi-card__summary">White chalk landscapes, black desert horizons and nights under the stars.</p>
        <div className="pi-card__flags" aria-label="Available departure dates">
          {departures.map(trip => <p key={trip.id}>{trip.departureDate} · {trip.duration}</p>)}
        </div>
        <div className="pi-card__foot"><span>Choose a date to book</span><span aria-hidden="true">↗</span></div>
      </div>
    </Card>
  );
}
