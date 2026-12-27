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

export const TASK_STATUS = {
  TODO: "todo",
  DONE: "done",
  WONT_DO: "wont_do",
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export const TASK_PRIORITY = {
  NONE: 0,
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
} as const;

export type TaskPriority = (typeof TASK_PRIORITY)[keyof typeof TASK_PRIORITY];

export const MISS_POLICY = {
  ROLLOVER: "rollover",
  SKIP: "skip",
} as const;

export type MissPolicy = (typeof MISS_POLICY)[keyof typeof MISS_POLICY];

export const MAX_SUBTASK_DEPTH = 2;

export const TODAY_BUCKET = {
  OVERDUE: "overdue",
  TODAY: "today",
  UPCOMING: "upcoming",
  UNSCHEDULED: "unscheduled",
  INACTIVE: "inactive",
} as const;

export type TodayBucket = (typeof TODAY_BUCKET)[keyof typeof TODAY_BUCKET];

export interface ClassifyTodayBucketInput {
  status: TaskStatus;
  scheduledAt: number | null;
  hasScheduledTime: boolean;
  now: number;
  timezone: string;
}

export function classifyTodayBucket(input: ClassifyTodayBucketInput): TodayBucket {
  const { status, scheduledAt, hasScheduledTime, now, timezone } = input;

  if (status !== TASK_STATUS.TODO) {
    return TODAY_BUCKET.INACTIVE;
  }

  if (scheduledAt === null) {
    return TODAY_BUCKET.UNSCHEDULED;
  }

  const today = getLocalDateParts(now, timezone);
  const taskDate = hasScheduledTime
    ? getLocalDateParts(scheduledAt, timezone)
    : fromAllDayTimestamp(scheduledAt);
  const cmp = compareLocalDates(taskDate, today);

  if (cmp < 0) return TODAY_BUCKET.OVERDUE;
  if (cmp === 0) return TODAY_BUCKET.TODAY;
  return TODAY_BUCKET.UPCOMING;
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
