import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DestinationGrid } from "@/components/TravelCatalog";

export const metadata: Metadata = {
  title: "Destinations",
  description: "Explore Egypt, Jordan, Morocco, Georgia, Türkiye and Kenya with Planet Infinity.",
  alternates: { canonical: "/destinations" },
};

export default function DestinationsPage() {
  return (
    <>
      <section className="pi-travel-hero pi-destination-index-hero">
        <Container>
          <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel", href: "/trips" }, { label: "Destinations" }]} />
          <h1>Destinations</h1>
          <p className="pi-travel-hero__lede">Pick a country to explore private trips and upcoming programs.</p>
          <Link href="/travel-calendar#groups">Looking for group trip dates? <span aria-hidden="true">↗</span></Link>
        </Container>
      </section>
      <DestinationGrid />
    </>
  );
}
