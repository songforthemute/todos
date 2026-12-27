export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface LocalDateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface LocalDateTimeParts extends LocalDateParts {
  hour: number; // 0..23
  minute: number; // 0..59
  second: number; // 0..59
}

const MS_PER_DAY = 86_400_000;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function toAllDayTimestamp(date: LocalDateParts): number {
  return Date.UTC(date.year, date.month - 1, date.day, 0, 0, 0, 0);
}

export function fromAllDayTimestamp(timestamp: number): LocalDateParts {
  const d = new Date(timestamp);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
  };
}

export function getLocalDateTimeParts(timestamp: number, timezone: string): LocalDateTimeParts {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const parts = formatter.formatToParts(new Date(timestamp));
  const map = new Map<string, number>();
  for (const part of parts) {
    if (part.type !== "literal") {
      map.set(part.type, Number(part.value));
    }
  }

  return {
    year: map.get("year") ?? 1970,
    month: map.get("month") ?? 1,
    day: map.get("day") ?? 1,
    hour: (map.get("hour") ?? 0) % 24,
    minute: map.get("minute") ?? 0,
    second: map.get("second") ?? 0,
  };
}

export function getLocalDateParts(timestamp: number, timezone: string): LocalDateParts {
  const { year, month, day } = getLocalDateTimeParts(timestamp, timezone);
  return { year, month, day };
}

export function getDayOfWeek(date: LocalDateParts): Weekday {
  return new Date(toAllDayTimestamp(date)).getUTCDay() as Weekday;
}

export function compareLocalDates(a: LocalDateParts, b: LocalDateParts): -1 | 0 | 1 {
  if (a.year !== b.year) return a.year < b.year ? -1 : 1;
  if (a.month !== b.month) return a.month < b.month ? -1 : 1;
  if (a.day !== b.day) return a.day < b.day ? -1 : 1;
  return 0;
}

export function diffLocalDays(from: LocalDateParts, to: LocalDateParts): number {
  return Math.round((toAllDayTimestamp(to) - toAllDayTimestamp(from)) / MS_PER_DAY);
}

export function addDaysToLocalDate(date: LocalDateParts, days: number): LocalDateParts {
  return fromAllDayTimestamp(toAllDayTimestamp(date) + days * MS_PER_DAY);
}

export function addMonthsToLocalDate(
  date: LocalDateParts,
  months: number,
  anchorDay?: number,
): LocalDateParts {
  const totalMonths = date.year * 12 + (date.month - 1) + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = (totalMonths % 12) + 1;
  const desiredDay = anchorDay ?? date.day;
  const clampedDay = Math.min(desiredDay, daysInMonth(targetYear, targetMonth));

  return {
    year: targetYear,
    month: targetMonth,
    day: clampedDay,
  };
}

export function addYearsToLocalDate(
  date: LocalDateParts,
  years: number,
  anchorMonth?: number,
  anchorDay?: number,
): LocalDateParts {
  const targetYear = date.year + years;
  const targetMonth = anchorMonth ?? date.month;
  const desiredDay = anchorDay ?? date.day;
  const clampedDay = Math.min(desiredDay, daysInMonth(targetYear, targetMonth));

  return {
    year: targetYear,
    month: targetMonth,
    day: clampedDay,
  };
}

export function localDateTimeToTimestamp(parts: LocalDateTimeParts, timezone: string): number {
  const desiredUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
    0,
  );

  // Two-pass offset resolution handles DST transitions accurately.
  let guess = desiredUtc;
  for (let i = 0; i < 2; i += 1) {
    const actual = getLocalDateTimeParts(guess, timezone);
    const actualAsUtc = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
      actual.second,
      0,
    );
    const diff = desiredUtc - actualAsUtc;
    if (diff === 0) break;
    guess += diff;
  }

  return guess;
}
