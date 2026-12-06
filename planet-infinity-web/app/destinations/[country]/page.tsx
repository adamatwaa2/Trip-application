import type { Metadata } from "next";
import { MoroccoCollectionNote } from "@/components/MoroccoPrograms";
import { JordanCollection } from "@/components/JordanPrograms";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Container } from "@/components/Container";
import { DestinationContact } from "@/components/DestinationContact";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DestinationPhoto, LandOnlyNote, ProgramCard } from "@/components/TravelCatalog";
import { DESTINATIONS, TRAVEL_PROGRAMS, findDestination } from "@/content/travel-catalog";
import { GeorgiaPrograms } from "@/components/GeorgiaPrograms";
import { DesertJourneyCards } from "@/components/DesertJourneyPage";
import { WhiteDesertCombinedCard } from "@/components/WhiteDesertCombinedCard";
import { getListedTrips } from "@/content/source";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ country: string }> };

export function generateStaticParams() {
  return DESTINATIONS.map(({ slug }) => ({ country: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const destination = findDestination((await params).country);
  if (!destination) return {};
  return {
    title: { absolute: `Planet Infinity ${destination.name}` },
    description: destination.description,
    alternates: { canonical: `/destinations/${destination.slug}` },
  };
}

export default async function DestinationPage({ params }: Props) {
  const destination = findDestination((await params).country);
  if (!destination) notFound();

  const programs = TRAVEL_PROGRAMS.filter((program) => program.destination === destination.slug);
  const whiteDesertTrips = destination.slug === "egypt" ? (await getListedTrips()).trips : [];

  return (
    <div className={`pi-country-page pi-country-${destination.slug}`}>
      <section className="pi-country-hero">
        <Container>
          <Breadcrumbs trail={[{ label: "Global Programs", href: "/trips#global-programs" }, { label: destination.name }]} />
          <div className="pi-country-hero__grid">
            <div className="pi-country-intro">
              <p className="pi-country-brand">Planet Infinity</p>
              <h1>{destination.name}</h1>
              <p className="pi-country-theme">{destination.theme}</p>
              <p className="pi-country-summary">{destination.description}</p>
              <ul className="pi-country-places" aria-label="Places to explore">
                {destination.places.map((place) => <li key={place}>{place}</li>)}
              </ul>
              <div className="pi-country-actions">
                <DestinationContact destination={destination.name} />
                <Link href="#programs" className="pi-country-jump">See programs <span aria-hidden="true">↓</span></Link>
              </div>
            </div>
            <DestinationPhoto destination={destination} />
          </div>
        </Container>
      </section>
      {destination.slug === "georgia" ? <GeorgiaPrograms /> : null}
      {destination.slug === "jordan" ? <JordanCollection /> : <section className="pi-travel-section" id={destination.slug === "georgia" ? "route-ideas" : "programs"}>
        <Container>
          <div className="pi-travel-heading">
            <div>
              <h2>{destination.slug === "georgia" ? "More Georgia route ideas" : `Trips in ${destination.name}`}</h2>
              <p>{destination.slug === "morocco" ? "Four journeys, from the Atlantic coast to the royal cities and Sahara. Explore provisional itineraries and request your dates." : destination.slug === "egypt" ? "Explore private trips to Siwa and the White & Black Desert." : "Preview the routes we’re developing."}</p>
            </div>
            {destination.slug === "morocco" ? <Link href="/travel-enquiry">Request a Morocco journey <span aria-hidden="true">↗</span></Link> : <Link href="/travel-calendar#groups">Group trip dates <span aria-hidden="true">↗</span></Link>}
          </div>
          {destination.slug === "morocco" ? <MoroccoCollectionNote/> : null}
          {destination.slug === "egypt" ? <DesertJourneyCards /> : null}
          <div className="pi-program-grid">
            {destination.slug === "egypt" ? <WhiteDesertCombinedCard trips={whiteDesertTrips} /> : null}
            {programs.filter(program => destination.slug !== "egypt" || !["siwa", "white-black-desert"].includes(program.slug)).map((program) => <ProgramCard key={program.slug} program={program} destination={destination} />)}
          </div>
          {programs.some((program) => program.status === "enquiry") ? <LandOnlyNote /> : null}
        </Container>
      </section>}
    </div>
  );
}
