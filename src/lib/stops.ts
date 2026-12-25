/**
 * Date helpers for "My Art in a Box": planned stops, and the "I'm out right
 * now" check-in.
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

/** The "I'm out right now" check-in, as stored. */
export type BoxNow = {
  out?: boolean;
  place?: string;
  /** UTC timestamp. */
  until?: string;
  address?: string;
  note?: string;
};

/** A check-in that is on, has a place, and hasn't run out. */
export type LiveBox = BoxNow & { place: string; until: string };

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

export function isBoxOut(
  box: BoxNow | null | undefined,
  now: Date = new Date()
): box is LiveBox {
  return Boolean(
    box?.out &&
    box.place?.trim() &&
    box.until &&
    new Date(box.until).getTime() > now.getTime()
  );
}

/** "4 PM", "4:30 PM", or "SAT 1 AM" when it runs past midnight in Matthews. */
export function untilLabel(until: string, now: Date = new Date()): string {
  const end = new Date(until);
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
  })
    .format(end)
    .replace(":00", "")
    // Intl puts a narrow no-break space before AM/PM, which some fonts lack.
    .replace(/\s/g, " ");
  if (todayInMatthews(end) === todayInMatthews(now)) return time;
  const day = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    weekday: "short",
  }).format(end);
  return `${day.toUpperCase()} ${time}`;
}

/** True when the address field holds a pasted map link, not an address. */
export function isMapLink(address: string): boolean {
  return /^https:\/\/\S+$/i.test(address.trim());
}

export function mapUrl(address: string): string {
  if (isMapLink(address)) return address.trim();
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
