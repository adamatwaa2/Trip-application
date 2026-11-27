import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TravelModes } from "@/components/TravelCatalog";
import { groupDepartures } from "@/lib/travel-calendar";
import { getTrips, getEvents } from "@/content/source";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Group Departures & Themed Calendar",description:"Announced Planet Infinity group departure dates and special experiences. Private packages are planned separately.",alternates:{canonical:"/travel-calendar"}};
const dateLabel=(value:string)=>new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeZone:"Africa/Cairo"}).format(new Date(value));
export default async function CalendarPage(){
  const [trips,events]=await Promise.all([getTrips(),getEvents()]);const now=Date.now();
  const groups=groupDepartures(trips, now);
  const themes=events.filter(e=>!e.isDemo&&e.startsAt&&Date.parse(e.startsAt)>=now&&!e.media.linkedTripSlug).sort((a,b)=>Date.parse(a.startsAt!)-Date.parse(b.startsAt!));
  return <><section className="pi-travel-hero"><Container><Breadcrumbs trail={[{label:"Travel",href:"/trips"},{label:"Calendar"}]}/><p className="pi-eyebrow">Travel together / Special dates</p><h1>Make a date<br/>with the unexpected.</h1><p className="pi-travel-hero__lede">Announced group departures and dated special experiences live here. Private packages stay in the destination catalog, ready for an enquiry on your own dates.</p><TravelModes/></Container></section>
  <section className="pi-travel-section" id="groups"><Container><div className="pi-travel-heading"><div><p className="pi-eyebrow">01 / Group departures</p><h2>A shared journey. A set date.</h2><p>Each departure confirms its own meeting point. Flights are only included when explicitly stated; assistance may be requested separately.</p></div></div>{groups.length?<div className="pi-program-grid">{groups.map(g=><Link className="pi-program-card" key={g.id} href={g.href}><p className="pi-travel-status">{dateLabel(g.date)}</p><h3>{g.title}</h3><p>{g.detail}</p><span>View departure details ↗</span></Link>)}</div>:<div className="pi-travel-empty"><h3>No upcoming group dates announced here yet.</h3><p>We’ll list departures when dates are confirmed. You can still explore <Link href="/destinations">private travel programs</Link>.</p></div>}<p><Link href="/trips#existing-trips">Browse existing trip experiences →</Link></p></Container></section>
  <section className="pi-travel-section" id="themes"><Container><div className="pi-travel-heading"><div><p className="pi-eyebrow">02 / Themed calendar</p><h2>Experiences with their own story.</h2><p>DUNE and Pirates of the Red Sea will appear here only when a dated experience is announced.</p></div></div>{themes.length?<div className="pi-program-grid">{themes.map(e=><Link className="pi-program-card" key={e.id} href={`/events/${e.slug}`}><p className="pi-travel-status">{dateLabel(e.startsAt!)}</p><h3>{e.title}</h3><p>{e.shortDescription}</p><span>View event details ↗</span></Link>)}</div>:<div className="pi-travel-empty"><h3>No upcoming themed dates announced here yet.</h3><p>Explore the <Link href="/themes">theme worlds</Link> or view the <Link href="/events">events and archive</Link>.</p></div>}</Container></section></>;
}
