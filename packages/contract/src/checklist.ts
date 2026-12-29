import { oc } from "@orpc/contract";
import { z } from "zod";
import { checklistItemSchema, idSchema, okResponseSchema, sortOrderSchema } from "./schemas";

export const checklistContract = {
  create: oc
    .route({ method: "POST", path: "/v1/tasks/{taskId}/checklist" })
    .input(
      z.object({
        taskId: idSchema,
        id: idSchema.optional(),
        title: z.string().min(1).max(200),
      }),
    )
    .output(checklistItemSchema),

  update: oc
    .route({ method: "PATCH", path: "/v1/checklist/{id}" })
    .input(
      z.object({
        id: idSchema,
        title: z.string().min(1).max(200).optional(),
        isCompleted: z.boolean().optional(),
        sortOrder: sortOrderSchema.optional(),
      }),
    )
    .output(checklistItemSchema),

  delete: oc
    .route({ method: "DELETE", path: "/v1/checklist/{id}" })
    .input(z.object({ id: idSchema }))
    .output(okResponseSchema),
};
