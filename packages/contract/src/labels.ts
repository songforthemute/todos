import { oc } from "@orpc/contract";
import { z } from "zod";
import { colorSchema, idSchema, labelSchema, okResponseSchema, taskSummarySchema } from "./schemas";

export const labelsContract = {
  list: oc
    .route({ method: "GET", path: "/v1/labels" })
    .output(z.object({ labels: z.array(labelSchema) })),

  tasks: oc
    .route({ method: "GET", path: "/v1/labels/{id}/tasks" })
    .input(z.object({ id: idSchema }))
    .output(z.object({ tasks: z.array(taskSummarySchema) })),

  create: oc
    .route({ method: "POST", path: "/v1/labels" })
    .input(
      z.object({
        id: idSchema.optional(),
        name: z.string().min(1).max(64),
        color: colorSchema.nullable().optional(),
      }),
    )
    .output(labelSchema),

  update: oc
    .route({ method: "PATCH", path: "/v1/labels/{id}" })
    .input(
      z.object({
        id: idSchema,
        name: z.string().min(1).max(64).optional(),
        color: colorSchema.nullable().optional(),
      }),
    )
    .output(labelSchema),

  delete: oc
    .route({ method: "DELETE", path: "/v1/labels/{id}" })
    .input(z.object({ id: idSchema }))
    .output(okResponseSchema),
};
