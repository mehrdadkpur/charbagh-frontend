const DEFAULT_TIME_ZONE = "Asia/Tehran";

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateOnly(value: string): Date | null {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

function formatPersianDate(date: Date, timeZone: string, includeTime: boolean): string {
  const dateText = new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian", numberingSystem: "arabext", year: "numeric", month: "2-digit", day: "2-digit", timeZone,
  }).format(date);
  if (!includeTime) return dateText;
  const timeText = new Intl.DateTimeFormat("fa-IR", {
    numberingSystem: "arabext", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone,
  }).format(date);
  return `${dateText} - ${timeText}`;
}

/** Formats a date-only API value without timezone day shifts. */
export function ShamsiDateOnly(value?: string | null): string {
  if (!value) return "—";

  const normalized = value.trim();
  if (normalized.length > 10) {
    const instant = new Date(normalized);
    if (Number.isNaN(instant.getTime())) return "—";
    return new Intl.DateTimeFormat("fa-IR", {
      calendar: "persian",
      numberingSystem: "arabext",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      timeZone: DEFAULT_TIME_ZONE,
    }).format(instant);
  }

  const date = parseDateOnly(normalized);
  return date ? formatPersianDate(date, "UTC", false) : "—";
}

/** Formats an API timestamp in the requested timezone (Tehran by default). */
export function ShamsiDateTime(value?: string | null, timeZone = DEFAULT_TIME_ZONE): string {
  if (!value) return "—";
  const dateOnly = parseDateOnly(value);
  if (dateOnly) return formatPersianDate(dateOnly, "UTC", false);
  const instant = new Date(value);
  return Number.isNaN(instant.getTime()) ? "—" : formatPersianDate(instant, timeZone, true);
}


/** Formats a Gregorian YYYY-MM period as a Persian month and year. */
export function ShamsiMonth(value?: string | null): string {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return "—";
  const date = parseDateOnly(`${value}-01`);
  if (!date) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    calendar: "persian", numberingSystem: "arabext", year: "numeric", month: "long", timeZone: "UTC",
  }).format(date);
}

/** Backward-compatible timestamp formatter. */
export const ShamsiDate = ShamsiDateTime;
