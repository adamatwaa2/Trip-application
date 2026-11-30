import Link from "next/link";
import { MOROCCO_PROGRAMS } from "@/content/morocco-programs";
import { MoroccoProgramCard } from "./MoroccoPrograms";
import { JORDAN_PROGRAMS } from "@/content/jordan-programs";
import { JordanProgramCard } from "./JordanPrograms";
import Image from "next/image";
import { Container } from "./Container";
import { GalleryLightbox } from "./GalleryLightbox";
import { CatalogDocumentCard } from "./CatalogDocumentCard";
import { DESTINATIONS, type Destination, type TravelProgram } from "@/content/travel-catalog";
import "@/app/travel-catalog.css";

const DESTINATION_PHOTOS = {
  egypt: { asset: "giza", place: "The Pyramids of Giza, Egypt", author: "Benjamin Inbar", file: "Giza_Pyramids_Panorama.jpg", license: "CC BY-SA 4.0" },
  siwa: { place: "Siwa Oasis, Egypt", author: "Volker Scherl", file: "Oase_Siwa.jpg", license: "Public domain" },
  jordan: { place: "Wadi Rum, Jordan", author: "Middle East Minorities", file: "Wadi_Rum_desert_landscape,_Jordan,_2018.jpg", license: "CC BY 4.0" },
  morocco: { asset: "marrakech", place: "Jemaa el-Fna, Marrakech", author: "Jorge Franganillo", file: "Marrakech_Jemaa_el-Fna_(54257879841).jpg", license: "CC BY 2.0" },
  georgia: { asset: "kazbegi", place: "Gergeti Trinity Church, Kazbegi, Georgia", author: "Millodarka", file: "Gergeti_Trinity_Church_2023.jpg", license: "CC BY-SA 4.0" },
  turkiye: { place: "Cappadocia at sunrise, Türkiye", author: "Rumeysaraz", file: "Air_Balloons_and_Rock_Sites_of_Cappadocia_at_sunrise.jpg", license: "CC BY-SA 4.0" },
  kenya: { place: "Zebras in the Maasai Mara, Kenya", author: "Daniel Case", file: "Zebra_herd,_Maasai_Mara_National_Reserve,_Kenya.jpg", license: "CC BY-SA 4.0" },
  "white-desert": { place: "White Desert rock formations, Egypt", author: "Vyacheslav Argenberg", file: "White_Desert,_Rock_formations,_Egypt.jpg", license: "CC BY 4.0" },
};

export function DestinationPhoto({ destination, program }: { destination: Destination; program?: string }) {
  const id = program === "white-black-desert" ? "white-desert" : program === "siwa" ? "siwa" : destination.slug;
  const photo = DESTINATION_PHOTOS[id as keyof typeof DESTINATION_PHOTOS];
  const asset = "asset" in photo ? photo.asset : id === "siwa" ? "egypt" : id;
  return (
    <figure className="pi-travel-photo">
      <Image
        src={`/images/travel/${asset}.webp`}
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
          <a href={photo.license === "CC BY-SA 4.0" ? "https://creativecommons.org/licenses/by-sa/4.0/" : photo.license === "CC BY 2.0" ? "https://creativecommons.org/licenses/by/2.0/" : "https://creativecommons.org/licenses/by/4.0/"}>{photo.license}</a>
        ) : photo.license}{" · resized; photo or thumbnail cropped to fit"}
      </figcaption>
    </figure>
  );
}

export function DestinationGrid({ placement = "directory" }: { placement?: "directory" | "travel" }) {
  return (
    <section id={placement === "travel" ? "global-programs" : undefined} className={placement === "travel" ? "pi-travel-section pi-destination-index pi-destination-index--travel" : "pi-travel-section pi-destination-index"} aria-label="Global Programs">
      <Container>
        {placement === "travel" ? <div className="pi-travel-heading"><div><h2>Global Programs</h2><p>Choose a destination and explore your next journey.</p></div></div> : null}
        <div className="pi-destination-grid">
          {DESTINATIONS.map((destination) => (
            <Link className={`pi-destination-card pi-country-${destination.slug}`} href={`/destinations/${destination.slug}`} key={destination.slug} prefetch={false}>
              <Image className="pi-destination-card__photo" src={`/images/travel/${destination.slug}-card.webp`} alt="" width={460} height={252} unoptimized />
              <div className="pi-destination-card__body">
                <p>Planet Infinity</p>
                <h2>{destination.name} <span aria-hidden="true">↗</span></h2>
                <p>{destination.theme}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="pi-travel-photo-credits">Photo credits are listed on each country page.</p>
      </Container>
    </section>
  );
}
export function ProgramCard({ program, destination }: { program: TravelProgram; destination: Destination }) {
  const jordan = destination.slug === "jordan" ? JORDAN_PROGRAMS.find(p => p.slug === program.slug) : undefined;
  if (jordan) return <JordanProgramCard program={jordan}/>;
  const morocco = destination.slug === "morocco" ? MOROCCO_PROGRAMS.find(p => p.slug === program.slug) : undefined;
  if (morocco) return <MoroccoProgramCard program={morocco}/>;
  const inner = <><p className="pi-travel-status">{program.status === "enquiry" ? "Private trip" : "In development"}</p><h3>{program.title}</h3><p>{program.summary}</p><div className="pi-program-card__foot"><span>{program.status === "enquiry" ? "View trip" : ""}</span>{program.status === "enquiry" ? <span aria-hidden="true">↗</span> : null}</div></>;
  return program.status === "enquiry" ? <Link className="pi-program-card" href={`/destinations/${destination.slug}/${program.slug}`}>{inner}</Link> : <article className="pi-program-card pi-program-card--soon">{inner}</article>;
}
export function LandOnlyNote() {
  return <div className="pi-travel-note"><strong>Come from anywhere. Start at the destination.</strong><p>Private programs are land-only. Your starting city and meeting point are agreed in your quote. Flights are excluded; optional flight assistance can be requested. Nationality or residency may affect admission fees, which will be itemised where applicable. No price or availability is confirmed until you receive a reviewed proposal.</p></div>;
}

export function ReviewedProgramAssets({ program }: { program: TravelProgram }) {
  if (!program.supplier.reviewedAt || !Number.isFinite(Date.parse(program.supplier.reviewedAt))) return null;
  return <>{program.gallery.length ? <section><h2>A closer look</h2><GalleryLightbox images={program.gallery}/></section> : null}{program.supplier.documents.length ? <section><h2>Your program details</h2>{program.supplier.documents.map(doc=><CatalogDocumentCard key={doc.url} url={doc.url} label={doc.label} kind="trip"/>)}</section> : null}</>;
}
