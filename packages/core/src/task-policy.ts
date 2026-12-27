import {
  addDaysToLocalDate,
  compareLocalDates,
  diffLocalDays,
  fromAllDayTimestamp,
  getLocalDateParts,
  getLocalDateTimeParts,
  localDateTimeToTimestamp,
  toAllDayTimestamp,
} from "./date";

export type TaskStatus = "todo" | "done" | "wont_do";
export type TaskPriority = 0 | 1 | 2 | 3;
export type MissPolicy = "rollover" | "skip";

export const MAX_SUBTASK_DEPTH = 2;

export type TodayBucket = "overdue" | "today" | "upcoming" | "unscheduled" | "inactive";

export interface ClassifyTodayBucketInput {
  status: TaskStatus;
  scheduledAt: number | null;
  hasScheduledTime: boolean;
  now: number;
  timezone: string;
}

export function classifyTodayBucket(input: ClassifyTodayBucketInput): TodayBucket {
  const { status, scheduledAt, hasScheduledTime, now, timezone } = input;

  if (status !== "todo") {
    return "inactive";
  }

  if (scheduledAt === null) {
    return "unscheduled";
  }

  const today = getLocalDateParts(now, timezone);
  const taskDate = hasScheduledTime
    ? getLocalDateParts(scheduledAt, timezone)
    : fromAllDayTimestamp(scheduledAt);
  const cmp = compareLocalDates(taskDate, today);

  if (cmp < 0) return "overdue";
  if (cmp === 0) return "today";
  return "upcoming";
}

export interface ComputeNextDueAtInput {
  previousScheduledAt: number;
  nextScheduledAt: number;
  hasScheduledTime: boolean;
  previousDueAt: number | null;
  hasDueTime: boolean;
  timezone: string;
}

export function computeNextDueAt(input: ComputeNextDueAtInput): number | null {
  const {
    previousScheduledAt,
    nextScheduledAt,
    hasScheduledTime,
    previousDueAt,
    hasDueTime,
    timezone,
  } = input;

  if (previousDueAt === null) {
    return null;
  }

  const prevScheduledDate = hasScheduledTime
    ? getLocalDateParts(previousScheduledAt, timezone)
    : fromAllDayTimestamp(previousScheduledAt);
  const nextScheduledDate = hasScheduledTime
    ? getLocalDateParts(nextScheduledAt, timezone)
    : fromAllDayTimestamp(nextScheduledAt);
  const prevDueDate = hasDueTime
    ? getLocalDateParts(previousDueAt, timezone)
    : fromAllDayTimestamp(previousDueAt);

  const dayDelta = diffLocalDays(prevScheduledDate, nextScheduledDate);
  const nextDueDate = addDaysToLocalDate(prevDueDate, dayDelta);

  if (!hasDueTime) {
    return toAllDayTimestamp(nextDueDate);
  }

  const { hour, minute, second } = getLocalDateTimeParts(previousDueAt, timezone);
  return localDateTimeToTimestamp({ ...nextDueDate, hour, minute, second }, timezone);
}

export function canAddSubtask(parentDepth: number): boolean {
  return Number.isInteger(parentDepth) && parentDepth >= 0 && parentDepth < MAX_SUBTASK_DEPTH;
}
