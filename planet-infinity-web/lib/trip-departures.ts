import type { TripChoice } from "@/content/trips/types";

/** Blank draft rows in the Admin date editor should not block saving other trip changes. */
export function bookNowDepartureChoices(choices: TripChoice[]): TripChoice[] {
  return choices.filter((choice) => Boolean(
    choice.scheduledAt
    || choice.returnAt
    || choice.label.trim()
    || choice.detail?.trim()
    || choice.priceEgp !== undefined
    || choice.priceDeltaEgp !== undefined
    || choice.soldOut,
  ));
}

/** Reject partially entered or reversed dates while allowing unused blank drafts. */
export function bookNowDepartureError(choices: TripChoice[]): string | null {
  return choices.some((choice) => {
    if (!choice.scheduledAt || !Number.isFinite(Date.parse(choice.scheduledAt))) return true;
    return Boolean(choice.returnAt && (!Number.isFinite(Date.parse(choice.returnAt)) || Date.parse(choice.returnAt) <= Date.parse(choice.scheduledAt)));
  }) ? "Complete each departure date and make sure every return is after its departure." : null;
}
