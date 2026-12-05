import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { CatalogDocumentCard } from "@/components/CatalogDocumentCard";
import { Container } from "@/components/Container";
import { Price } from "@/components/Price";
import { Section } from "@/components/Section";
import { getTripBySlug } from "@/content/source";
import type { Trip } from "@/content/trips";

export const dynamic = "force-dynamic";

const choices = [
  { slug: "white-desert-3-days", date: "17 December 2026", duration: "3 days / 2 nights" },
  { slug: "white-desert-2-days", date: "18 December 2026", duration: "2 days / 1 night" },
  { slug: "white-desert-new-year-2026", date: "31 December 2026", duration: "3 days / 2 nights", special: true },
] as const;

function DepartureChoice({ trip, date, duration, special = false }: { trip: Trip; date: string; duration: string; special?: boolean }) {
  return (
    <article className={`pi-white-desert-booking-choice${special ? " pi-white-desert-booking-choice--special" : ""}`}>
      <p className="pi-card__meta">{special ? "New Year’s special · group trip" : "White & Black Desert"}</p>
      <h2 className="pi-card__title">{trip.departureDate ?? date}</h2>
      <p>{trip.duration ?? duration}</p>
      {special ? <p>New Year’s Eve stargazing, with Djara Cave included for this departure only.</p> : null}
      <div className="pi-card__foot">
        <Price egp={trip.priceEgp} currency={trip.currency} unit={special ? "per person · Early Bird" : trip.priceUnit ?? "per person"} />
      </div>
      <ButtonLink href={`/trips/${trip.slug}/book`}>Book this date</ButtonLink>
    </article>
  );
}

export default async function WhiteDesertBookingPage() {
  const trips = await Promise.all(choices.map(choice => getTripBySlug(choice.slug)));
  const available = choices.flatMap((choice, index) => {
    const trip = trips[index];
    return trip ? [{ choice, trip }] : [];
  });

  if (!available.length) notFound();

  return (
    <Section tone="white" className="pi-catalog-booking">
      <Container>
        <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel", href: "/trips" }, { label: "White & Black Desert" }, { label: "Choose a date" }]} />
        <p className="pi-eyebrow">White &amp; Black Desert</p>
        <h1 className="pi-flow__heading">Choose your departure</h1>
        <p>Choose one of the three group departures to see its program and continue to booking.</p>
        <div className="pi-white-desert-booking-choices">
          {available.map(({ choice, trip }) => <DepartureChoice key={trip.id} trip={trip} date={choice.date} duration={choice.duration} special={"special" in choice && choice.special} />)}
        </div>
        <section className="pi-trip-block" aria-label="White Desert program downloads">
          <h2>Download the program</h2>
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/Planet_Infinity_White_Desert_2_Days_1_Night_EN.pdf" label="2 days / 1 night · English PDF" kind="trip" />
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/White_Desert_3_Days_2_Nights_EN.pdf" label="3 days / 2 nights · English PDF" kind="trip" />
        </section>
      </Container>
    </Section>
  );
}
