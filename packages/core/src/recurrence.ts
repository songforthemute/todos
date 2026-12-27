import {
  addDaysToLocalDate,
  addMonthsToLocalDate,
  addYearsToLocalDate,
  fromAllDayTimestamp,
  getDayOfWeek,
  getLocalDateParts,
  getLocalDateTimeParts,
  localDateTimeToTimestamp,
  toAllDayTimestamp,
  type LocalDateParts,
  type Weekday,
} from "./date";

export type RecurrenceType = "fixed" | "after_completion";

export type RecurrenceRule =
  | {
      frequency: "daily";
      interval: number;
    }
  | {
      frequency: "weekly";
      interval: number;
      weekdays?: Weekday[];
    }
  | {
      frequency: "monthly";
      interval: number;
      anchorDay?: number;
    }
  | {
      frequency: "yearly";
      interval: number;
      anchorMonth?: number;
      anchorDay?: number;
    };

export interface CalcNextOccurrenceInput {
  baseAt: number;
  hasTime: boolean;
  timezone: string;
  rule: RecurrenceRule;
  recurrenceType: RecurrenceType;
  completedAt?: number;
}

function calcNextWeeklyDate(
  baseDate: LocalDateParts,
  interval: number,
  weekdays?: Weekday[],
): LocalDateParts {
  if (!weekdays || weekdays.length === 0) {
    return addDaysToLocalDate(baseDate, interval * 7);
  }

  const sorted = [...new Set(weekdays)].sort((a, b) => a - b);
  const currentWeekday = getDayOfWeek(baseDate);
  const nextInSameWeek = sorted.find((day) => day > currentWeekday);

  if (nextInSameWeek !== undefined) {
    return addDaysToLocalDate(baseDate, nextInSameWeek - currentWeekday);
  }

  const firstWeekday = sorted[0]!;
  const daysToStartOfNextIntervalWeek = interval * 7 - currentWeekday + firstWeekday;
  return addDaysToLocalDate(baseDate, daysToStartOfNextIntervalWeek);
}

export function calcNextOccurrence(input: CalcNextOccurrenceInput): number {
  const { baseAt, hasTime, timezone, rule, recurrenceType, completedAt } = input;

  if (!Number.isInteger(rule.interval) || rule.interval < 1) {
    throw new RangeError("Recurrence interval must be a positive integer");
  }

  const baseDate: LocalDateParts =
    recurrenceType === "after_completion"
      ? getLocalDateParts(completedAt ?? baseAt, timezone)
      : hasTime
        ? getLocalDateParts(baseAt, timezone)
        : fromAllDayTimestamp(baseAt);

  let nextDate: LocalDateParts;
  switch (rule.frequency) {
    case "daily":
      nextDate = addDaysToLocalDate(baseDate, rule.interval);
      break;
    case "weekly":
      nextDate = calcNextWeeklyDate(baseDate, rule.interval, rule.weekdays);
      break;
    case "monthly":
      nextDate = addMonthsToLocalDate(baseDate, rule.interval, rule.anchorDay);
      break;
    case "yearly":
      nextDate = addYearsToLocalDate(baseDate, rule.interval, rule.anchorMonth, rule.anchorDay);
      break;
  }

  if (!hasTime) {
    return toAllDayTimestamp(nextDate);
  }

  const { hour, minute, second } = getLocalDateTimeParts(baseAt, timezone);
  return localDateTimeToTimestamp({ ...nextDate, hour, minute, second }, timezone);
}
