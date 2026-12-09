import { UpcomingExperiencePage } from "@/components/UpcomingWorlds";
import { SchoolHuntPage } from "@/components/SchoolHuntPage";
import { upcomingHref } from "@/content/upcoming-worlds";
import { getUpcomingWorld } from "@/lib/upcoming-catalog";
import type { Metadata } from "next";
import { cache } from "react";
import { findArchivedTrip, TripContinuityPage } from "@/components/TripContinuity";
import { notFound } from "next/navigation";
import { AvailabilityPill } from "@/components/AvailabilityPill";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogDocumentCard } from "@/components/CatalogDocumentCard";
import { CatalogThemeFrame } from "@/components/CatalogThemeFrame";
import { Container } from "@/components/Container";
import { DemoBadge } from "@/components/DemoBadge";
import { Eyebrow } from "@/components/Eyebrow";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { MediaBlock } from "@/components/MediaBlock";
import { Section } from "@/components/Section";
import { TripBookingModule } from "@/components/TripBookingModule";
import { getTripBySlug } from "@/content/source";
import { getDesertInventory } from "@/lib/desert-inventory";
import { getSiteCopy } from "@/lib/site-copy";
import { findDesertJourney } from "@/content/desert-journeys";
import { DesertJourneyPage } from "@/components/DesertJourneyPage";
import { WhiteDesertOverview } from "@/components/WhiteDesertOverview";
import { DuneExperience } from "@/components/DuneWorldExperience";

type Params = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

const getTripPageData = cache(async (slug: string) => {
  let temporarilyUnavailable = false;
  const trip = await getTripBySlug(slug, () => { temporarilyUnavailable = true; });
  return { trip, archived: temporarilyUnavailable ? findArchivedTrip(slug) : undefined };
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "white-desert") return { title: "White & Black Desert", description: "Choose a 2-day or 3-day White and Black Desert journey, or join the New Year’s Eve special with Djara Cave.", alternates: { canonical: "/trips/white-desert" } };
  const journey = findDesertJourney(slug);
  if (journey) return { title: journey.title, description: journey.summary, alternates: { canonical: `/trips/${slug}` } };
  if (slug === "school-hunt-dahab") return { title: "Seniors Hunt · Schools & Youth Crew", description: "Bring your school to a proposed Dahab championship, or join the youth crew and create experiences with your classmates.", alternates: { canonical: "/trips/school-hunt-dahab" } };
  const { trip, archived } = await getTripPageData(slug);
  if (archived) return { title: archived.title, description: archived.summary, alternates: { canonical: `/trips/${slug}` } };
  if (!trip) {
    const upcoming=await getUpcomingWorld(slug,"trip");
    if (upcoming && slug === "pirates-red-sea") return {
      title: "Pirates of the Red Sea · A Planet Infinity voyage",
      description: upcoming.description,
      alternates: { canonical: "/trips/pirates-red-sea" },
      openGraph: { title: "Pirates of the Red Sea", description: upcoming.description, url: "/trips/pirates-red-sea", images: [{ url: "/media/pirates/sailing-poster.jpg", width: 1280, height: 720, alt: "A wooden ship at sea — atmosphere footage for the Pirates of the Red Sea concept" }] },
    };
    return upcoming ? { title:upcoming.title+" · Upcoming", description:upcoming.description, alternates:{canonical:upcomingHref(upcoming)} } : { title:"Trip not found", robots:{index:false,follow:false} };
  }
  return {
    title: trip.title,
    description: trip.shortDescription,
    alternates: { canonical: `/trips/${trip.slug}` },
    openGraph: {
      title: trip.title,
      description: trip.shortDescription,
      url: `/trips/${trip.slug}`,
      images: trip.media.hero ? [{ url: trip.media.hero, alt: trip.media.heroAlt ?? trip.title }] : undefined,
    },
  };
}

export default async function TripPage({ params }: Params) {
  const { slug } = await params;
  if (slug === "white-desert") {
    const [departures, inventory] = await Promise.all([
      Promise.all([getTripBySlug("white-desert-3-days"), getTripBySlug("white-desert-2-days")]),
      getDesertInventory("white-desert"),
    ]);
    const trips = departures.filter((trip): trip is NonNullable<typeof trip> => Boolean(trip));
    if (!trips.length) notFound();
    return <WhiteDesertOverview trips={trips} departureChoices={inventory.departureChoices} />;
  }
  const journey = findDesertJourney(slug);
  if (journey?.slug === "dune-siwa") {
    const world = await getUpcomingWorld("dune-siwa", "trip");
    if (world) return <DuneExperience world={world} />;
  }
  if (journey) return <DesertJourneyPage journey={journey} />;
  const [{ trip, archived }, copy] = await Promise.all([getTripPageData(slug), getSiteCopy()]);
  if (archived) return <TripContinuityPage trip={archived} />;
  if (slug === "school-hunt-dahab") return <SchoolHuntPage trip={trip} />;
  if (!trip) {
    const upcoming=await getUpcomingWorld(slug,"trip");
    if(upcoming) return <UpcomingExperiencePage world={upcoming}/>;
    notFound();
  }

  const gallerySource = trip.media.gallery?.length
    ? trip.media.gallery
    : trip.media.hero
      ? [{ src: trip.media.hero, alt: trip.media.heroAlt ?? trip.title }]
      : [];
  const gallery = gallerySource
    .map((item) => item.type === "video" && item.poster === trip.media.hero ? { ...item, poster: undefined } : item)
    .filter((image, index, images) => images.findIndex((entry) => entry.src === image.src) === index);

  const facts = [
    ["Destination", trip.destination],
    ["Duration", trip.duration],
    ...(trip.slug.startsWith("white-desert-") ? [["Departure date", trip.departureDate], ["Return date", trip.returnDate]] as const : []),
    ["Meeting point", trip.meetingPoint],
    ["Departure", trip.departureTime],
    ["Return", trip.returnTime],
    ["Departure point", trip.departurePoint],
    ["Return point", trip.returnPoint],
    ["Package", trip.packageLabel],
    ["Accommodation", trip.accommodation],
    ["Transportation", trip.transportation],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <CatalogThemeFrame theme={trip.media.visualTheme} kind="trip">
      <section className="pi-trip-cinema">
        <MediaBlock
          src={trip.media.hero}
          videoSrc={trip.media.video}
          alt={trip.media.heroAlt ?? trip.title}
          ratio="21-9"
          radius="none"
          className="pi-trip-cinema__media"
          emptyLabel={trip.destination}
          eager
        >
          <Container className="pi-trip-cinema__content">
            <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel", href: "/trips" }, { label: trip.title }]} />
            <Eyebrow>{trip.destination}</Eyebrow>
            <h1>{trip.title}</h1>
            <p>{trip.shortDescription}</p>
          </Container>
        </MediaBlock>
      </section>

      {trip.document ? (
        <Section tone="white" className="pi-trip-document-rail">
          <Container>
            <CatalogDocumentCard url={trip.document.url} label={trip.document.label} kind="trip" />
          </Container>
        </Section>
      ) : null}

      <Section tone="white" className="pi-trip-story">
        <Container>
          {trip.isDemo ? <p className="pi-trip-hero__demo"><DemoBadge /> This is an architecture test case, not a real Planet Infinity trip.</p> : null}
          <div className="pi-trip-layout">
            <div className="pi-trip-main">
              <section className="pi-trip-block pi-trip-block--intro">
                <Eyebrow>Trip story</Eyebrow>
                <h2>{copy.trip_overview_title}</h2>
                {trip.description.map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
              </section>

              {gallery.length ? (
                <section className="pi-trip-block pi-trip-block--gallery">
                  <div className="pi-trip-block__head"><div><Eyebrow>Photography</Eyebrow><h2>{copy.trip_gallery_title}</h2></div><p>{copy.trip_gallery_hint}</p></div>
                  <GalleryLightbox images={gallery} layout={trip.media.galleryLayout ?? (trip.slug === "outer-banks-sinai" ? "swipe" : "grid")} />
                </section>
              ) : null}

              {facts.length ? (
                <section className="pi-trip-block">
                  <Eyebrow>At a glance</Eyebrow>
                  <h2>{copy.trip_details_title}</h2>
                  <dl className="pi-trip-facts">
                    {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                    {trip.availability ? <div><dt>Availability</dt><dd><AvailabilityPill state={trip.availability} /></dd></div> : null}
                  </dl>
                </section>
              ) : null}

              {trip.included?.length || trip.notIncluded?.length ? (
                <section className="pi-trip-block"><h2>{copy.trip_included_title}</h2><div className="pi-includes"><ul className="pi-includes__list pi-includes__list--in">{trip.included?.map((item) => <li key={item}>{item}</li>)}</ul><div><h3 className="pi-includes__subtitle">{copy.trip_not_included_title}</h3><ul className="pi-includes__list pi-includes__list--out">{trip.notIncluded?.map((item) => <li key={item}>{item}</li>)}</ul></div></div></section>
              ) : null}

              {trip.itinerary?.length ? <section className="pi-trip-block"><h2>{copy.trip_itinerary_title}</h2><ol className="pi-itinerary">{trip.itinerary.map((stop) => <li key={stop.label}><p className="pi-itinerary__label">{stop.label}</p><h3 className="pi-itinerary__title">{stop.title}</h3><p className="pi-itinerary__body">{stop.body}</p></li>)}</ol></section> : null}

              {trip.importantInformation?.length ? <section className="pi-trip-block"><h2>{copy.trip_information_title}</h2><ul className="pi-notes">{trip.importantInformation.map((item) => <li key={item}>{item}</li>)}</ul></section> : null}

              {trip.faq?.length ? <section className="pi-trip-block"><h2>{copy.trip_questions_title}</h2><div className="pi-faq">{trip.faq.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></section> : null}

              <section className="pi-trip-block"><h2>{copy.trip_cancellation_title}</h2><p className="pi-trip-block__body">{trip.cancellationSummary ?? "Cancellation terms are set per trip and shared in writing before any payment is made."}</p></section>
            </div>

            <aside className="pi-trip-aside" aria-label="Booking options"><TripBookingModule trip={trip} /></aside>
          </div>
        </Container>
      </Section>
    </CatalogThemeFrame>
  );
}

