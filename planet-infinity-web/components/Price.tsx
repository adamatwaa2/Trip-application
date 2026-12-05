/**
 * Price — Clash, tabular, always with the currency and the unit
 * (PI-WB-002, Plate 06). Western Arabic digits, always.
 *
 * When no price is set, this renders the "price not set" marker rather than a
 * number. It never shows 0, "TBA", "from", or a guess.
 */
import { Placeholder } from "./Placeholder";
import type { PlaceholderId } from "@/content/placeholders";

type PriceProps = {
  egp?: number;
  usd?: number;
  currency?: "EGP" | "USD";
  /** e.g. "per person", "per seat", "per ticket". */
  unit?: string;
  size?: "default" | "large";
  /** Which unknown this price belongs to, when no value is set. */
  placeholderId?: PlaceholderId;
  /** Accurate public wording for bookable journeys that need an approved quote. */
  notSetLabel?: string;
};

export function Price({
  egp,
  usd,
  currency = "EGP",
  unit,
  size = "default",
  placeholderId = "pricePerSeat",
  notSetLabel = "Price not set",
}: PriceProps) {
  const amount = usd ?? egp;
  if (amount === undefined) {
    return (
      <span className={`pi-price pi-price--${size}`}>
        <Placeholder id={placeholderId} label={notSetLabel} />
      </span>
    );
  }

  return (
    <span className={`pi-price pi-price--${size}`}>
      <span className="pi-price__amount">{amount.toLocaleString("en-US")}</span>
      <span className="pi-price__currency">{usd === undefined ? currency : "USD"}</span>
      {unit ? <span className="pi-price__unit">{unit}</span> : null}
    </span>
  );
}
