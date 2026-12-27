import { describe, expect, it } from "vitest";
import {
  fromAllDayTimestamp,
  getLocalDateTimeParts,
  localDateTimeToTimestamp,
  toAllDayTimestamp,
} from "./date";
import { calcNextOccurrence } from "./recurrence";

const KST = "Asia/Seoul";
const NY = "America/New_York";

describe("calcNextOccurrence", () => {
  it("handles daily recurrence with interval", () => {
    const baseAt = toAllDayTimestamp({ year: 2026, month: 12, day: 27 });
    const next = calcNextOccurrence({
      baseAt,
      hasTime: false,
      timezone: KST,
      rule: { frequency: "daily", interval: 3 },
      recurrenceType: "fixed",
    });

    expect(fromAllDayTimestamp(next)).toEqual({ year: 2026, month: 12, day: 30 });
  });

  it("distinguishes 4 weeks (+28 days) from 1 month (same day next month)", () => {
    const jan15 = toAllDayTimestamp({ year: 2026, month: 1, day: 15 });

    const fourWeeksLater = calcNextOccurrence({
      baseAt: jan15,
      hasTime: false,
      timezone: KST,
      rule: { frequency: "weekly", interval: 4 },
      recurrenceType: "fixed",
    });

    const oneMonthLater = calcNextOccurrence({
      baseAt: jan15,
      hasTime: false,
      timezone: KST,
      rule: { frequency: "monthly", interval: 1 },
      recurrenceType: "fixed",
    });

    expect(fromAllDayTimestamp(fourWeeksLater)).toEqual({ year: 2026, month: 2, day: 12 });
    expect(fromAllDayTimestamp(oneMonthLater)).toEqual({ year: 2026, month: 2, day: 15 });
  });

  it("clamps months without 30/31 days and preserves anchorDay across subsequent months", () => {
    const rule = { frequency: "monthly" as const, interval: 1, anchorDay: 31 };

    const jan31 = toAllDayTimestamp({ year: 2026, month: 1, day: 31 });
    const feb = calcNextOccurrence({
      baseAt: jan31,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(feb)).toEqual({ year: 2026, month: 2, day: 28 });

    const mar = calcNextOccurrence({
      baseAt: feb,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(mar)).toEqual({ year: 2026, month: 3, day: 31 });

    const apr = calcNextOccurrence({
      baseAt: mar,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(apr)).toEqual({ year: 2026, month: 4, day: 30 });

    const may = calcNextOccurrence({
      baseAt: apr,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(may)).toEqual({ year: 2026, month: 5, day: 31 });
  });

  it("handles leap year February 29 for monthly and yearly recurrence", () => {
    const jan31Leap = toAllDayTimestamp({ year: 2024, month: 1, day: 31 });
    const feb29Leap = calcNextOccurrence({
      baseAt: jan31Leap,
      hasTime: false,
      timezone: KST,
      rule: { frequency: "monthly", interval: 1, anchorDay: 31 },
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(feb29Leap)).toEqual({ year: 2024, month: 2, day: 29 });

    const yearlyRule = {
      frequency: "yearly" as const,
      interval: 1,
      anchorMonth: 2,
      anchorDay: 29,
    };

    const y2025 = calcNextOccurrence({
      baseAt: feb29Leap,
      hasTime: false,
      timezone: KST,
      rule: yearlyRule,
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(y2025)).toEqual({ year: 2025, month: 2, day: 28 });

    const y2028 = calcNextOccurrence({
      baseAt: toAllDayTimestamp({ year: 2027, month: 2, day: 28 }),
      hasTime: false,
      timezone: KST,
      rule: yearlyRule,
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(y2028)).toEqual({ year: 2028, month: 2, day: 29 });
  });

  it("handles weekly multi-weekday recurrence across week boundaries and intervals", () => {
    // 2026-12-28 is Monday (1), 2026-12-30 is Wednesday (3), 2027-01-01 is Friday (5)
    const mon = toAllDayTimestamp({ year: 2026, month: 12, day: 28 });
    const wed = calcNextOccurrence({
      baseAt: mon,
      hasTime: false,
      timezone: KST,
      rule: { frequency: "weekly", interval: 2, weekdays: [1, 3, 5] },
      recurrenceType: "fixed",
    });
    expect(fromAllDayTimestamp(wed)).toEqual({ year: 2026, month: 12, day: 30 });

    const fri = toAllDayTimestamp({ year: 2027, month: 1, day: 1 });
    const nextIntervalMon = calcNextOccurrence({
      baseAt: fri,
      hasTime: false,
      timezone: KST,
      rule: { frequency: "weekly", interval: 2, weekdays: [1, 3, 5] },
      recurrenceType: "fixed",
    });
    // Friday Jan 1 + 10 days (skip 1 week, land on Monday Jan 11)
    expect(fromAllDayTimestamp(nextIntervalMon)).toEqual({ year: 2027, month: 1, day: 11 });
  });

  it("supports after_completion recurrence based on completedAt in user timezone", () => {
    const scheduled = toAllDayTimestamp({ year: 2026, month: 12, day: 1 });
    // 2026-12-10 00:30 KST = 2026-12-09 15:30 UTC
    const completedAt = localDateTimeToTimestamp(
      { year: 2026, month: 12, day: 10, hour: 0, minute: 30, second: 0 },
      KST,
    );

    const next = calcNextOccurrence({
      baseAt: scheduled,
      hasTime: false,
      timezone: KST,
      rule: { frequency: "daily", interval: 14 },
      recurrenceType: "after_completion",
      completedAt,
    });

    expect(fromAllDayTimestamp(next)).toEqual({ year: 2026, month: 12, day: 24 });
  });

  it("preserves local wall-clock time for timed tasks across DST transitions", () => {
    // 2026-03-08 is US spring-forward DST transition day in America/New_York
    const beforeDst = localDateTimeToTimestamp(
      { year: 2026, month: 3, day: 7, hour: 9, minute: 30, second: 0 },
      NY,
    );

    const afterDst = calcNextOccurrence({
      baseAt: beforeDst,
      hasTime: true,
      timezone: NY,
      rule: { frequency: "daily", interval: 2 },
      recurrenceType: "fixed",
    });

    expect(getLocalDateTimeParts(afterDst, NY)).toEqual({
      year: 2026,
      month: 3,
      day: 9,
      hour: 9,
      minute: 30,
      second: 0,
    });
  });

  it("rejects non-positive or non-integer intervals", () => {
    const baseAt = toAllDayTimestamp({ year: 2026, month: 12, day: 27 });
    expect(() =>
      calcNextOccurrence({
        baseAt,
        hasTime: false,
        timezone: KST,
        rule: { frequency: "daily", interval: 0 },
        recurrenceType: "fixed",
      }),
    ).toThrow(RangeError);
  });
});
