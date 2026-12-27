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

export const RECURRENCE_TYPE = {
  FIXED: "fixed",
  AFTER_COMPLETION: "after_completion",
} as const;

export type RecurrenceType = (typeof RECURRENCE_TYPE)[keyof typeof RECURRENCE_TYPE];

export const RECURRENCE_FREQUENCY = {
  DAILY: "daily",
  WEEKLY: "weekly",
  MONTHLY: "monthly",
  YEARLY: "yearly",
} as const;

export type RecurrenceFrequency = (typeof RECURRENCE_FREQUENCY)[keyof typeof RECURRENCE_FREQUENCY];

export type RecurrenceRule =
  | {
      frequency: typeof RECURRENCE_FREQUENCY.DAILY;
      interval: number;
    }
  | {
      frequency: typeof RECURRENCE_FREQUENCY.WEEKLY;
      interval: number;
      weekdays?: Weekday[];
    }
  | {
      frequency: typeof RECURRENCE_FREQUENCY.MONTHLY;
      interval: number;
      anchorDay?: number;
    }
  | {
      frequency: typeof RECURRENCE_FREQUENCY.YEARLY;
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
    recurrenceType === RECURRENCE_TYPE.AFTER_COMPLETION
      ? getLocalDateParts(completedAt ?? baseAt, timezone)
      : hasTime
        ? getLocalDateParts(baseAt, timezone)
        : fromAllDayTimestamp(baseAt);

  let nextDate: LocalDateParts;
  switch (rule.frequency) {
    case RECURRENCE_FREQUENCY.DAILY:
      nextDate = addDaysToLocalDate(baseDate, rule.interval);
      break;
    case RECURRENCE_FREQUENCY.WEEKLY:
      nextDate = calcNextWeeklyDate(baseDate, rule.interval, rule.weekdays);
      break;
    case RECURRENCE_FREQUENCY.MONTHLY:
      nextDate = addMonthsToLocalDate(baseDate, rule.interval, rule.anchorDay);
      break;
    case RECURRENCE_FREQUENCY.YEARLY:
      nextDate = addYearsToLocalDate(baseDate, rule.interval, rule.anchorMonth, rule.anchorDay);
      break;
  }

  if (!hasTime) {
    return toAllDayTimestamp(nextDate);
  }

  const { hour, minute, second } = getLocalDateTimeParts(baseAt, timezone);
  return localDateTimeToTimestamp({ ...nextDate, hour, minute, second }, timezone);
}
