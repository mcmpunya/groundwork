// Date formatting helpers. Absolute formats are safe for SSR (they never
// depend on the viewer's clock); relative formats use Date.now() and must
// only be called from effects on the client.

const UTC_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function utcParts(date: Date): { month: string; day: number; year: number } {
  return {
    month: UTC_MONTHS[date.getUTCMonth()],
    day: date.getUTCDate(),
    year: date.getUTCFullYear(),
  };
}

/** "Dec 24, 2026" from a "YYYY-MM-DD" string (UTC-stable). */
export function formatPublishedDate(publishedAt: string): string {
  const [y, m, d] = publishedAt.split("-").map(Number);
  const date = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  const p = utcParts(date);
  return `${p.month} ${p.day}, ${p.year}`;
}

/** "Dec 24, 2026" from a Date or ISO string (UTC-stable). */
export function formatAbsoluteDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const p = utcParts(date);
  return `${p.month} ${p.day}, ${p.year}`;
}

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** "3 days ago" style relative time. Client-side only (uses Date.now()). */
export function timeAgo(value: string | Date, now: number = Date.now()): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const ms = now - date.getTime();
  if (ms < MINUTE) return "just now";
  if (ms < HOUR) {
    const n = Math.floor(ms / MINUTE);
    return `${n} minute${n === 1 ? "" : "s"} ago`;
  }
  if (ms < DAY) {
    const n = Math.floor(ms / HOUR);
    return `${n} hour${n === 1 ? "" : "s"} ago`;
  }
  if (ms < 7 * DAY) {
    const n = Math.floor(ms / DAY);
    return `${n} day${n === 1 ? "" : "s"} ago`;
  }
  if (ms < 30 * DAY) {
    const n = Math.floor(ms / (7 * DAY));
    return `${n} week${n === 1 ? "" : "s"} ago`;
  }
  return formatAbsoluteDate(date);
}
