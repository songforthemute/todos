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
  doAt: number | null;
  hasDoTime: boolean;
  now: number;
  timezone: string;
}

export function classifyTodayBucket(input: ClassifyTodayBucketInput): TodayBucket {
  const { status, doAt, hasDoTime, now, timezone } = input;

  if (status !== "todo") {
    return "inactive";
  }

  if (doAt === null) {
    return "unscheduled";
  }

  const today = getLocalDateParts(now, timezone);
  const taskDate = hasDoTime ? getLocalDateParts(doAt, timezone) : fromAllDayTimestamp(doAt);
  const cmp = compareLocalDates(taskDate, today);

  if (cmp < 0) return "overdue";
  if (cmp === 0) return "today";
  return "upcoming";
}

export interface ComputeNextDueAtInput {
  previousDoAt: number;
  nextDoAt: number;
  hasDoTime: boolean;
  previousDueAt: number | null;
  hasDueTime: boolean;
  timezone: string;
}

export function computeNextDueAt(input: ComputeNextDueAtInput): number | null {
  const { previousDoAt, nextDoAt, hasDoTime, previousDueAt, hasDueTime, timezone } = input;

  if (previousDueAt === null) {
    return null;
  }

  const prevDoDate = hasDoTime
    ? getLocalDateParts(previousDoAt, timezone)
    : fromAllDayTimestamp(previousDoAt);
  const nextDoDate = hasDoTime
    ? getLocalDateParts(nextDoAt, timezone)
    : fromAllDayTimestamp(nextDoAt);
  const prevDueDate = hasDueTime
    ? getLocalDateParts(previousDueAt, timezone)
    : fromAllDayTimestamp(previousDueAt);

  const dayDelta = diffLocalDays(prevDoDate, nextDoDate);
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
