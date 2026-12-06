import { Card } from "./Card";
import { MediaBlock } from "./MediaBlock";
import type { Trip } from "@/content/trips";

const WHITE_DESERT_SLUGS = ["white-desert-2-days", "white-desert-3-days", "white-desert-new-year-2026"] as const;

export function WhiteDesertCombinedCard({ trips }: { trips: Trip[] }) {
  const departures = WHITE_DESERT_SLUGS
    .map(slug => trips.find(trip => trip.slug === slug))
    .filter((trip): trip is Trip => Boolean(trip));

  if (!departures.length) return null;

  return (
    <Card href="/trips/white-desert" className="pi-tripcard">
      <MediaBlock
        src={departures[0].media.hero}
        alt={departures[0].media.heroAlt ?? "White and Black Desert, Egypt"}
        ratio="3-2"
        emptyLabel="White & Black Desert"
      />
      <div className="pi-card__body">
        <p className="pi-card__meta">Bahariya, White Desert &amp; Black Desert</p>
        <h3 className="pi-card__title">White &amp; Black Desert</h3>
        <p className="pi-card__summary">White chalk landscapes, black desert horizons and a night beneath the stars.</p>
        <div className="pi-card__flags pi-white-desert-prices" aria-label="Package prices">
          {departures.map(trip => <p key={trip.id}><span>{trip.slug === "white-desert-new-year-2026" ? "New Year’s Special · 3 days / 2 nights · Early Bird" : trip.duration}</span><strong>EGP {trip.priceEgp?.toLocaleString("en-EG") ?? "—"}</strong></p>)}
        </div>
      </div>
    </Card>
  );
}
