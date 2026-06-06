/** Local-time date helpers working on YYYY-MM-DD keys (no timezone surprises). */

export type ISODate = string; // "YYYY-MM-DD"

export function toKey(d: Date): ISODate {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromKey(key: ISODate): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayKey(): ISODate {
  return toKey(new Date());
}

export function addDays(key: ISODate, n: number): ISODate {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

export function diffDays(a: ISODate, b: ISODate): number {
  const ms = fromKey(a).getTime() - fromKey(b).getTime();
  return Math.round(ms / 86_400_000);
}

export function isFuture(key: ISODate): boolean {
  return key > todayKey();
}

export function isToday(key: ISODate): boolean {
  return key === todayKey();
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const WEEKDAYS_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function weekday(key: ISODate): number {
  return fromKey(key).getDay();
}

export function weekdayShort(key: ISODate): string {
  return WEEKDAYS[weekday(key)];
}

/** "Monday, June 6" */
export function formatLong(key: ISODate): string {
  const d = fromKey(key);
  return `${WEEKDAYS_LONG[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** "Jun 6" */
export function formatShort(key: ISODate): string {
  const d = fromKey(key);
  return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

/** Friendly relative label, falling back to the long form. */
export function relativeLabel(key: ISODate): string {
  const delta = diffDays(key, todayKey());
  if (delta === 0) return "Today";
  if (delta === -1) return "Yesterday";
  if (delta === 1) return "Tomorrow";
  return formatLong(key);
}

/** Inclusive list of date keys from `start` to `end`. */
export function rangeKeys(start: ISODate, end: ISODate): ISODate[] {
  const out: ISODate[] = [];
  let cur = start;
  while (cur <= end) {
    out.push(cur);
    cur = addDays(cur, 1);
  }
  return out;
}

export { WEEKDAYS, MONTHS };
