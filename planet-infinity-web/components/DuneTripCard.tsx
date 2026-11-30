import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { DesertJourney } from "@/content/desert-journeys";
import styles from "./UpcomingWorlds.module.css";

/** The original DUNE Upcoming Trips artwork, with the current journey details. */
export function DuneTripCard({
  journey,
  hero,
  heroAlt,
  documentUrl,
  documentLabel,
}: {
  journey: DesertJourney;
  hero: string;
  heroAlt: string;
  documentUrl?: string;
  documentLabel?: string;
}) {
  const start = Math.min(...journey.tiers.map(tier => tier.startingEgp));

  return <article className={`${styles.card} ${styles.tripCard}`} style={{ "--world-accent": "#dc5e15", "--world-surface": "#30271c", "--world-ink": "#fff5e4" } as CSSProperties}>
    <Link className={styles.cardOverlay} href="/trips/dune-siwa" aria-label="Open the DUNE program and booking page" />
    <div className={styles.art}>
      <Image className={styles.worldCover} src={hero} alt={heroAlt} fill sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" quality={90} />
      <svg viewBox="0 0 600 420" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="460" cy="100" r="45"/><path d="M-50 420Q130 60 370 260T700 150M-50 460Q170 110 400 310T700 220M-50 500Q170 160 400 360T700 270"/></svg>
      <span className={styles.artWord}>DUNE</span>
    </div>
    <div className={styles.cardBody}>
      <p className={styles.cardWindow}>6 days / 5 nights · White Desert & Siwa</p>
      <h3>DUNE</h3>
      <p>White chalk, black hills and an oasis chapter. Two themed nights, with the proposed movie night in the program.</p>
      <span className={styles.channels}>White Desert 2D/1N · Siwa 4D/3N · transit night. Seliyaa Huts, Standard or Deluxe; Taghaghien Standard, Lake View or Suite.</span>
      <p className={styles.cardWindow}>Working estimate from {start.toLocaleString("en-US")} EGP / person. Final inclusions and price confirmed in your offer.</p>
      <div className={styles.cardActions}>
        <Link href="/trips/dune-siwa">Program & booking <span aria-hidden="true">→</span></Link>
        <a href="/documents/travel/egypt/dune/Planet_Infinity_DUNE_6D5N_AR.pdf">DUNE PDF · عربي</a>
        <a href="/documents/travel/egypt/dune/Planet_Infinity_DUNE_6D5N_EN.pdf">DUNE PDF · English</a>
        {documentUrl ? <a href={documentUrl}>{documentLabel || "Trip details PDF"}</a> : null}
      </div>
    </div>
  </article>;
}
