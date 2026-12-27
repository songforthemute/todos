import { describe, expect, it } from "vitest";
import {
  fromAllDayTimestamp,
  getLocalDateTimeParts,
  localDateTimeToTimestamp,
  toAllDayTimestamp,
} from "./date";
import { calcNextOccurrence, RECURRENCE_FREQUENCY, RECURRENCE_TYPE } from "./recurrence";

const KST = "Asia/Seoul";
const NY = "America/New_York";

describe("calcNextOccurrence (달력 반복 계산)", () => {
  it("일간 반복 간격(interval)만큼 날짜를 이동한다", () => {
    const baseAt = toAllDayTimestamp({ year: 2026, month: 12, day: 27 });
    const next = calcNextOccurrence({
      baseAt,
      hasTime: false,
      timezone: KST,
      rule: { frequency: RECURRENCE_FREQUENCY.DAILY, interval: 3 },
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });

    expect(fromAllDayTimestamp(next)).toEqual({ year: 2026, month: 12, day: 30 });
  });

  it("4주 뒤(+28일)와 한 달 뒤(+1개월)를 구분해 계산한다", () => {
    const jan15 = toAllDayTimestamp({ year: 2026, month: 1, day: 15 });

    const fourWeeksLater = calcNextOccurrence({
      baseAt: jan15,
      hasTime: false,
      timezone: KST,
      rule: { frequency: RECURRENCE_FREQUENCY.WEEKLY, interval: 4 },
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });

    const oneMonthLater = calcNextOccurrence({
      baseAt: jan15,
      hasTime: false,
      timezone: KST,
      rule: { frequency: RECURRENCE_FREQUENCY.MONTHLY, interval: 1 },
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });

    expect(fromAllDayTimestamp(fourWeeksLater)).toEqual({ year: 2026, month: 2, day: 12 });
    expect(fromAllDayTimestamp(oneMonthLater)).toEqual({ year: 2026, month: 2, day: 15 });
  });

  it("30·31일이 없는 달은 월말로 클램핑하고 다음 달에는 기준일(anchorDay)을 복원한다", () => {
    const rule = { frequency: RECURRENCE_FREQUENCY.MONTHLY, interval: 1, anchorDay: 31 };

    const jan31 = toAllDayTimestamp({ year: 2026, month: 1, day: 31 });
    const feb = calcNextOccurrence({
      baseAt: jan31,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(feb)).toEqual({ year: 2026, month: 2, day: 28 });

    const mar = calcNextOccurrence({
      baseAt: feb,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(mar)).toEqual({ year: 2026, month: 3, day: 31 });

    const apr = calcNextOccurrence({
      baseAt: mar,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(apr)).toEqual({ year: 2026, month: 4, day: 30 });

    const may = calcNextOccurrence({
      baseAt: apr,
      hasTime: false,
      timezone: KST,
      rule,
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(may)).toEqual({ year: 2026, month: 5, day: 31 });
  });

  it("윤년 2월 29일의 월간·연간 반복을 정확히 처리한다", () => {
    const jan31Leap = toAllDayTimestamp({ year: 2024, month: 1, day: 31 });
    const feb29Leap = calcNextOccurrence({
      baseAt: jan31Leap,
      hasTime: false,
      timezone: KST,
      rule: { frequency: RECURRENCE_FREQUENCY.MONTHLY, interval: 1, anchorDay: 31 },
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(feb29Leap)).toEqual({ year: 2024, month: 2, day: 29 });

    const yearlyRule = {
      frequency: RECURRENCE_FREQUENCY.YEARLY,
      interval: 1,
      anchorMonth: 2,
      anchorDay: 29,
    };

    const y2025 = calcNextOccurrence({
      baseAt: feb29Leap,
      hasTime: false,
      timezone: KST,
      rule: yearlyRule,
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(y2025)).toEqual({ year: 2025, month: 2, day: 28 });

    const y2028 = calcNextOccurrence({
      baseAt: toAllDayTimestamp({ year: 2027, month: 2, day: 28 }),
      hasTime: false,
      timezone: KST,
      rule: yearlyRule,
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(y2028)).toEqual({ year: 2028, month: 2, day: 29 });
  });

  it("주간 다중 요일 반복 시 주 경계와 간격(interval)을 반영한다", () => {
    // 2026-12-28 is Monday (1), 2026-12-30 is Wednesday (3), 2027-01-01 is Friday (5)
    const mon = toAllDayTimestamp({ year: 2026, month: 12, day: 28 });
    const wed = calcNextOccurrence({
      baseAt: mon,
      hasTime: false,
      timezone: KST,
      rule: { frequency: RECURRENCE_FREQUENCY.WEEKLY, interval: 2, weekdays: [1, 3, 5] },
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    expect(fromAllDayTimestamp(wed)).toEqual({ year: 2026, month: 12, day: 30 });

    const fri = toAllDayTimestamp({ year: 2027, month: 1, day: 1 });
    const nextIntervalMon = calcNextOccurrence({
      baseAt: fri,
      hasTime: false,
      timezone: KST,
      rule: { frequency: RECURRENCE_FREQUENCY.WEEKLY, interval: 2, weekdays: [1, 3, 5] },
      recurrenceType: RECURRENCE_TYPE.FIXED,
    });
    // Friday Jan 1 + 10 days (skip 1 week, land on Monday Jan 11)
    expect(fromAllDayTimestamp(nextIntervalMon)).toEqual({ year: 2027, month: 1, day: 11 });
  });

  it("완료일 기준(after_completion) 반복은 유저 타임존 기준 완료일로부터 계산한다", () => {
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
      rule: { frequency: RECURRENCE_FREQUENCY.DAILY, interval: 14 },
      recurrenceType: RECURRENCE_TYPE.AFTER_COMPLETION,
      completedAt,
    });

    expect(fromAllDayTimestamp(next)).toEqual({ year: 2026, month: 12, day: 24 });
  });

  it("시간 지정 할 일은 서머타임(DST) 전환 이후에도 로컬 시각을 유지한다", () => {
    // 2026-03-08 is US spring-forward DST transition day in America/New_York
    const beforeDst = localDateTimeToTimestamp(
      { year: 2026, month: 3, day: 7, hour: 9, minute: 30, second: 0 },
      NY,
    );

    const afterDst = calcNextOccurrence({
      baseAt: beforeDst,
      hasTime: true,
      timezone: NY,
      rule: { frequency: RECURRENCE_FREQUENCY.DAILY, interval: 2 },
      recurrenceType: RECURRENCE_TYPE.FIXED,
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

  it("간격(interval)이 1 미만이거나 정수가 아니면 RangeError를 던진다", () => {
    const baseAt = toAllDayTimestamp({ year: 2026, month: 12, day: 27 });
    expect(() =>
      calcNextOccurrence({
        baseAt,
        hasTime: false,
        timezone: KST,
        rule: { frequency: RECURRENCE_FREQUENCY.DAILY, interval: 0 },
        recurrenceType: RECURRENCE_TYPE.FIXED,
      }),
    ).toThrow(RangeError);
  });
});
