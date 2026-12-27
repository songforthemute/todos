import { describe, expect, it } from "vitest";
import {
  fromAllDayTimestamp,
  getLocalDateTimeParts,
  localDateTimeToTimestamp,
  toAllDayTimestamp,
} from "./date";
import {
  canAddSubtask,
  classifyTodayBucket,
  computeNextDueAt,
  TASK_STATUS,
  TODAY_BUCKET,
} from "./task-policy";

const KST = "Asia/Seoul";

describe("classifyTodayBucket (오늘/이월 분류)", () => {
  // 2026-12-27 00:30 KST (= 2026-12-26 15:30 UTC)
  const nowKstMidnight = localDateTimeToTimestamp(
    { year: 2026, month: 12, day: 27, hour: 0, minute: 30, second: 0 },
    KST,
  );

  it("UTC/KST 날짜 경계에서도 밀린 일(overdue), 오늘(today), 예정(upcoming)을 정확히 분류한다", () => {
    expect(
      classifyTodayBucket({
        status: TASK_STATUS.TODO,
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 26 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe(TODAY_BUCKET.OVERDUE);

    expect(
      classifyTodayBucket({
        status: TASK_STATUS.TODO,
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe(TODAY_BUCKET.TODAY);

    expect(
      classifyTodayBucket({
        status: TASK_STATUS.TODO,
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 28 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe(TODAY_BUCKET.UPCOMING);
  });

  it("완료·안 함 상태는 inactive로, 예정일이 없으면 unscheduled로 분류한다", () => {
    expect(
      classifyTodayBucket({
        status: TASK_STATUS.DONE,
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe(TODAY_BUCKET.INACTIVE);

    expect(
      classifyTodayBucket({
        status: TASK_STATUS.WONT_DO,
        scheduledAt: toAllDayTimestamp({ year: 2026, month: 12, day: 27 }),
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe(TODAY_BUCKET.INACTIVE);

    expect(
      classifyTodayBucket({
        status: TASK_STATUS.TODO,
        scheduledAt: null,
        hasScheduledTime: false,
        now: nowKstMidnight,
        timezone: KST,
      }),
    ).toBe(TODAY_BUCKET.UNSCHEDULED);
  });
});

describe("computeNextDueAt (반복 시 마감일 오프셋 유지)", () => {
  it("반복 할 일 이동 시 기존 scheduledAt과 dueAt 사이의 일수 차이를 유지한다", () => {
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

  it("시간 지정 마감일(hasDueTime=true)은 이동 후에도 로컬 시각을 유지한다", () => {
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

describe("canAddSubtask (하위 할 일 최대 깊이)", () => {
  it("하위 할 일 깊이를 최대 2단계(MAX_SUBTASK_DEPTH=2)로 제한한다", () => {
    expect(canAddSubtask(0)).toBe(true);
    expect(canAddSubtask(1)).toBe(true);
    expect(canAddSubtask(2)).toBe(false);
    expect(canAddSubtask(-1)).toBe(false);
  });
});
