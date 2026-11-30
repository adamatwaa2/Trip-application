import Image from "next/image";
import Link from "next/link";
import { Container } from "./Container";
import { Breadcrumbs } from "./Breadcrumbs";
import { DestinationContact } from "./DestinationContact";
import { JORDAN_PROGRAMS, JORDAN_DAYS, JORDAN_ROUTE, JORDAN_PRICE_BASIS, JORDAN_INCLUDED, JORDAN_EXCLUDED, jordanBrochure, type JordanProgram } from "@/content/jordan-programs";
import "@/app/jordan-programs.css";

const PHOTOS = {
  petra: { src: "/images/travel/jordan/petra.jpg", alt: "The Treasury at Petra, Jordan", author: "Pieter van Eekeren", file: "TreasuryPetra.jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
  "wadi-rum": { src: "/images/travel/jordan.webp", alt: "Sandstone mountains and desert in Wadi Rum, Jordan", author: "Middle East Minorities", file: "Wadi_Rum_desert_landscape,_Jordan,_2018.jpg", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  aqaba: { src: "/images/travel/jordan/aqaba.jpg", alt: "South Beach in Aqaba, Jordan", author: "عباد ديرانية", file: "Aqaba's_South_Beach.jpg", license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" },
};
function JordanPhoto({ photo, eager = false }: { photo: JordanProgram["photo"]; eager?: boolean }) {
  const p = PHOTOS[photo];
  return <figure className="pi-travel-photo pi-jordan-photo"><Image src={p.src} alt={p.alt} width={1200} height={800} loading={eager ? "eager" : "lazy"} unoptimized /><figcaption><a href={`https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file)}`}>{p.author}</a> · <a href={p.licenseUrl}>{p.license}</a> · cropped to fit. Destination photo; accommodation may differ.</figcaption></figure>;
}
function Price({ program }: { program: JordanProgram }) {
  return <div className="pi-jordan-price"><strong>From USD {program.low.toLocaleString("en-US")}</strong><span>per person · indicative · land-only</span><span>Low season ${program.low} / High season ${program.high.toLocaleString("en-US")}</span><span>20–24 travelers · shared rooms</span></div>;
}
function Brochure({ program }: { program: JordanProgram }) {
  return <a href={jordanBrochure(program)} className="pi-btn pi-btn--secondary" download={`Planet_Infinity_Jordan_${program.name}.pdf`}>Download PDF<span className="pi-visually-hidden"> — Jordan {program.name}</span></a>;
}
export function JordanProgramCard({ program }: { program: JordanProgram }) {
  return <article className="pi-program-card pi-jordan-card"><JordanPhoto photo={program.photo}/><p className="pi-travel-status">2027 collection · Enquiries open</p><h3>Jordan {program.name}</h3><p>{program.description}</p><p><strong>5 days / 4 nights</strong><br/>{program.category}</p><Price program={program}/><div className="pi-jordan-actions"><Link href={`/destinations/jordan/${program.slug}`}>View Program<span className="pi-visually-hidden"> — Jordan {program.name}</span> ↗</Link><Brochure program={program}/><Link className="pi-btn pi-btn--primary" href={`/travel-enquiry?program=${program.slug}`}>Request booking<span className="pi-visually-hidden"> — Jordan {program.name}</span></Link></div></article>;
}
function PricingNote() {
  return <div className="pi-travel-note"><strong>Plan your journey. Confirm with a reviewed proposal.</strong><p>{JORDAN_PRICE_BASIS}</p><p>No confirmed departure dates. Booking buttons submit enquiries; a request does not reserve a room or confirm a trip. Private trips and other group sizes are quoted separately.</p></div>;
}
function SeasonDetails() {
  return <details className="pi-jordan-seasons"><summary>2027 seasons &amp; price conditions</summary><p>Low season: January 6–February 28, June 1–August 31, November 20–December 20. High season: March 1–May 31 and September 1–November 19.</p><p>These are seasonal rate periods, not departure dates. Christmas, New Year and other holiday dates require a separate quote; supplements may apply. Single occupancy is quoted separately. All rates require supplier reconfirmation.</p></details>;
}
export function JordanCollection() {
  return <section id="programs" className="pi-travel-section pi-jordan-collection"><Container><div className="pi-travel-heading"><div><p className="pi-eyebrow">Global Programs / Planet Infinity Jordan</p><h2>One iconic route. Three ways to stay.</h2><p>5 days / 4 nights · {JORDAN_ROUTE}</p></div><Link href="/travel-enquiry?program=signature">Customize your trip ↗</Link></div><div className="pi-program-grid">{JORDAN_PROGRAMS.map(program => <JordanProgramCard key={program.slug} program={program}/>)}</div><PricingNote/><SeasonDetails/></Container></section>;
}
export function JordanProgramPage({ program }: { program: JordanProgram }) {
  return <div className="pi-country-jordan"><section className="pi-travel-hero"><Container><Breadcrumbs trail={[{label:"Global Programs",href:"/trips#global-programs"},{label:"Jordan",href:"/destinations/jordan"},{label:program.name}]}/><div className="pi-travel-hero__grid"><div><p className="pi-eyebrow">Planet Infinity Jordan / 2027 collection</p><h1>Jordan {program.name}</h1><p className="pi-travel-hero__lede">{program.description}</p><p><strong>5 days / 4 nights</strong> · {program.category}</p><Price program={program}/><div className="pi-travel-actions"><Link className="pi-btn pi-btn--primary" href={`/travel-enquiry?program=${program.slug}`}>Request booking</Link><Brochure program={program}/></div><DestinationContact destination="Jordan" program={program.name}/></div><JordanPhoto photo={program.photo} eager/></div><PricingNote/></Container></section><section className="pi-travel-section"><Container><p className="pi-eyebrow">Your route</p><h2 className="pi-jordan-heading">From the lost city to the red desert.</h2><p>{JORDAN_ROUTE}</p><div className="pi-travel-detail"><ol className="pi-jordan-days">{JORDAN_DAYS.map((day,index)=><li key={day.title}><p className="pi-eyebrow">Day {index+1} · {day.stay}</p><h3>{day.title}</h3><p>{day.body}</p><p><strong>Meals:</strong> {day.meals}</p></li>)}</ol><aside className="pi-travel-facts pi-jordan-stays"><h2>Your stays</h2><p>One night in each place. Proposed hotels or equivalent, subject to availability; reservations are not confirmed.</p><dl>{program.hotels.map((hotel,index)=><div key={hotel}><dt>{["Amman", "Petra", "Wadi Rum", "Aqaba"][index]}</dt><dd>{hotel}</dd></div>)}</dl><SeasonDetails/></aside></div><div className="pi-jordan-inclusions"><div><h2>Included</h2><ul>{JORDAN_INCLUDED.map(item=><li key={item}>{item}</li>)}</ul></div><div><h2>Not included</h2><ul>{JORDAN_EXCLUDED.map(item=><li key={item}>{item}</li>)}</ul><p>Visa waiver arrangements depend on nationality, eligibility and applicable conditions. Entry is not guaranteed; requirements are reconfirmed before booking.</p><p>Wadi Rum jeep tours use local Bedouin vehicles, which are generally older and without air conditioning.</p></div></div><div className="pi-travel-note"><strong>Choose your Jordan experience</strong><p>All three programs follow the same route; hotel categories change. Optional experiences require a separate quote.</p><div className="pi-travel-actions"><Link href="/destinations/jordan#programs">Compare all three programs</Link><Link className="pi-btn pi-btn--primary" href={`/travel-enquiry?program=${program.slug}`}>Request booking</Link></div></div></Container></section></div>;
}
