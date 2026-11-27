import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import type { Destination } from "@/content/travel-catalog";
import "@/app/country-brand.css";

export function CountryBrand({ destination, onHome }: { destination: Destination; onHome?: () => void }) {
  return (
    <Link
      className={`pi-country-lockup pi-country-${destination.slug}`}
      href="/"
      aria-label={`Planet Infinity ${destination.name} — home`}
      onClick={onHome}
    >
      <span className="pi-country-lockup__mark" aria-hidden="true"><BrandLogo height={34} /></span>
      <span className="pi-country-lockup__words">
        <span className="pi-country-lockup__master">Planet Infinity</span>
        <span className="pi-country-lockup__name">{destination.name}</span>
      </span>
    </Link>
  );
}
