import Image from "next/image";
import Link from "next/link";
import { Container } from "./Container";
import { getSiteCopy } from "@/lib/site-copy";
import catalogue from "@/content/georgia-programs.json";
import "@/app/georgia-programs.css";

export async function GeorgiaPrograms() {
  const { contact_whatsapp } = await getSiteCopy();
  const phone = contact_whatsapp.replace(/[\s().-]/g, "").replace(/^\+|^00/, "");
  function enquiry(mode: "Group Trips" | "Private Trips", title?: string) {
    const message = `Hi Planet Infinity! I would like to enquire about Georgia ${mode}${title ? `: ${title}` : ""}. Please send the confirmed itinerary and a written quote.`;
    return /^[1-9]\d{7,14}$/.test(phone)
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `/contact?destination=georgia&tripType=${encodeURIComponent(mode)}${title ? `&program=${encodeURIComponent(title)}` : ""}`;
  }

  return (
    <section className="pi-travel-section pi-georgia-programs" id="programs" aria-labelledby="georgia-programs-heading">
      <Container>
        <div className="pi-travel-heading">
          <div>
            <p className="pi-travel-status">Planet Infinity Georgia · Program previews</p>
            <h2 id="georgia-programs-heading">Three ways to discover Georgia</h2>
            <p>City stories, coastal days and mountain horizons. Find your starting point, then shape the details with us.</p>
          </div>
          <a href="/georgia/georgia-catalogue-preview.pdf" download>Download catalogue preview (PDF)</a>
        </div>
        <div className="pi-travel-note pi-georgia-review">
          <strong>Preview prices. Final details on request.</strong>
          <p>{catalogue.priceNote} Daily itineraries, hotels and included services are still being verified. These previews are not booking confirmations.</p>
        </div>
        <div className="pi-program-grid">
          {catalogue.programs.map(program => {
            const photo = catalogue.photos.find(item => item.id === program.image)!;
            return (
              <article className="pi-program-card pi-georgia-card" key={program.slug}>
                <Image src={`/georgia/photos/${program.image}.jpg`} alt={`${photo.place}; destination inspiration, itinerary to confirm`} width={720} height={480} unoptimized />
                <p className="pi-travel-status">{program.duration}</p>
                <h3>{program.title}</h3>
                <p className="pi-georgia-scope">{program.scope}</p>
                <p>{program.summary}</p>
                <dl className="pi-georgia-prices" aria-label="Indicative regular prices per person in USD">
                  {program.options.map(option => <div key={option.category}><dt>{option.category} · indicative</dt><dd>${option.amount}</dd></div>)}
                </dl>
                <p className="pi-georgia-small">Per person · 20 travelers · double sharing · land-only. Hotel categories proposed; properties to confirm.</p>
                <div className="pi-georgia-links">
                  <a href={`/georgia/${program.slug}-preview.pdf`} download>Download preview (PDF)</a>
                  <a href={enquiry("Group Trips", program.title)}>Group Trips inquiry ↗</a>
                  <a href={enquiry("Private Trips", program.title)}>Private Trips inquiry ↗</a>
                </div>
              </article>
            );
          })}
        </div>
        <div className="pi-georgia-modes">
          <article className="pi-travel-note">
            <h3>Group Trips</h3>
            <p>Travel with a scheduled group. Georgia departure dates and spaces have not been confirmed.</p>
            <a className="pi-btn pi-btn--primary" href={enquiry("Group Trips")}>Ask about Group Trips</a>
            <p><Link href="/travel-calendar#groups">Explore the group calendar</Link></p>
          </article>
          <article className="pi-travel-note">
            <h3>Private Trips</h3>
            <p>Your own dates, companions and pace. Tell us your group size and preferred hotel category for a separate quote.</p>
            <a className="pi-btn pi-btn--secondary" href={enquiry("Private Trips")}>Request a private quote</a>
            <p>Flights are excluded. Optional flight assistance can be discussed.</p>
          </article>
        </div>
        <details className="pi-georgia-credits">
          <summary>Destination photo credits</summary>
          <p>Images show destination inspiration; pictured places are not confirmed inclusions.</p>
          <ul>{catalogue.photos.map(photo => <li key={photo.id}><a href={photo.source}>{photo.place} — {photo.author}</a> · <a href={photo.licenseUrl}>{photo.license}</a>. Resized and cropped to fit; photo adaptations shared under the same license.</li>)}</ul>
        </details>
      </Container>
    </section>
  );
}
