import type { Trip } from "@/content/trips";
import { AvailabilityPill } from "./AvailabilityPill";
import { Card } from "./Card";
import { DemoBadge } from "./DemoBadge";
import { MediaBlock } from "./MediaBlock";
import { Placeholder } from "./Placeholder";
import { Price } from "./Price";
import { Pill } from "./Pill";
import type { DesertJourney } from "@/content/desert-journeys";

/**
 * Card anatomy (PI-WB-002, Plate 06): image first, mono meta row of at most
 * three items, title at two lines maximum, price left and availability right,
 * whole card is the link.
 *
 * The card ALWAYS routes to the trip detail page and never to a booking flow.
 * It cannot know which of the four configurations a trip uses, so it never
 * mentions seats, never shows a booking control, and never assumes two trips
 * are booked the same way. The detail page decides.
 */
export function TripCard({ trip, journey, scheduleLabel, siwaRates }: { trip?: Trip; journey?: DesertJourney; scheduleLabel?: string; siwaRates?: { seliyaa?: number; taghaghien?: number } }) {
  if (!trip && !journey) return null;
  const title = journey?.title ?? trip!.title;
  const destination = journey?.destination ?? trip!.destination;
  const duration = journey?.duration ?? trip!.duration;
  const summary = journey?.summary ?? trip!.shortDescription;
  const hero = journey?.hero ?? trip!.media.hero;
  const href = `/trips/${journey?.slug ?? trip!.slug}`;
  return (
    <Card href={href} className="pi-tripcard">
      <MediaBlock
        src={hero}
        alt={journey?.destination ?? trip?.media.heroAlt ?? ""}
        ratio="3-2"
        emptyLabel={destination}
      />
      <div className="pi-card__body">
        <p className="pi-card__meta">
          {destination}
          <span aria-hidden="true"> · </span>
          {duration ?? <Placeholder id="tripDuration" label="Duration not set" />}
        </p>

        <h3 className="pi-card__title">{title}</h3>
        <p className="pi-card__summary">{summary}</p>
        {scheduleLabel ? <p className="pi-card__meta">{scheduleLabel}</p> : null}

        {trip?.isDemo ? (
          <p className="pi-card__flags">
            <DemoBadge />
          </p>
        ) : null}

        <div className="pi-card__foot">
          {journey?.variants?.length ? <div className="pi-card__journey-prices">{journey.variants.map(variant => <span key={variant.slug}><small>{variant.duration}</small><Price egp={variant.earlyBirdEgp ?? variant.startingEgp} unit={variant.earlyBirdEgp ? "early bird / person" : "per person"} />{variant.earlyBirdEgp ? <small>Regular {variant.startingEgp.toLocaleString("en-US")} EGP</small> : null}</span>)}</div>
            : journey?.slug === "siwa-oasis" ? <div className="pi-card__journey-prices">{siwaRates?.seliyaa || siwaRates?.taghaghien ? <>{siwaRates.seliyaa ? <span><small>Seliyaa · confirmed offer</small><Price egp={siwaRates.seliyaa} unit="per person · from" /></span> : null}{siwaRates.taghaghien ? <span><small>Taghaghien Island · confirmed offer</small><Price egp={siwaRates.taghaghien} unit="per person · from" /></span> : null}</> : <span><small>Seliyaa & Taghaghien Island</small><strong>Price varies by room and occupancy</strong></span>}</div>
            : journey ? <Price egp={journey.tiers[0]?.startingEgp} unit="per person · estimate" />
            : <Price egp={trip!.priceEgp} usd={trip!.priceUsd} currency={trip!.currency} unit={trip!.priceUnit ?? "per person"} />}
          {journey ? <Pill tone="neutral">Choose options</Pill> : <AvailabilityPill state={trip!.availability} />}
        </div>
      </div>
    </Card>
  );
}
