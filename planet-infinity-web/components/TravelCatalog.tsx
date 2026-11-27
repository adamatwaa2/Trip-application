import Link from "next/link";
import Image from "next/image";
import { Container } from "./Container";
import { ButtonLink } from "./Button";
import { GalleryLightbox } from "./GalleryLightbox";
import { CatalogDocumentCard } from "./CatalogDocumentCard";
import { DESTINATIONS, type Destination, type TravelProgram } from "@/content/travel-catalog";
import "@/app/travel-catalog.css";

const DESTINATION_PHOTOS = {
  egypt: { place: "Siwa Oasis, Egypt", author: "Volker Scherl", file: "Oase_Siwa.jpg", license: "Public domain" },
  jordan: { place: "Wadi Rum, Jordan", author: "Middle East Minorities", file: "Wadi_Rum_desert_landscape,_Jordan,_2018.jpg", license: "CC BY 4.0" },
  morocco: { place: "Aït Benhaddou, Morocco", author: "Mustang Joe", file: "Aït_Benhaddou_Ksar,_Morocco.jpg", license: "CC0 1.0" },
  georgia: { place: "Gergeti Trinity Church, Kazbegi, Georgia", author: "Stefan Wisselink", file: "Gergeti_Trinity_Church,_Kazbegi.jpg", license: "CC BY 2.0" },
  "white-desert": { place: "White Desert rock formations, Egypt", author: "Vyacheslav Argenberg", file: "White_Desert,_Rock_formations,_Egypt.jpg", license: "CC BY 4.0" },
};

export function DestinationPhoto({ destination, whiteDesert = false }: { destination: Destination; whiteDesert?: boolean }) {
  const id = whiteDesert ? "white-desert" : destination.slug;
  const photo = DESTINATION_PHOTOS[id as keyof typeof DESTINATION_PHOTOS];
  return (
    <figure className="pi-travel-photo">
      <Image
        src={`/images/travel/${id}.webp`}
        alt={photo.place}
        width={960}
        height={640}
        loading="eager"
        fetchPriority="high"
        unoptimized
      />
      <figcaption>
        {photo.place} · <a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(photo.file)}`}>{photo.author}</a>
        {" · "}{photo.license.startsWith("CC BY") ? (
          <a href={photo.license === "CC BY 2.0" ? "https://creativecommons.org/licenses/by/2.0/" : "https://creativecommons.org/licenses/by/4.0/"}>{photo.license}</a>
        ) : photo.license}{" · resized; thumbnails cropped"}
      </figcaption>
    </figure>
  );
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
    <div className="pi-destination-grid">{DESTINATIONS.map((d, i) => <Link className={`pi-destination-card pi-country-${d.slug}`} href={`/destinations/${d.slug}`} key={d.slug}><div className="pi-destination-card__top"><span>0{i+1} / {d.theme}</span><span aria-hidden="true">↗</span></div><Image className="pi-destination-card__photo" src={"/images/travel/" + d.slug + "-card.webp"} alt="" width={460} height={252} unoptimized/><div className="pi-destination-card__body"><p>Planet Infinity</p><h3>{d.name}</h3><p>{d.line}</p><small>{d.slug === "egypt" ? "Siwa & desert enquiries · more coming soon" : "Provisional programs · coming soon"}</small></div></Link>)}</div>
    <p className="pi-travel-photo-credits">Photo credits are listed on each country page.</p>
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
