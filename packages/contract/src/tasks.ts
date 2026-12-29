import { oc } from "@orpc/contract";
import { z } from "zod";
import {
  idSchema,
  missPolicySchema,
  okResponseSchema,
  recurrenceRuleSchema,
  recurrenceTypeSchema,
  sortOrderSchema,
  taskCompletionResultSchema,
  taskDetailSchema,
  taskPrioritySchema,
  taskSummarySchema,
  timestampMsSchema,
  timezoneSchema,
} from "./schemas";

export const createTaskInputSchema = z.object({
  id: idSchema.optional(),
  projectId: idSchema.optional(),
  sectionId: idSchema.nullable().optional(),
  parentTaskId: idSchema.nullable().optional(),
  title: z.string().min(1).max(500),
  description: z.string().max(10_000).nullable().optional(),
  priority: taskPrioritySchema.optional(),
  scheduledAt: timestampMsSchema.nullable().optional(),
  hasScheduledTime: z.boolean().optional(),
  dueAt: timestampMsSchema.nullable().optional(),
  hasDueTime: z.boolean().optional(),
  recurrenceRule: recurrenceRuleSchema.nullable().optional(),
  recurrenceType: recurrenceTypeSchema.nullable().optional(),
  missPolicy: missPolicySchema.optional(),
  labelIds: z.array(idSchema).optional(),
});

export const updateTaskInputSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(10_000).nullable().optional(),
  priority: taskPrioritySchema.optional(),
  scheduledAt: timestampMsSchema.nullable().optional(),
  hasScheduledTime: z.boolean().optional(),
  dueAt: timestampMsSchema.nullable().optional(),
  hasDueTime: z.boolean().optional(),
  recurrenceRule: recurrenceRuleSchema.nullable().optional(),
  recurrenceType: recurrenceTypeSchema.nullable().optional(),
  missPolicy: missPolicySchema.optional(),
  labelIds: z.array(idSchema).optional(),
});

export const completeTaskInputSchema = z.object({
  id: idSchema,
  completedAt: timestampMsSchema,
  timezone: timezoneSchema,
  completeSubtasks: z.boolean().optional(),
});

export const tasksContract = {
  get: oc
    .route({ method: "GET", path: "/v1/tasks/{id}" })
    .input(z.object({ id: idSchema }))
    .output(taskDetailSchema),

  create: oc
    .route({ method: "POST", path: "/v1/tasks" })
    .input(createTaskInputSchema)
    .output(taskDetailSchema),

  update: oc
    .route({ method: "PATCH", path: "/v1/tasks/{id}" })
    .input(updateTaskInputSchema)
    .output(taskDetailSchema),

  move: oc
    .route({ method: "POST", path: "/v1/tasks/{id}/move" })
    .input(
      z.object({
        id: idSchema,
        projectId: idSchema.optional(),
        sectionId: idSchema.nullable().optional(),
        parentTaskId: idSchema.nullable().optional(),
        sortOrder: sortOrderSchema,
      }),
    )
    .output(taskSummarySchema),

  complete: oc
    .route({ method: "POST", path: "/v1/tasks/{id}/complete" })
    .input(completeTaskInputSchema)
    .output(taskCompletionResultSchema),

  reopen: oc
    .route({ method: "POST", path: "/v1/tasks/{id}/reopen" })
    .input(z.object({ id: idSchema }))
    .output(taskSummarySchema),

  wontDo: oc
    .route({ method: "POST", path: "/v1/tasks/{id}/wont-do" })
    .input(z.object({ id: idSchema }))
    .output(taskSummarySchema),

  delete: oc
    .route({ method: "DELETE", path: "/v1/tasks/{id}" })
    .input(z.object({ id: idSchema }))
    .output(okResponseSchema),

  restore: oc
    .route({ method: "POST", path: "/v1/tasks/{id}/restore" })
    .input(z.object({ id: idSchema }))
    .output(taskSummarySchema),
};

export const completionsContract = {
  undo: oc
    .route({ method: "DELETE", path: "/v1/task-completions/{completionId}" })
    .input(z.object({ completionId: idSchema }))
    .output(taskSummarySchema),
};
