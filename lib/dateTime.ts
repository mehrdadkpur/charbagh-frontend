const DEFAULT_TIME_ZONE = "Asia/Tehran";

type DateParts = { year: number; month: number; day: number; hour: number; minute: number };

function getZonedParts(date: Date, timeZone = DEFAULT_TIME_ZONE): DateParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
  };
}

export function utcIsoToZonedDateTimeInput(
  value: string | null | undefined,
  timeZone = DEFAULT_TIME_ZONE
): { date: Date; time: string } | null {
  if (!value) return null;
  const instant = new Date(value);
  if (Number.isNaN(instant.getTime())) return null;
  const parts = getZonedParts(instant, timeZone);
  return {
    date: new Date(parts.year, parts.month - 1, parts.day),
    time: `${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`,
  };
}

/** Converts a wall-clock date/time in the requested IANA zone into a UTC ISO instant. */
export function zonedDateTimeToUtcIso(
  date: Date,
  time: string,
  timeZone = DEFAULT_TIME_ZONE
): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match || Number(match[1]) > 23 || Number(match[2]) > 59) return null;

  const target: DateParts = {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: Number(match[1]),
    minute: Number(match[2]),
  };
  const desiredUtc = Date.UTC(
    target.year, target.month - 1, target.day, target.hour, target.minute
  );

  // Iterate to account for the timezone offset on the selected date (including DST zones).
  let candidate = desiredUtc;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const actual = getZonedParts(new Date(candidate), timeZone);
    const representedUtc = Date.UTC(
      actual.year, actual.month - 1, actual.day, actual.hour, actual.minute
    );
    const difference = representedUtc - desiredUtc;
    if (difference === 0) break;
    candidate -= difference;
  }
  return new Date(candidate).toISOString();
}
