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
        doAt: toAllDayTimestamp({ year: 2026, month: 12, day: 26 }),
        hasDoTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("overdue");

    expect(
      classifyTodayBucket({
        status: "todo",
        doAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasDoTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("today");

    expect(
      classifyTodayBucket({
        status: "todo",
        doAt: toAllDayTimestamp({ year: 2026, month: 12, day: 28 }),
        hasDoTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("upcoming");
  });

  it("returns inactive for done/wont_do and unscheduled for null doAt", () => {
    expect(
      classifyTodayBucket({
        status: "done",
        doAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasDoTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("inactive");

    expect(
      classifyTodayBucket({
        status: "wont_do",
        doAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasDoTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("inactive");

    expect(
      classifyTodayBucket({
        status: "todo",
        doAt: null,
        hasDoTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe("unscheduled");
  });
});

describe("computeNextDueAt", () => {
  it("preserves calendar day offset between doAt and dueAt for recurring tasks", () => {
    const previousDoAt = toAllDayTimestamp({ year: 2026, month: 1, day: 28 });
    const nextDoAt = toAllDayTimestamp({ year: 2026, month: 2, day: 28 });
    const previousDueAt = toAllDayTimestamp({ year: 2026, month: 1, day: 31 }); // +3 days after doAt

    const nextDueAt = computeNextDueAt({
      previousDoAt,
      nextDoAt,
      hasDoTime: false,
      previousDueAt,
      hasDueTime: false,
      timezone: KST,
    });

    expect(nextDueAt).not.toBeNull();
    expect(fromAllDayTimestamp(nextDueAt!)).toEqual({ year: 2026, month: 3, day: 3 });
  });

  it("preserves local time when dueAt has time", () => {
    const previousDoAt = toAllDayTimestamp({ year: 2026, month: 12, day: 27 });
    const nextDoAt = toAllDayTimestamp({ year: 2027, month: 1, day: 3 });
    const previousDueAt = localDateTimeToTimestamp(
      { year: 2026, month: 12, day: 29, hour: 18, minute: 0, second: 0 },
      KST,
    );

    const nextDueAt = computeNextDueAt({
      previousDoAt,
      nextDoAt,
      hasDoTime: false,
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
