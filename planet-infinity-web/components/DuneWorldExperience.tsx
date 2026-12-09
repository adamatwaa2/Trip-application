import Link from "next/link";
import type { UpcomingWorld } from "@/content/upcoming-worlds";
import { findDesertJourney } from "@/content/desert-journeys";
import { CatalogThemeFrame } from "./CatalogThemeFrame";
import { DuneDestinations } from "./DuneDestinations";
import { DesertBookingFlow } from "./DesertBookingFlow";
import { CatalogDocumentCard } from "./CatalogDocumentCard";
import { getDesertInventory } from "@/lib/desert-inventory";
import styles from "./DuneWorldExperience.module.css";
import "@/app/desert-journeys.css";

function Wordmark() {
  return <svg viewBox="0 0 660 125" fill="none" aria-hidden="true"><path d="M15 12H45A50 50 0 0 1 45 112H15M185 12V65A47 47 0 0 0 279 65V12M365 112V12L459 112V12M565 12H650M565 62H635M565 112H650" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export async function DuneExperience({ world }: { world: UpcomingWorld }) {
  const journey = findDesertJourney("dune-siwa")!;
  const inventory = await getDesertInventory("dune-siwa");
  const storedHero = inventory.media?.hero;
  const hero = storedHero?.endsWith("white-desert-night.webp") ? journey.hero : storedHero ?? journey.hero;
  const admin = inventory.media?.admin;
  const duration = admin?.duration || journey.duration;
  const adminInfo = admin?.importantInformation ?? [];
  const adminValue = (label: string) => adminInfo.find(item => new RegExp(`^${label}\\s*:`, "i").test(item))?.replace(new RegExp(`^${label}\\s*:\\s*`, "i"), "");
  const essentials = [
    admin?.packageLabel,
    admin?.accommodation,
    admin?.transportation,
    ...adminInfo.filter(item => !/^(route|themed nights|movie night)\s*:/i.test(item)),
  ].filter((item): item is string => Boolean(item)).slice(0, 6);

  return <CatalogThemeFrame kind="trip" theme={world.theme}><main className={styles.page} data-experience="dune">
    <section className={styles.hero} aria-labelledby="dune-title">
      <img className={styles.heroImage} src={hero} alt="" aria-hidden="true" fetchPriority="high" width={1280} height={853}/>
      <div className={styles.heroShade}/>
      <div className={`${styles.wrap} ${styles.heroContent}`}>
        <nav className={styles.crumb} aria-label="Breadcrumb"><Link href="/trips">Travel</Link><span>/</span><span>DUNE · Western Desert</span></nav>
        <p className={styles.eyebrow}>Planet Infinity / The desert chapter</p>
        <h1 id="dune-title" aria-label="DUNE"><span className={styles.srOnly}>DUNE</span><Wordmark/></h1>
        <p className={styles.heroDestination}>White Desert · Black Desert · Siwa</p>
        <p className={styles.heroLine}>Leave the noise.<br/>Find another world.</p>
        <Link className={styles.primary} href="#dune-booking">Choose dates &amp; stay <span aria-hidden="true">↓</span></Link>
        <div className={styles.heroFoot}><span>{duration} · Proposed route</span><span>Group dates subject to confirmation</span></div>
      </div>
    </section>

    <nav className={styles.chapterNav} aria-label="DUNE chapters"><div className={styles.wrap}><a href="#dune-pdfs">Program PDFs</a><a href="#dune-booking">Book DUNE</a><a href="#dune-essentials">Trip details</a></div></nav>

    <section className={styles.documentSection} aria-labelledby="dune-pdfs"><div className={styles.wrap}>
      <p className={styles.eyebrow}>DUNE / 6 days · 5 nights</p><h2 id="dune-pdfs">Program PDFs</h2>
      <div className={styles.documentGrid}>
        <CatalogDocumentCard url="/documents/travel/egypt/dune/Planet_Infinity_DUNE_6D5N_AR.pdf" label="برنامج DUNE — الصحراء البيضاء وسيوة · عربي" kind="trip"/>
        <CatalogDocumentCard url="/documents/travel/egypt/dune/Planet_Infinity_DUNE_6D5N_EN.pdf" label="DUNE — White Desert & Siwa · English" kind="trip"/>
      </div>
    </div></section>

    <section className={styles.requestSection} id="dune-booking"><div className={styles.wrap}>
      <p className={styles.eyebrow}>DUNE booking</p><h2>Choose your date and stay.</h2>
      <DesertBookingFlow journey={journey} offers={inventory.offers} departureChoices={inventory.departureChoices} serviceAvailable={!inventory.unavailable}/>
    </div></section>

    <DuneDestinations/>

    <section className={styles.sand} id="dune-essentials"><div className={`${styles.wrap} ${styles.journey}`}>
      <div><p className={styles.eyebrow}>DUNE / Trip essentials</p><h2>One trip.<br/><em>Two landscapes.</em></h2></div>
      <div className={styles.manifest}><dl>
        <div><dt>Duration</dt><dd>{duration}</dd></div>
        <div><dt>Route</dt><dd>{adminValue("Route") || "White Desert 2D/1N · transit night · Siwa 3 nights"}</dd></div>
        <div><dt>Themed nights</dt><dd>{adminValue("Themed nights") || "Two different nights: one in the desert, one in Siwa"}</dd></div>
        <div><dt>Movie night</dt><dd>{adminValue("Movie night") || "Proposed, pending final arrangements"}</dd></div>
        {admin?.shortDescription ? <div><dt>Trip summary</dt><dd>{admin.shortDescription}</dd></div> : null}
        {essentials.map((item, index) => <div key={`${index}-${item}`}><dt>{index === 0 ? "From Admin" : "Trip detail"}</dt><dd>{item}</dd></div>)}
      </dl>
      {admin?.description || admin?.inclusions?.length || admin?.exclusions?.length ? <details className={styles.adminDetails}><summary>More trip details</summary>
        {admin.description ? <p>{admin.description}</p> : null}
        {admin.inclusions?.length ? <><h3>Included</h3><ul>{admin.inclusions.slice(0, 8).map(item => <li key={item}>{item}</li>)}</ul></> : null}
        {admin.exclusions?.length ? <><h3>Optional / not included</h3><ul>{admin.exclusions.slice(0, 8).map(item => <li key={item}>{item}</li>)}</ul></> : null}
      </details> : null}
      </div>
    </div></section>

    <footer className={styles.endNote}><div className={styles.wrap}><span>DUNE / A Planet Infinity chapter</span><p>Independent, fan-inspired experience. Not affiliated with the film studio or its creators. Photos show real Egyptian destinations and do not confirm itinerary access or hotel allocation. <Link href="/policies/booking">Booking terms</Link> · <Link href="/policies/cancellation">Cancellation</Link> · <Link href="/policies/payment">Payment</Link>.</p></div></footer>
  </main></CatalogThemeFrame>;
}
