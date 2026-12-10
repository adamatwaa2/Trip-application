import Link from "next/link";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogDocumentCard } from "@/components/CatalogDocumentCard";
import { Container } from "@/components/Container";
import { Section } from "@/components/Section";
import type { Trip } from "@/content/trips";
import { getTripBySlug } from "@/content/source";

export const dynamic = "force-dynamic";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo",
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default async function WhiteDesertBookingPage() {
  const [twoDay, threeDay, newYear] = await Promise.all([
    getTripBySlug("white-desert-2-days"),
    getTripBySlug("white-desert-3-days"),
    getTripBySlug("white-desert-new-year-2026"),
  ]);
  const trips = [twoDay, threeDay, newYear].filter((trip): trip is Trip => Boolean(trip));
  const departures = trips.flatMap((trip) => (trip.optionGroups ?? []).flatMap((group) =>
    group.kind === "date" ? group.choices
      .filter((choice) => !choice.soldOut && Boolean(choice.scheduledAt) && Date.parse(choice.scheduledAt!) > Date.now())
      .map((choice) => ({ trip, choice })) : [],
  )).sort((a, b) => Date.parse(a.choice.scheduledAt!) - Date.parse(b.choice.scheduledAt!));

  return (
    <Section tone="white" className="pi-catalog-booking">
      <Container>
        <Breadcrumbs trail={[
          { label: "Home", href: "/" },
          { label: "Travel", href: "/trips" },
          { label: "White & Black Desert", href: "/trips/white-desert" },
          { label: "Choose a departure" },
        ]} />
        <p className="pi-eyebrow">Bahariya · White & Black Desert</p>
        <h1 className="pi-flow__heading">Choose a departure date</h1>
        <p>Choose one of the listed dates to open its booking form directly.</p>
        {departures.length ? <div className="pi-white-desert-departures">
          {departures.map(({ trip, choice }) => {
            const date = DATE_FORMAT.format(new Date(choice.scheduledAt!));
            const newYearSpecial = trip.slug === "white-desert-new-year-2026";
            return <Link className="pi-white-desert-departure" href={`/trips/${trip.slug}/book?departure=${encodeURIComponent(choice.id)}`} key={`${trip.id}-${choice.id}`}>
              <span className="pi-white-desert-departure__duration">{trip.duration}</span>
              <strong>{date}</strong>
              <span>{choice.detail ?? "Group departure"}</span>
              <span className="pi-white-desert-departure__price">{trip.priceEgp?.toLocaleString("en-US")} EGP per person · {newYearSpecial ? "New Year special · Djara Cave included" : "Early Bird"}</span>
              <span className="pi-white-desert-departure__action">Book this date ↗</span>
            </Link>;
          })}
        </div> : <p className="pi-white-desert-no-dates" role="status">No upcoming departures are published. Check back for new dates or <Link href="/contact">contact the team</Link>.</p>}
        <section className="pi-trip-block" aria-label="White Desert program downloads">
          <h2>Download the program</h2>
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/Planet_Infinity_White_Desert_2_Days_1_Night_EN.pdf" label="2 days / 1 night · English PDF" kind="trip" />
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/White_Desert_3_Days_2_Nights_EN.pdf" label="3 days / 2 nights · English PDF" kind="trip" />
        </section>
      </Container>
    </Section>
  );
}
