// Calendar days are plain "yyyy-MM-dd" text. They are never turned into text
// with toISOString() from a local Date: for a visitor in Nepal (UTC+5:45) that
// gives the day before. All the arithmetic here runs on UTC midnights, so the
// visitor's own time zone can never move a day.

const DAY_MS = 24 * 60 * 60 * 1000;
/** Nepal is UTC+5:45 all year (no daylight saving). */
const NEPAL_OFFSET_MS = (5 * 60 + 45) * 60 * 1000;

const pad = (n: number) => String(n).padStart(2, "0");

/** A calendar day from its year, month (1-12) and day. */
export function dayISO(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** UTC midnight of a calendar day, only for arithmetic and formatting. */
function toUTC(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function fromUTC(date: Date) {
  return dayISO(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

/** True for a real calendar day written as yyyy-MM-dd. */
export function isDayISO(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && fromUTC(toUTC(value)) === value;
}

/** Today's date in Nepal, wherever the visitor is. */
export function todayInNepal(now: Date = new Date()) {
  return fromUTC(new Date(now.getTime() + NEPAL_OFFSET_MS));
}

export function addDaysISO(iso: string, days: number) {
  return fromUTC(new Date(toUTC(iso).getTime() + days * DAY_MS));
}

/** Same day some months later, or the last day of that month if it is shorter. */
export function addMonthsISO(iso: string, months: number) {
  const [y, m, d] = iso.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0));
  return dayISO(lastDay.getUTCFullYear(), lastDay.getUTCMonth() + 1, Math.min(d, lastDay.getUTCDate()));
}

export function nightsBetween(checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut) return 0;
  const diff = Math.round((toUTC(checkOut).getTime() - toUTC(checkIn).getTime()) / DAY_MS);
  return diff > 0 ? diff : 0;
}

/** "10 Jan 2027" */
export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(toUTC(iso));
}

/** "Sunday 10 January 2027", for screen readers. */
export function formatDateLong(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(toUTC(iso));
}

/** The month a day is in, as "yyyy-MM". */
export const monthOf = (iso: string) => iso.slice(0, 7);

export const addMonths = (month: string, count: number) => monthOf(addMonthsISO(`${month}-01`, count));

/** "January 2027" */
export function formatMonth(month: string) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(toUTC(`${month}-01`));
}

/** The weeks of a month, Sunday first, with null for the empty cells. */
export function monthWeeks(month: string): (string | null)[][] {
  const first = `${month}-01`;
  const cells: (string | null)[] = Array(toUTC(first).getUTCDay()).fill(null);
  for (let day = first; monthOf(day) === month; day = addDaysISO(day, 1)) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}
