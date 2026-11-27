import Link from "next/link";
import { Container } from "./Container";
import { ButtonLink } from "./Button";
import { GalleryLightbox } from "./GalleryLightbox";
import { CatalogDocumentCard } from "./CatalogDocumentCard";
import { DESTINATIONS, type Destination, type TravelProgram } from "@/content/travel-catalog";
import "@/app/travel-catalog.css";

export function DestinationArt({ destination }: { destination: Destination }) {
  return <svg className="pi-travel-art" viewBox="0 0 640 320" aria-hidden="true" focusable="false">
    <circle cx="482" cy="83" r="34" fill="currentColor" opacity=".35" />
    <g fill="none" stroke="currentColor" strokeWidth="2" opacity=".3"><ellipse cx="320" cy="155" rx="276" ry="116" /><ellipse cx="320" cy="155" rx="248" ry="91" /></g>
    {destination.motif === "mountains" ? <><path d="M0 305 177 72 255 171 366 36 640 305Z" fill="currentColor" opacity=".4"/><path d="m132 130 45-58 78 99-58-27-19-32-18 30Z M316 106l50-70 81 80-54-19-26-25-20 38Z" fill="var(--pi-ivory)"/><path d="M0 320 236 170 391 256 521 147 640 260v60Z" fill="currentColor" opacity=".65"/></> : destination.motif === "canyon" ? <><path d="M0 320V142l55-24 15-59 89-9 22 113 77 25 14 132ZM388 320l9-151 47-19 13-69 100-15 35 82 48 15v157Z" fill="currentColor" opacity=".5"/><path d="m0 250 132-19 115 89H0M640 245l-150-38-102 113h252" fill="currentColor" opacity=".5"/></> : destination.motif === "arches" ? <><path d="M105 320V132q0-103 103-103t103 103v188h-51V145q0-63-52-63t-52 63v175Z M352 320V173q0-85 85-85t85 85v147h-45V181q0-49-40-49t-40 49v139Z" fill="currentColor" opacity=".6"/></> : <><path d="M0 261q130-125 304-13t336-23v95H0Z" fill="currentColor" opacity=".35"/><path d="M0 300q200-140 384-35t256-2v57H0Z" fill="currentColor" opacity=".55"/><path d="M173 265q-8-72 3-131m0 10q-51-66-91-21 54-18 91 21 45-63 89-25-43-13-89 25m0-7q-12-63-52-52 39 10 52 52 18-63 47-48-29 12-47 48" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/></>}
    <path d="M0 315H640" stroke="currentColor" strokeWidth="2"/>
  </svg>;
}
export function TravelModes() {
  return <nav className="pi-travel-modes" aria-label="Ways to travel">
    <Link href="/destinations"><span>01 / Your own dates</span><strong>Private & custom travel ↗</strong><small>Year-round enquiries · arrangements on request</small></Link>
    <Link href="/travel-calendar#groups"><span>02 / Travel together</span><strong>Group departures ↗</strong><small>Only announced dates belong here</small></Link>
    <Link href="/travel-calendar#themes"><span>03 / Something different</span><strong>Themed calendar ↗</strong><small>One-off experiences and special events</small></Link>
  </nav>;
}
export function DestinationGrid({ compact = false }: { compact?: boolean }) {
  return <section className="pi-travel-section"><Container><div className="pi-travel-heading"><div><p className="pi-eyebrow">One planet. Your way.</p><h2>Four worlds. One Planet Infinity.</h2></div>{compact ? <ButtonLink href="/destinations" variant="secondary">Explore destinations</ButtonLink> : null}</div>
    <div className="pi-destination-grid">{DESTINATIONS.map((d, i) => <Link className={`pi-destination-card pi-country-${d.slug}`} href={`/destinations/${d.slug}`} key={d.slug}><div className="pi-destination-card__top"><span>0{i+1} / {d.theme}</span><span aria-hidden="true">↗</span></div><DestinationArt destination={d}/><div className="pi-destination-card__body"><p>Planet Infinity</p><h3>{d.name}</h3><p>{d.line}</p><small>{d.slug === "egypt" ? "Siwa & desert enquiries · more coming soon" : "Provisional programs · coming soon"}</small></div></Link>)}</div>
    {!compact ? <TravelModes/> : null}
  </Container></section>;
}
export function ProgramCard({ program, destination }: { program: TravelProgram; destination: Destination }) {
  const inner = <><p className="pi-travel-status">{program.status === "enquiry" ? "Private / custom · Enquire" : "Coming soon · Provisional"}</p><h3>{program.title}</h3><p>{program.summary}</p><div className="pi-program-card__foot"><span>{program.status === "enquiry" ? "Explore the journey" : "Program in preparation"}</span>{program.status === "enquiry" ? <span aria-hidden="true">↗</span> : null}</div></>;
  return program.status === "enquiry" ? <Link className="pi-program-card" href={`/destinations/${destination.slug}/${program.slug}`}>{inner}</Link> : <article className="pi-program-card pi-program-card--soon">{inner}</article>;
}
export function LandOnlyNote() {
  return <div className="pi-travel-note"><strong>Come from anywhere. Start at the destination.</strong><p>Private programs are land-only. Your starting city and meeting point are agreed in your quote. Flights are excluded; optional flight assistance can be requested. Nationality or residency may affect admission fees, which will be itemised where applicable. No price or availability is confirmed until you receive a reviewed proposal.</p></div>;
}

export function ReviewedProgramAssets({ program }: { program: TravelProgram }) {
  if (!program.supplier.reviewedAt || !Number.isFinite(Date.parse(program.supplier.reviewedAt))) return null;
  return <>{program.gallery.length ? <section><h2>A closer look</h2><GalleryLightbox images={program.gallery}/></section> : null}{program.supplier.documents.length ? <section><h2>Your program details</h2>{program.supplier.documents.map(doc=><CatalogDocumentCard key={doc.url} url={doc.url} label={doc.label} kind="trip"/>)}</section> : null}</>;
}
