import { Card } from "./Card";
import { MediaBlock } from "./MediaBlock";
import type { Trip } from "@/content/trips";
import { WHITE_DESERT_JOURNEY } from "@/content/desert-journeys";

const WHITE_DESERT_SLUGS = ["white-desert-2-days", "white-desert-3-days"] as const;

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
          {departures.map(trip => {
            const variant = WHITE_DESERT_JOURNEY.variants?.find(item => item.slug === trip.slug);
            return <p key={trip.id}><span>{trip.duration}</span><strong>{variant ? "Early Bird " + (variant.earlyBirdEgp ?? variant.startingEgp).toLocaleString("en-US") + " EGP · Regular " + variant.startingEgp.toLocaleString("en-US") + " EGP / person" : "Price confirmed with offer"}</strong></p>;
          })}
        </div>
      </div>
    </Card>
  );
}
