import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DestinationGrid, LandOnlyNote } from "@/components/TravelCatalog";
export const metadata: Metadata = { title: "Destinations", description: "Explore Planet Infinity Egypt, Jordan, Morocco and Georgia. Private travel enquiries, separate from scheduled group departures.", alternates: { canonical: "/destinations" } };
export default function DestinationsPage() { return <><section className="pi-travel-hero"><Container><Breadcrumbs trail={[{label:"Home",href:"/"},{label:"Travel",href:"/trips"},{label:"Destinations"}]}/><p className="pi-eyebrow">Planet Infinity / Travel</p><h1>A world to explore.<br/>A journey that’s yours.</h1><p className="pi-travel-hero__lede">Choose a destination, tell us your dates and help shape your own trip. Egypt comes first. Jordan, Morocco and Georgia are taking shape.</p></Container></section><DestinationGrid/><section className="pi-travel-section"><Container><LandOnlyNote/></Container></section></>; }
