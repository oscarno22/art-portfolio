/**
 * Date helpers for "My Art in a Box" stops.
 *
 * Stop dates are plain YYYY-MM-DD strings with no time zone. "Today" is
 * always today in Matthews, NC — not on the server, which runs in UTC.
 */

export type Stop = {
  _id: string;
  date: string;
  place: string;
  time?: string;
  maybe?: boolean;
  address?: string;
  note?: string;
};

const TZ = "America/New_York";

/** Today's date in Matthews as YYYY-MM-DD. */
export function todayInMatthews(now: Date = new Date()): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * "TODAY", "TOMORROW", or e.g. "SAT DEC 20". Formatted in UTC at noon so the
 * calendar date never shifts.
 */
export function stopDayLabel(date: string, today: string): string {
  if (date === today) return "TODAY";
  if (date === addDays(today, 1)) return "TOMORROW";
  const d = new Date(`${date}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  })
    .format(d)
    .replace(",", "")
    .toUpperCase();
}

export function isSoon(date: string, today: string): boolean {
  return date === today || date === addDays(today, 1);
}

export function mapUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
