import {
  MISS_POLICY,
  RECURRENCE_FREQUENCY,
  RECURRENCE_TYPE,
  TASK_PRIORITY,
  TASK_STATUS,
} from "@todos/core";
import { describe, expect, it } from "vitest";
import {
  apiContract,
  completeTaskInputSchema,
  createTaskInputSchema,
  missPolicySchema,
  recurrenceRuleSchema,
  taskPrioritySchema,
  taskStatusSchema,
} from "./index";

describe("@todos/contract 스키마 및 계약 검증", () => {
  it("도메인 상태·우선순위·미완료 정책 스키마가 @todos/core 상수와 일치한다", () => {
    for (const status of Object.values(TASK_STATUS)) {
      expect(taskStatusSchema.parse(status)).toBe(status);
    }
    for (const priority of Object.values(TASK_PRIORITY)) {
      expect(taskPrioritySchema.parse(priority)).toBe(priority);
    }
    for (const policy of Object.values(MISS_POLICY)) {
      expect(missPolicySchema.parse(policy)).toBe(policy);
    }
  });

  it("반복 규칙 스키마는 유효한 daily·weekly·monthly·yearly 규칙을 허용한다", () => {
    expect(
      recurrenceRuleSchema.parse({ frequency: RECURRENCE_FREQUENCY.DAILY, interval: 1 }),
    ).toEqual({ frequency: RECURRENCE_FREQUENCY.DAILY, interval: 1 });

    expect(
      recurrenceRuleSchema.parse({
        frequency: RECURRENCE_FREQUENCY.WEEKLY,
        interval: 2,
        weekdays: [1, 3, 5],
      }),
    ).toEqual({
      frequency: RECURRENCE_FREQUENCY.WEEKLY,
      interval: 2,
      weekdays: [1, 3, 5],
    });

    expect(
      recurrenceRuleSchema.parse({
        frequency: RECURRENCE_FREQUENCY.MONTHLY,
        interval: 1,
        anchorDay: 31,
      }),
    ).toEqual({
      frequency: RECURRENCE_FREQUENCY.MONTHLY,
      interval: 1,
      anchorDay: 31,
    });

    expect(
      recurrenceRuleSchema.parse({
        frequency: RECURRENCE_FREQUENCY.YEARLY,
        interval: 1,
        anchorMonth: 2,
        anchorDay: 29,
      }),
    ).toEqual({
      frequency: RECURRENCE_FREQUENCY.YEARLY,
      interval: 1,
      anchorMonth: 2,
      anchorDay: 29,
    });
  });

  it("반복 규칙 스키마는 잘못된 간격·요일·월·일자를 거부한다", () => {
    expect(
      recurrenceRuleSchema.safeParse({ frequency: RECURRENCE_FREQUENCY.DAILY, interval: 0 })
        .success,
    ).toBe(false);
    expect(
      recurrenceRuleSchema.safeParse({
        frequency: RECURRENCE_FREQUENCY.WEEKLY,
        interval: 1,
        weekdays: [7],
      }).success,
    ).toBe(false);
    expect(
      recurrenceRuleSchema.safeParse({
        frequency: RECURRENCE_FREQUENCY.MONTHLY,
        interval: 1,
        anchorDay: 32,
      }).success,
    ).toBe(false);
    expect(
      recurrenceRuleSchema.safeParse({
        frequency: RECURRENCE_FREQUENCY.YEARLY,
        interval: 1,
        anchorMonth: 13,
      }).success,
    ).toBe(false);
  });

  it("할 일 생성 및 완료 입력 스키마가 필수값과 타입을 검증한다", () => {
    const created = createTaskInputSchema.parse({
      title: "주간 보고서 작성",
      priority: TASK_PRIORITY.HIGH,
      scheduledAt: 1798329600000,
      hasScheduledTime: false,
      recurrenceRule: { frequency: RECURRENCE_FREQUENCY.WEEKLY, interval: 1, weekdays: [1] },
      recurrenceType: RECURRENCE_TYPE.FIXED,
      missPolicy: MISS_POLICY.ROLLOVER,
    });
    expect(created.title).toBe("주간 보고서 작성");

    expect(createTaskInputSchema.safeParse({ title: "" }).success).toBe(false);

    const completed = completeTaskInputSchema.parse({
      id: "01JEXAMPLE0000000000000000",
      completedAt: 1798329600000,
      timezone: "Asia/Seoul",
      completeSubtasks: true,
    });
    expect(completed.timezone).toBe("Asia/Seoul");
    expect(
      completeTaskInputSchema.safeParse({
        id: "01JEXAMPLE0000000000000000",
        completedAt: -1,
        timezone: "Asia/Seoul",
      }).success,
    ).toBe(false);
  });

  it("v0.1.0 apiContract가 모든 Query 및 Command 네임스페이스를 노출한다", () => {
    expect(Object.keys(apiContract)).toEqual([
      "health",
      "views",
      "projects",
      "sections",
      "tasks",
      "completions",
      "checklist",
      "labels",
    ]);
    expect(Object.keys(apiContract.views)).toEqual(["today", "upcoming", "inbox", "project"]);
    expect(Object.keys(apiContract.tasks)).toEqual([
      "get",
      "create",
      "update",
      "move",
      "complete",
      "reopen",
      "wontDo",
      "delete",
      "restore",
    ]);
    expect(Object.keys(apiContract.completions)).toEqual(["undo"]);
  });
});
