import Image from "next/image";
import Link from "next/link";
import { Container } from "./Container";
import { Breadcrumbs } from "./Breadcrumbs";
import { DestinationContact } from "./DestinationContact";
import { CTA } from "@/content/cta";
import { MOROCCO_PRICE_BASIS, type MoroccoProgram } from "@/content/morocco-programs";
import "@/app/morocco-programs.css";

export function MoroccoPhoto({ program, eager = false }: { program: MoroccoProgram; eager?: boolean }) {
  const p = program.photo;
  return <figure className="pi-travel-photo pi-morocco-photo">
    <Image src={`/images/travel/morocco/${program.slug}.webp`} alt={p.alt} width={1200} height={800} loading={eager ? "eager" : "lazy"} unoptimized />
    <figcaption><a href={p.source}>{p.alt}</a> · <a href={p.authorUrl ?? p.source}>{p.author}</a> · <a href={p.licenseUrl}>{p.license}</a> · resized, cropped to fit. Destination photograph; accommodation and activities may differ.</figcaption>
  </figure>;
}

function BrochureLink({ program }: { program: MoroccoProgram }) {
  return program.brochureUrl
    ? <div><a className="pi-btn pi-btn--secondary" href={program.brochureUrl} download={program.brochureFilename} aria-label={`Download ${program.title} program PDF`}>Download Program PDF</a><p className="pi-morocco-pdf-pending">Provisional brochure · illustrations, not photographs.{program.confirmationNote ? " The 5-day schedule still requires supplier confirmation." : " Final services and terms require supplier confirmation."}</p></div>
    : <p className="pi-morocco-pdf-pending">Program PDF temporarily unavailable — please enquire for the reviewed brochure.</p>;
}

export function MoroccoPrice({ program }: { program: MoroccoProgram }) {
  return <div className="pi-morocco-price"><strong>From USD {program.startingPrice.toLocaleString("en-US")}</strong><span>Provisional · per person · {program.minimumDays}-day option{program.confirmationNote ? " (timing pending)" : ""}</span><span>15–18 guests · twin/double sharing</span><span>Flights & visa excluded · date and availability dependent</span></div>;
}

export function MoroccoProgramCard({ program }: { program: MoroccoProgram }) {
  return <article className="pi-program-card pi-morocco-card">
    <MoroccoPhoto program={program}/>
    <p className="pi-travel-status">Morocco collection · Enquiries open</p>
    <h3><Link href={`/destinations/morocco/${program.slug}`}>{program.title}</Link></h3>
    <p>{program.summary}</p>
    <p><strong>{program.duration}</strong></p>
    <MoroccoPrice program={program}/>
    {program.confirmationNote ? <p className="pi-morocco-pending">5-day schedule requires supplier confirmation. The detailed preview shows 7 days, quoted separately.</p> : null}
    <div className="pi-morocco-card__actions">
      <Link href={`/destinations/morocco/${program.slug}`}>Explore itinerary <span aria-hidden="true">↗</span></Link>
      <Link className="pi-btn pi-btn--primary" href={`/travel-enquiry?program=${program.slug}`}>{CTA.requestToBook}</Link>
      <BrochureLink program={program}/>
    </div>
  </article>;
}

export function MoroccoCollectionNote() {
  return <div className="pi-travel-note pi-morocco-collection-note"><strong>Plan now. Confirm after a reviewed proposal.</strong><p>{MOROCCO_PRICE_BASIS}</p><p>Routes, hotels, activities and timings are provisional. The two 5-day schedules require supplier confirmation and are not presented as final itineraries. There are no confirmed departure dates or payments for these programs; a booking request creates an enquiry only.</p><p><a href="/documents/travel/morocco/Planet_Infinity_Morocco_Collection.pdf" download="Planet_Infinity_Morocco_Collection.pdf">Download all four program brochures (PDF)</a></p><p className="pi-morocco-pdf-pending">16 pages · provisional customer collection · illustrations, not photographs. The two 5-day schedules remain subject to supplier confirmation.</p></div>;
}

export function MoroccoProgramPage({ program }: { program: MoroccoProgram }) {
  return <div className="pi-country-morocco">
    <section className="pi-travel-hero"><Container>
      <Breadcrumbs trail={[{ label: "Destinations", href: "/destinations" }, { label: "Morocco", href: "/destinations/morocco" }, { label: program.title }]}/>
      <div className="pi-travel-hero__grid"><div>
        <p className="pi-eyebrow">Planet Infinity Morocco</p><h1>{program.title}</h1>
        <p className="pi-travel-hero__lede">{program.summary}</p><p><strong>{program.duration}</strong></p>
        <MoroccoPrice program={program}/>
        <div className="pi-travel-actions"><Link className="pi-btn pi-btn--primary" href={`/travel-enquiry?program=${program.slug}`}>{CTA.requestToBook}</Link><DestinationContact destination="Morocco" program={program.title}/></div>
        <p>Request only. Dates, availability and supplier terms must be agreed before any booking or payment.</p>
      </div><MoroccoPhoto program={program} eager/></div>
    </Container></section>
    <section className="pi-travel-section"><Container>
      {program.confirmationNote ? <div className="pi-travel-note pi-morocco-pending"><strong>5-day option awaiting confirmation</strong><p>{program.confirmationNote}</p></div> : null}
      <div className="pi-travel-detail"><div>
        <p className="pi-eyebrow">Provisional route · {program.itineraryDays}-day version</p>
        <h2>Your journey, day by day</h2>
        <p>This is the supplier’s proposed longest version, subject to final review. Shorter options have different visits and pricing; the starting estimate is for {program.minimumDays} days.</p>
        <ol className="pi-morocco-itinerary">{program.itinerary.map((day, i) => <li key={day}><strong>Day {i + 1}</strong><p>{day}</p></li>)}</ol>
        <h3>Shorter options</h3><p>{program.shorterVersions}</p>
      </div><aside className="pi-travel-facts">
        <strong>Before you plan</strong><dl>
          <dt>Route ideas across the available versions</dt><dd>{program.route.join(" → ")}</dd>
          <dt>Arrival & departure</dt><dd>{program.startingPoint}</dd>
          <dt>Proposed accommodation</dt><dd>{program.accommodation}</dd>
          <dt>Services to confirm in your proposal</dt><dd>Private transport, airport transfers, local guides, entrance tickets and listed activities. Final inclusions and operating conditions require written confirmation.</dd>
          <dt>Excluded</dt><dd>International flights, visa fees, optional activities, tips, personal expenses, hotel tourist taxes and meals other than stated breakfast and any confirmed desert camp dinner.</dd>
        </dl>
        <h3>Program brochure</h3><BrochureLink program={program}/>
        <p>The brochure uses destination-inspired illustrations. It remains provisional until the supplier confirms the route, services and terms.</p>
      </aside></div>
      <MoroccoCollectionNote/>
    </Container></section>
  </div>;
}
