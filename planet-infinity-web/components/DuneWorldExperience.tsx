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
  const displayedInclusions = admin?.inclusions?.length ? admin.inclusions : journey.included;
  const displayedExclusions = admin?.exclusions?.length ? admin.exclusions : journey.excluded;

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
        <div className={styles.heroFoot}><span>6 days / 5 nights · Proposed route</span><span>Group dates subject to confirmation</span></div>
      </div>
    </section>

    <nav className={styles.chapterNav} aria-label="DUNE chapters"><div className={styles.wrap}><a href="#dune-world">01 / The world</a><a href="#dune-journey">02 / The journey</a><a href="#dune-program">03 / The program</a><a href="#dune-booking">04 / Booking</a></div></nav>

    <section className={styles.sand} id="dune-world"><div className={`${styles.wrap} ${styles.editorial}`}>
      <div><p className={styles.eyebrow}>01 / The world</p><h2>Not somewhere<br/>you pass through.<br/><em>Somewhere you feel.</em></h2></div>
      <div className={styles.prose}>
        <p>A quieter horizon. Copper light on the sand. A little distance from the life you left behind.</p>
        <p>{admin?.shortDescription || journey.summary}</p>
        <p className={styles.caption}>DUNE is a proposed 6-day / 5-night Western Desert journey: one White Desert camping night, one transit night and three nights in Siwa.</p>
      </div>
    </div>
    <div className={`${styles.wrap} ${styles.moods}`}>
      {[['01','The landscape','White chalk. Dark hills. An oasis beyond the dunes.'],['02','The rhythm','One camping night, one transit night and three Siwa nights. A 6-day / 5-night route.'],['03','The nights','Two differently themed nights: The Sand Signal in the desert and Oasis Frequency in Siwa.']].map(([n,title,copy])=><div key={n}><span>{n}</span><h3>{title}</h3><p>{copy}</p></div>)}
    </div></section>

    <DuneDestinations/>

    <section className={styles.soundscape}><div className={`${styles.wrap} ${styles.soundscapeGrid}`}>
      <figure><img src="/media/dune/destinations/siwa-oasis.webp" width={1280} height={853} alt="Real destination photograph of Siwa Oasis" loading="lazy"/><figcaption>Siwa Oasis / a real destination photograph</figcaption></figure>
      <div><p className={styles.eyebrow}>Signature nights / Proposed experiences</p><h2>The<br/>awakening.</h2>
        <p>DUNE Night I — The Sand Signal is planned for an approved desert setting. DUNE Night II — Oasis Frequency brings a different mood to Siwa.</p>
        <p>A DUNE movie night is proposed, subject to venue, screening rights and practical arrangements. Optional activities and themed nights are confirmed only in the final written offer.</p>
        <p className={styles.caption}>Proposed experiences—not guaranteed inclusions. Campsites, event locations, permissions and the final route need confirmation.</p>
        <div className={styles.signal} aria-hidden="true">{Array.from({length:12},(_,i)=><i key={i}/>)}</div>
      </div>
    </div></section>

    <section className={styles.sand} aria-labelledby="dune-program"><div className={`${styles.wrap} ${styles.program}`}>
      <p className={styles.eyebrow}>The story arc / Proposed itinerary</p><h2 id="dune-program">Six days.<br/>One desert story.</h2>
      <p className={styles.programNote}>A working outline: 1 White Desert camping night, 1 transit night and 3 nights in Siwa. Roads, stops, campsites, accommodation, permissions and timings are confirmed with the final operator offer. No direct Bahariya–Siwa crossing is promised.</p>
      <ol className={styles.programGrid}>{journey.days.map((day,index)=><li key={day.title}><span>0{index+1} / Proposed</span><h3>{day.title}</h3><p>{day.body}</p></li>)}</ol>
    </div></section>

    {admin && (admin.description || admin.packageLabel || admin.accommodation || admin.transportation || admin.importantInformation?.length) ? <section className={styles.soundscape}><div className={`${styles.wrap} ${styles.adminDetails}`}>
      <p className={styles.eyebrow}>Field notes / Trip details from Admin</p>
      {admin.description ? <p className={styles.prose}>{admin.description}</p> : null}
      <div className={styles.adminGrid}>{[admin.packageLabel,admin.accommodation,admin.transportation,...(admin.importantInformation??[])].filter((item): item is string=>Boolean(item)).map((item,index)=><p key={`${index}-${item}`}>{item}</p>)}</div>
      <div className={styles.adminLists}><div><h3>Included in the proposal</h3><ul>{displayedInclusions.map(item=><li key={item}>{item}</li>)}</ul></div><div><h3>Optional / outside the package</h3><ul>{displayedExclusions.map(item=><li key={item}>{item}</li>)}</ul></div></div>
    </div></section> : null}

    <section className={styles.sand} id="dune-journey"><div className={`${styles.wrap} ${styles.journey}`}>
      <div><p className={styles.eyebrow}>02 / The journey</p><h2>The desert is real.<br/>The story is<br/><em>still unfolding.</em></h2><p className={styles.prose}>Choose a Seliyaa or Taghaghien stay. These are previous working estimates; current rooms, transport and inclusions are confirmed in your written offer.</p></div>
      <div className={styles.manifest}><p className={styles.eyebrow}>Field notes / Working estimates</p>
        <dl>
          <div><dt>Duration</dt><dd>6 days / 5 nights</dd></div>
          <div><dt>Proposed nights</dt><dd>1 camping · 1 transit · 3 Siwa</dd></div>
          {journey.tiers.map(tier=><div key={tier.id}><dt>{tier.label}</dt><dd>From {tier.startingEgp.toLocaleString("en-US")} EGP / person</dd></div>)}
        </dl>
        <Link className={styles.primary} href="#dune-booking">Choose your dates &amp; room <span aria-hidden="true">→</span></Link>
        <p className={styles.caption}>Estimates are not confirmed offers or amounts available to pay. Final prices depend on the selected room, occupancy, transport and supplier confirmation.</p>
      </div>
    </div></section>

    <section className={styles.documentSection} aria-labelledby="dune-pdfs"><div className={styles.wrap}>
      <p className={styles.eyebrow}>The complete journey / PDF</p><h2 id="dune-pdfs">Take the program with you.</h2>
      <p className={styles.programNote}>These two brochures cover the full DUNE 6-day / 5-night route, accommodation estimates and proposed daily program.</p>
      <div className={styles.documentGrid}>
        <CatalogDocumentCard url="/documents/travel/egypt/dune/Planet_Infinity_DUNE_6D5N_AR.pdf" label="برنامج DUNE — الصحراء البيضاء وسيوة · عربي" kind="trip"/>
        <CatalogDocumentCard url="/documents/travel/egypt/dune/Planet_Infinity_DUNE_6D5N_EN.pdf" label="DUNE — White Desert & Siwa · English" kind="trip"/>
        {inventory.media?.documentUrl ? <CatalogDocumentCard url={inventory.media.documentUrl} label={inventory.media.documentLabel || "Admin trip information PDF"} kind="trip"/> : null}
      </div>
    </div></section>

    <section className={styles.requestSection} id="dune-booking"><div className={styles.wrap}>
      <p className={styles.eyebrow}>04 / Your journey</p><h2>Come as you are.</h2>
      <p className={styles.bookingIntro}>Choose your preferred date, group or private request, room and travelers. A request does not reserve a place. The confirmed offer shows the final total and amount due before any payment.</p>
      <DesertBookingFlow journey={journey} offers={inventory.offers} serviceAvailable={!inventory.unavailable}/>
    </div></section>

    <footer className={styles.endNote}><div className={styles.wrap}><span>DUNE / A Planet Infinity chapter</span><p>Independent, fan-inspired experience. Not affiliated with the film studio or its creators. Photos show real Egyptian destinations and do not confirm itinerary access or hotel allocation. <Link href="/policies/booking">Booking terms</Link> · <Link href="/policies/cancellation">Cancellation</Link> · <Link href="/policies/payment">Payment</Link>.</p></div></footer>
  </main></CatalogThemeFrame>;
}
