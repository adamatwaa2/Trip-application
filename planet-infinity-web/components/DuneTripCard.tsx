import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import styles from "./UpcomingWorlds.module.css";

/** Keeps the original DUNE preview-card art and dimensions, with the trip information attached. */
export function DuneTripCard() {
  return <article className={`${styles.card} ${styles.tripCard}`} style={{ "--world-accent": "#dc5e15", "--world-surface": "#30271c", "--world-ink": "#fff5e4" } as CSSProperties}>
    <div className={styles.art}>
      <Image className={styles.worldCover} src="/media/dune/destinations/white-desert-night.webp" alt="White Desert at night" fill sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw" />
      <svg viewBox="0 0 600 420" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="460" cy="100" r="45"/><path d="M-50 420Q130 60 370 260T700 150M-50 460Q170 110 400 310T700 220M-50 500Q170 160 400 360T700 270"/></svg>
      <span className={styles.artWord}>DUNE</span>
    </div>
    <div className={styles.cardBody}>
      <p className={styles.cardWindow}>6 days / 5 nights · White Desert & Siwa</p>
      <h3>DUNE</h3>
      <p>White chalk, black hills and an oasis chapter. Two themed nights, with the proposed movie night in the program.</p>
      <span className={styles.channels}>White Desert 2D/1N · Siwa 4D/3N · transit night</span>
      <p className={styles.cardWindow}>Working estimate from 13,400 EGP / person; room and inclusions are confirmed in the offer.</p>
      <div className={styles.cardActions}><Link href="/trips/dune-siwa">Program & booking <span aria-hidden="true">→</span></Link><a href="/documents/travel/egypt/siwa/Planet_Infinity_Siwa_4D3N_AR.pdf">Siwa PDF · عربي</a><a href="/documents/travel/egypt/siwa/Planet_Infinity_Siwa_4D3N_EN.pdf">Siwa PDF · English</a></div>
    </div>
  </article>;
}
