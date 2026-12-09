import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogDocumentCard } from "@/components/CatalogDocumentCard";
import { Container } from "@/components/Container";
import { DesertBookingFlow } from "@/components/DesertBookingFlow";
import { Section } from "@/components/Section";
import { WHITE_DESERT_JOURNEY } from "@/content/desert-journeys";
import { getDesertInventory } from "@/lib/desert-inventory";

export const dynamic = "force-dynamic";

export default async function WhiteDesertBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ program?: string; inquiry?: string }>;
}) {
  const [inventory, search] = await Promise.all([
    getDesertInventory("white-desert"),
    searchParams,
  ]);

  return (
    <Section tone="white" className="pi-catalog-booking">
      <Container>
        <Breadcrumbs trail={[
          { label: "Home", href: "/" },
          { label: "Travel", href: "/trips" },
          { label: "White & Black Desert", href: "/trips/white-desert" },
          { label: "Choose a departure" },
        ]} />
        <p className="pi-eyebrow">Bahariya · White & Black Desert</p>
        <h1 className="pi-flow__heading">Choose your program and date</h1>
        <p>Pick either duration, then choose one of that program’s published group departures. Rooms, places and transport are confirmed before payment.</p>
        <DesertBookingFlow
          journey={WHITE_DESERT_JOURNEY}
          offers={inventory.offers}
          departureChoices={inventory.departureChoices}
          serviceAvailable={!inventory.unavailable}
          inquiryOnly={search.inquiry === "1"}
          initialProgram={search.program}
        />
        <section className="pi-trip-block" aria-label="White Desert program downloads">
          <h2>Download the program</h2>
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/Planet_Infinity_White_Desert_2_Days_1_Night_EN.pdf" label="2 days / 1 night · English PDF" kind="trip" />
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/White_Desert_3_Days_2_Nights_EN.pdf" label="3 days / 2 nights · English PDF" kind="trip" />
        </section>
      </Container>
    </Section>
  );
}
