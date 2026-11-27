import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { groupDepartures } from "@/lib/travel-calendar";
import { getEvents, getTripCatalogue } from "@/content/source";
import "@/app/travel-catalog.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trip Dates & Events",
  description: "See scheduled Planet Infinity group trips and dated events.",
  alternates: { canonical: "/travel-calendar" },
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Africa/Cairo" });

export default async function CalendarPage() {
  const [{ trips, temporarilyUnavailable }, events] = await Promise.all([getTripCatalogue(), getEvents()]);
  const now = Date.now();
  const groups = groupDepartures(trips, now);
  const upcomingEvents = events
    .filter((event) => !event.isDemo && event.startsAt && Date.parse(event.startsAt) >= now && !event.media.linkedTripSlug)
    .sort((a, b) => Date.parse(a.startsAt!) - Date.parse(b.startsAt!));

  return (
    <>
      <section className="pi-travel-hero">
        <Container>
          <Breadcrumbs trail={[{ label: "Travel", href: "/trips" }, { label: "Trip dates & events" }]} />
          <h1>Trip dates &amp; events</h1>
          <p className="pi-travel-hero__lede">Find a group trip or event with a set date.</p>
          <Link href="/destinations">For your own dates, browse destinations <span aria-hidden="true">↗</span></Link>
        </Container>
      </section>
      <section className="pi-travel-section" id="groups">
        <Container>
          <div className="pi-travel-heading"><h2>Group trips</h2></div>
          {groups.length ? (
            <div className="pi-program-grid">
              {groups.map((group) => (
                <Link className="pi-program-card" key={group.id} href={group.href}>
                  <time className="pi-travel-status" dateTime={group.date}>{dateFormatter.format(new Date(group.date))}</time>
                  <h3>{group.title}</h3>
                  <p>{group.detail}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="pi-travel-empty">
              <p>{temporarilyUnavailable ? "Live trip dates are temporarily unavailable." : "No upcoming group dates have been announced."}</p>
              <Link href="/trips#existing-trips">Browse trips</Link>
            </div>
          )}
        </Container>
      </section>
      <section className="pi-travel-section" id="themes">
        <Container>
          <div className="pi-travel-heading"><h2>Upcoming events</h2></div>
          {upcomingEvents.length ? (
            <div className="pi-program-grid">
              {upcomingEvents.map((event) => (
                <Link className="pi-program-card" key={event.id} href={`/events/${event.slug}`}>
                  <time className="pi-travel-status" dateTime={event.startsAt}>{dateFormatter.format(new Date(event.startsAt!))}</time>
                  <h3>{event.title}</h3>
                  <p>{event.shortDescription}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="pi-travel-empty">
              <p>No event dates to show right now.</p>
              <Link href="/events">Browse events</Link>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
