/**
 * Planet Infinity — typefaces (PI-WB-002, Plate 04)
 *
 * Three families, no fourth family ever:
 *   Clash Display        headlines, 600/700, never below 20px, never Arabic
 *   Plus Jakarta Sans    body, UI, buttons, labels, forms, data
 *   IBM Plex Sans Arabic all Arabic, display through caption
 *
 * Clash Display is loaded from the font embedded in Adam's supplied website
 * brand-guidelines file. Keeping it local avoids a third-party font request
 * and makes the production rendering deterministic.
 */
import localFont from "next/font/local";

export const clash = localFont({
  src: "./typefaces/ClashDisplay-Bold.woff2",
  variable: "--font-clash",
  weight: "700",
  style: "normal",
  display: "swap",
});

export const jakarta = localFont({
  src: [
    { path: "./typefaces/PlusJakartaSans-400.ttf", weight: "400", style: "normal" },
    { path: "./typefaces/PlusJakartaSans-600.ttf", weight: "600", style: "normal" },
    { path: "./typefaces/PlusJakartaSans-700.ttf", weight: "700", style: "normal" },
    { path: "./typefaces/PlusJakartaSans-800.ttf", weight: "800", style: "normal" },
  ],
  variable: "--font-jakarta",
  display: "swap",
});

/**
 * Loaded now so the Arabic build is a content change later, not a font change.
 * No Arabic UI ships yet — English-first.
 */
export const plexArabic = localFont({
  src: [
    { path: "./typefaces/IBMPlexSansArabic-400.ttf", weight: "400", style: "normal" },
    { path: "./typefaces/IBMPlexSansArabic-600.ttf", weight: "600", style: "normal" },
    { path: "./typefaces/IBMPlexSansArabic-700.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const fontVariables = `${clash.variable} ${jakarta.variable} ${plexArabic.variable}`;
