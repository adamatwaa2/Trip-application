export type WeeklyDepartureDay = "none" | "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday";

const DAY_INDEX: Record<Exclude<WeeklyDepartureDay, "none">, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
};

export function cairoToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const value = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

export function cairoDateFromTimestamp(value: string): string | null {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return null;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date(timestamp));
  const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return fields.year && fields.month && fields.day ? `${fields.year}-${fields.month}-${fields.day}` : null;
}

export function isValidConfiguredDepartureChoice(
  value: string,
  choiceId: string,
  choices: readonly { id: string; scheduledAt?: string; soldOut?: boolean }[],
  now = Date.now(),
) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !choiceId) return false;
  const choice = choices.find(item => item.id === choiceId && item.soldOut !== true);
  const timestamp = choice?.scheduledAt ? Date.parse(choice.scheduledAt) : Number.NaN;
  return Number.isFinite(timestamp) && timestamp > now && cairoDateFromTimestamp(choice!.scheduledAt!) === value;
}

export function nextWeeklyDepartureDates(day: WeeklyDepartureDay, count = 8, now = new Date(), notBefore?: string | null): string[] {
  if (day === "none" || !Number.isInteger(count) || count < 1 || count > 52) return [];
  const today = cairoToday(now);
  const validNotBefore = typeof notBefore === "string" && /^\d{4}-\d{2}-\d{2}$/.test(notBefore)
    && Number.isFinite(Date.parse(`${notBefore}T00:00:00.000Z`))
    && new Date(`${notBefore}T00:00:00.000Z`).toISOString().slice(0, 10) === notBefore;
  const firstDate = validNotBefore && notBefore > today ? notBefore : today;
  const cursor = new Date(`${firstDate}T00:00:00.000Z`);
  const offset = ((DAY_INDEX[day] - cursor.getUTCDay() + 7) % 7) || (firstDate === today ? 7 : 0);
  cursor.setUTCDate(cursor.getUTCDate() + offset);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(cursor);
    date.setUTCDate(date.getUTCDate() + index * 7);
    return date.toISOString().slice(0, 10);
  });
}

export function isValidWeeklyDepartureDate(value: string, day: WeeklyDepartureDay, now = new Date(), notBefore?: string | null) {
  if (day === "none" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value <= cairoToday(now)) return false;
  if (notBefore && /^\d{4}-\d{2}-\d{2}$/.test(notBefore) && value < notBefore) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value && parsed.getUTCDay() === DAY_INDEX[day];
}

export function weeklyDepartureLabel(day: WeeklyDepartureDay) {
  if (day === "none") return "No weekly date";
  return `Every ${day[0].toUpperCase()}${day.slice(1)}`;
}
