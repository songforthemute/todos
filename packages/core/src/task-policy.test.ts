import { describe, expect, it } from "vitest";
import {
  fromAllDayTimestamp,
  getLocalDateTimeParts,
  localDateTimeToTimestamp,
  toAllDayTimestamp,
} from "./date";
import { canAddSubtask, classifyTodayBucket, computeNextDueAt } from "./task-policy";

const KST = "Asia/Seoul";

describe("classifyTodayBucket", () => {
  // 2026-12-27 00:30 KST (= 2026-12-26 15:30 UTC)
  const nowKstMidnight = localDateTimeToTimestamp(
    { year: 2026, month: 12, day: 27, hour: 0, minute: 30, second: 0 },
    KST,
  );

  it("classifies overdue, today, and upcoming correctly across UTC/KST day boundary", () => {
    expect(
      classifyTodayBucket({
        status: "todo",
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 26 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("overdue");

    expect(
      classifyTodayBucket({
        status: "todo",
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("today");

    expect(
      classifyTodayBucket({
        status: "todo",
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 28 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("upcoming");
  });

  it("returns inactive for done/wont_do and unscheduled for null scheduledAt", () => {
    expect(
      classifyTodayBucket({
        status: "done",
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("inactive");

    expect(
      classifyTodayBucket({
        status: "wont_do",
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("inactive");

    expect(
      classifyTodayBucket({
        status: "todo",
        scheduledAt: null,
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("unscheduled");
  });
});

describe("computeNextDueAt", () => {
  it("preserves calendar day offset between scheduledAt and dueAt for recurring tasks", () => {
    const previousScheduledAt = toAllDayTimestamp({ year: 2026, month: 1, day: 28 });
    const nextScheduledAt = toAllDayTimestamp({ year: 2026, month: 2, day: 28 });
    const previousDueAt = toAllDayTimestamp({ year: 2026, month: 1, day: 31 }); // +3 days after scheduledAt

    const nextDueAt = computeNextDueAt({
      previousScheduledAt,
      nextScheduledAt,
      hasScheduledTime: false,
      previousDueAt,
      hasDueTime: false,
      timezone: KST,
    });

    expect(nextDueAt).not.toBeNull();
    expect(fromAllDayTimestamp(nextDueAt!)).toEqual({ year: 2026, month: 3, day: 3 });
  });

  it("preserves local time when dueAt has time", () => {
    const previousScheduledAt = toAllDayTimestamp({ year: 2026, month: 12, day: 27 });
    const nextScheduledAt = toAllDayTimestamp({ year: 2027, month: 1, day: 3 });
    const previousDueAt = localDateTimeToTimestamp(
      { year: 2026, month: 12, day: 29, hour: 18, minute: 0, second: 0 },
      KST,
    );

    const nextDueAt = computeNextDueAt({
      previousScheduledAt,
      nextScheduledAt,
      hasScheduledTime: false,
      previousDueAt,
      hasDueTime: true,
      timezone: KST,
    });

    expect(nextDueAt).not.toBeNull();
    expect(getLocalDateTimeParts(nextDueAt!, KST)).toEqual({
      year: 2027,
      month: 1,
      day: 5,
      hour: 18,
      minute: 0,
      second: 0,
    });
  });
});

describe("canAddSubtask", () => {
  it("enforces MAX_SUBTASK_DEPTH = 2", () => {
    expect(canAddSubtask(0)).toBe(true);
    expect(canAddSubtask(1)).toBe(true);
    expect(canAddSubtask(2)).toBe(false);
    expect(canAddSubtask(-1)).toBe(false);
  });
});
