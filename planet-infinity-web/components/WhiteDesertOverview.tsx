import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ButtonLink } from "@/components/Button";
import { Container } from "@/components/Container";
import { Eyebrow } from "@/components/Eyebrow";
import { MediaBlock } from "@/components/MediaBlock";
import { Section } from "@/components/Section";
import { CatalogThemeFrame } from "@/components/CatalogThemeFrame";
import { CatalogDocumentCard } from "@/components/CatalogDocumentCard";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import type { Trip } from "@/content/trips";
import { WHITE_DESERT_JOURNEY } from "@/content/desert-journeys";
import type { DesertDepartureChoice } from "@/lib/desert-inventory";

function dateList(choices: DesertDepartureChoice[], tripSlug: string) {
  const labels = choices
    .filter(choice => choice.tripSlug === tripSlug && choice.available && choice.soldOut !== true)
    .map(choice => new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", weekday: "short", day: "numeric", month: "short" }).format(new Date(choice.scheduledAt ?? "")));
  return labels.length ? labels.join(" · ") : "New dates will appear here when published.";
}

export function WhiteDesertOverview({ trips, departureChoices = [] }: { trips: Trip[]; departureChoices?: DesertDepartureChoice[] }) {
  const twoDay = trips.find(trip => trip.slug === "white-desert-2-days");
  const threeDay = trips.find(trip => trip.slug === "white-desert-3-days");
  const hero = threeDay ?? twoDay;
  if (!hero) return null;
  const gallery = (hero.media.gallery ?? []).filter((image, index, images) => images.findIndex(candidate => candidate.src === image.src) === index);
  const twoDayPrice = WHITE_DESERT_JOURNEY.variants?.find(variant => variant.slug === "white-desert-2-days");
  const threeDayPrice = WHITE_DESERT_JOURNEY.variants?.find(variant => variant.slug === "white-desert-3-days");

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
      <Section tone="white" className="pi-trip-document-rail">
        <Container>
          <h2 className="pi-flow__heading">White &amp; Black Desert programs</h2>
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/Planet_Infinity_White_Desert_2_Days_1_Night_EN.pdf" label="2 days / 1 night · English" kind="trip" />
          <CatalogDocumentCard url="/documents/travel/egypt/white-desert/White_Desert_3_Days_2_Nights_EN.pdf" label="3 days / 2 nights · English" kind="trip" />
        </Container>
      </Section>
      <Section tone="white" className="pi-trip-story">
        <Container>
          <div className="pi-trip-layout">
            <div className="pi-trip-main">
              <section className="pi-trip-block pi-trip-block--intro">
                <Eyebrow>One desert, two ways to explore</Eyebrow>
                <h2>Choose the journey that fits you</h2>
                <p>Explore the Black Desert, Bahariya and the White Desert with local guides, 4x4 transfers and an overnight camp. Choose a one-night trip or stay for a second night to explore more of the Western Desert.</p>
              </section>
              {gallery.length ? <section className="pi-trip-block pi-trip-block--gallery"><Eyebrow>White Desert photography</Eyebrow><h2>See the desert before you go</h2><GalleryLightbox images={gallery.map(image => ({ src: image.src, alt: image.alt || "White and Black Desert, Egypt" }))} /></section> : null}
              <section className="pi-trip-block">
                <Eyebrow>Trip options</Eyebrow>
                <h2>Choose your desert trip</h2>
                <dl className="pi-trip-facts">
                  <div><dt>2 days / 1 night</dt><dd>Early Bird EGP {twoDayPrice?.earlyBirdEgp?.toLocaleString("en-US") ?? twoDay?.priceEgp?.toLocaleString("en-US") ?? "3,900"} · Regular EGP {twoDayPrice?.startingEgp?.toLocaleString("en-US") ?? "4,600"} per person</dd></div>
                  <div><dt>3 days / 2 nights</dt><dd>Early Bird EGP {threeDayPrice?.earlyBirdEgp?.toLocaleString("en-US") ?? threeDay?.priceEgp?.toLocaleString("en-US") ?? "6,500"} · Regular EGP {threeDayPrice?.startingEgp?.toLocaleString("en-US") ?? "7,450"} per person</dd></div>
                  <div><dt>Cairo transport</dt><dd>EGP 900 per person only when it is not already included in the selected offer</dd></div>
                </dl>
                <p><strong>2 days / 1 night group dates:</strong> {dateList(departureChoices, "white-desert-2-days")}</p>
                <p><strong>3 days / 2 nights group dates:</strong> {dateList(departureChoices, "white-desert-3-days")}</p>
                <p>Availability, room and transport details are confirmed with your offer before payment. Cairo transport is never charged twice.</p>
              </section>
            </div>
            <aside className="pi-trip-aside">
              <div className="pi-booking">
                <p className="pi-eyebrow">Choose a departure</p>
                <h2>Find your desert dates</h2>
                <p>Choose either duration, then select one of its currently listed group dates in the same booking form.</p>
                <ButtonLink href="/trips/white-desert/book">Book Now</ButtonLink>
                <ButtonLink href="/travel-enquiry?program=white-black-desert" variant="secondary">Request a private trip</ButtonLink>
              </div>
            </aside>
          </div>
        </Container>
      </Section>
    </CatalogThemeFrame>
  );
}
