import {
  MISS_POLICY,
  RECURRENCE_FREQUENCY,
  RECURRENCE_TYPE,
  TASK_PRIORITY,
  TASK_STATUS,
} from "@todos/core";
import { z } from "zod";

export const idSchema = z.string().min(1).max(64);
export const timestampMsSchema = z.number().int().nonnegative();
export const timezoneSchema = z.string().min(1).max(64);
export const sortOrderSchema = z.string().min(1).max(128);
export const colorSchema = z.string().min(1).max(32);

export const taskStatusSchema = z.enum([TASK_STATUS.TODO, TASK_STATUS.DONE, TASK_STATUS.WONT_DO]);

export const taskPrioritySchema = z.union([
  z.literal(TASK_PRIORITY.NONE),
  z.literal(TASK_PRIORITY.LOW),
  z.literal(TASK_PRIORITY.MEDIUM),
  z.literal(TASK_PRIORITY.HIGH),
]);

export const missPolicySchema = z.enum([MISS_POLICY.ROLLOVER, MISS_POLICY.SKIP]);

export const recurrenceTypeSchema = z.enum([
  RECURRENCE_TYPE.FIXED,
  RECURRENCE_TYPE.AFTER_COMPLETION,
]);

export const weekdaySchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);

export const recurrenceRuleSchema = z.discriminatedUnion("frequency", [
  z.object({
    frequency: z.literal(RECURRENCE_FREQUENCY.DAILY),
    interval: z.number().int().min(1),
  }),
  z.object({
    frequency: z.literal(RECURRENCE_FREQUENCY.WEEKLY),
    interval: z.number().int().min(1),
    weekdays: z.array(weekdaySchema).min(1).max(7).optional(),
  }),
  z.object({
    frequency: z.literal(RECURRENCE_FREQUENCY.MONTHLY),
    interval: z.number().int().min(1),
    anchorDay: z.number().int().min(1).max(31).optional(),
  }),
  z.object({
    frequency: z.literal(RECURRENCE_FREQUENCY.YEARLY),
    interval: z.number().int().min(1),
    anchorMonth: z.number().int().min(1).max(12).optional(),
    anchorDay: z.number().int().min(1).max(31).optional(),
  }),
]);

export const labelSchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(64),
  color: colorSchema.nullable(),
  createdAt: timestampMsSchema,
  updatedAt: timestampMsSchema,
});

export const checklistItemSchema = z.object({
  id: idSchema,
  taskId: idSchema,
  title: z.string().min(1).max(200),
  isCompleted: z.boolean(),
  sortOrder: sortOrderSchema,
  createdAt: timestampMsSchema,
  updatedAt: timestampMsSchema,
});

export const projectSchema = z.object({
  id: idSchema,
  name: z.string().min(1).max(100),
  color: colorSchema.nullable(),
  icon: z.string().min(1).max(32).nullable(),
  isInbox: z.boolean(),
  sortOrder: sortOrderSchema,
  archivedAt: timestampMsSchema.nullable(),
  createdAt: timestampMsSchema,
  updatedAt: timestampMsSchema,
});

export const sectionSchema = z.object({
  id: idSchema,
  projectId: idSchema,
  name: z.string().min(1).max(100),
  sortOrder: sortOrderSchema,
  createdAt: timestampMsSchema,
  updatedAt: timestampMsSchema,
});

export const taskSummarySchema = z.object({
  id: idSchema,
  projectId: idSchema,
  sectionId: idSchema.nullable(),
  parentTaskId: idSchema.nullable(),
  title: z.string().min(1).max(500),
  description: z.string().max(10_000).nullable(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  scheduledAt: timestampMsSchema.nullable(),
  hasScheduledTime: z.boolean(),
  dueAt: timestampMsSchema.nullable(),
  hasDueTime: z.boolean(),
  recurrenceRule: recurrenceRuleSchema.nullable(),
  recurrenceType: recurrenceTypeSchema.nullable(),
  missPolicy: missPolicySchema,
  sortOrder: sortOrderSchema,
  completedAt: timestampMsSchema.nullable(),
  wontDoAt: timestampMsSchema.nullable(),
  deletedAt: timestampMsSchema.nullable(),
  createdAt: timestampMsSchema,
  updatedAt: timestampMsSchema,
  labelIds: z.array(idSchema),
  subtaskCount: z.number().int().nonnegative(),
  completedSubtaskCount: z.number().int().nonnegative(),
  checklistCount: z.number().int().nonnegative(),
  completedChecklistCount: z.number().int().nonnegative(),
});

export const taskDetailSchema = taskSummarySchema.extend({
  labels: z.array(labelSchema),
  checklist: z.array(checklistItemSchema),
  subtasks: z.array(taskSummarySchema),
});

export const taskCompletionResultSchema = z.object({
  completionId: idSchema,
  task: taskSummarySchema,
  previousScheduledAt: timestampMsSchema.nullable(),
  nextScheduledAt: timestampMsSchema.nullable(),
});

export const todayViewSchema = z.object({
  overdue: z.array(taskSummarySchema),
  today: z.array(taskSummarySchema),
});

export const upcomingDayGroupSchema = z.object({
  dateTimestamp: timestampMsSchema,
  tasks: z.array(taskSummarySchema),
});

export const upcomingViewSchema = z.object({
  days: z.array(upcomingDayGroupSchema),
});

export const projectViewSchema = z.object({
  project: projectSchema,
  unsectionedTasks: z.array(taskSummarySchema),
  sections: z.array(
    sectionSchema.extend({
      tasks: z.array(taskSummarySchema),
    }),
  ),
});

export const okResponseSchema = z.object({
  ok: z.literal(true),
});
