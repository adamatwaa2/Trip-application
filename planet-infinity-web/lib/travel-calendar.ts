import type { Trip } from "@/content/trips";

/** Only structured published dates enter the calendar; never parse proposed text labels. */
export function groupDepartures(trips: Trip[], now = Date.now()) {
  return trips.filter(trip => !trip.isDemo).flatMap(trip => {
    const choices = (trip.optionGroups ?? []).filter(group => group.kind === "date")
      .flatMap(group => group.choices).filter(choice => choice.scheduledAt && Date.parse(choice.scheduledAt) >= now)
      .map(choice => ({ id: `${trip.id}-${choice.id}`, title: trip.title, detail: choice.label, date: choice.scheduledAt!, href: `/trips/${trip.slug}` }));
    for (const offer of trip.media?.desertOffers ?? []) {
      if (offer.confirmed === true && offer.policy && offer.capacity > 0 && Date.parse(offer.validUntil) > now && Date.parse(offer.departureAt) > now
        && !choices.some(choice => Date.parse(choice.date) === Date.parse(offer.departureAt))) {
        choices.push({ id: `${trip.id}-${offer.departureId}`, title: trip.title, detail: "Group departure — check current availability", date: offer.departureAt, href: `/trips/${trip.slug}` });
      }
    }
    if (trip.scheduledAt && Date.parse(trip.scheduledAt) >= now && !choices.some(choice => Date.parse(choice.date) === Date.parse(trip.scheduledAt!))) {
      choices.push({ id: `${trip.id}-departure`, title: trip.title, detail: trip.departurePoint ?? "Meeting point on the trip page", date: trip.scheduledAt, href: `/trips/${trip.slug}` });
    }
    return choices;
  }).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}
