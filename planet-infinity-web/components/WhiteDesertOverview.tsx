import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Container";
import { Eyebrow } from "@/components/Eyebrow";
import { MediaBlock } from "@/components/MediaBlock";
import { Section } from "@/components/Section";
import { CatalogThemeFrame } from "@/components/CatalogThemeFrame";
import type { Trip } from "@/content/trips";

export function WhiteDesertOverview({ trips }: { trips: Trip[] }) {
  const twoDay = trips.find(trip => trip.slug === "white-desert-2-days");
  const threeDay = trips.find(trip => trip.slug === "white-desert-3-days");
  const hero = threeDay ?? twoDay;
  if (!hero) return null;

  return (
    <CatalogThemeFrame theme={hero.media.visualTheme} kind="trip">
      <section className="pi-trip-cinema">
        <MediaBlock src={hero.media.hero} alt={hero.media.heroAlt ?? "White and Black Desert, Egypt"} ratio="21-9" radius="none" className="pi-trip-cinema__media" eager>
          <Container className="pi-trip-cinema__content">
            <Breadcrumbs trail={[{ label: "Home", href: "/" }, { label: "Travel", href: "/trips" }, { label: "White & Black Desert" }]} />
            <Eyebrow>Bahariya · Western Desert, Egypt</Eyebrow>
            <h1>White &amp; Black Desert</h1>
            <p>Chalk-white formations, volcanic hills and a night beneath the desert sky.</p>
          </Container>
        </MediaBlock>
      </section>
      <Section tone="white" className="pi-trip-story">
        <Container>
          <div className="pi-trip-layout">
            <div className="pi-trip-main">
              <section className="pi-trip-block pi-trip-block--intro">
                <Eyebrow>One desert, two ways to explore</Eyebrow>
                <h2>Choose the journey that fits you</h2>
                <p>Explore the Black Desert, Bahariya and the White Desert with local guides, 4x4 transfers and an overnight camp. Choose a one-night trip or stay for a second night to explore more of the Western Desert.</p>
              </section>
              <section className="pi-trip-block">
                <Eyebrow>Trip options</Eyebrow>
                <h2>Two simple choices</h2>
                <dl className="pi-trip-facts">
                  <div><dt>2 days / 1 night</dt><dd>EGP {twoDay?.priceEgp?.toLocaleString("en-EG") ?? "3,900"} per person</dd></div>
                  <div><dt>3 days / 2 nights</dt><dd>EGP {threeDay?.priceEgp?.toLocaleString("en-EG") ?? "6,500"} per person</dd></div>
                  <div><dt>Cairo transport</dt><dd>Round-trip transport included</dd></div>
                </dl>
              </section>
            </div>
            <aside className="pi-trip-aside">
              <div className="pi-booking">
                <p className="pi-eyebrow">Choose a departure</p>
                <h2>Find your desert dates</h2>
                <p>See both trip lengths, available dates and prices before continuing to the booking form.</p>
                <ButtonLink href="/trips/white-desert/book">Book Now</ButtonLink>
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </CatalogThemeFrame>
  );
}
