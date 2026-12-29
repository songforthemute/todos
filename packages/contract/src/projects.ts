import { oc } from "@orpc/contract";
import { z } from "zod";
import {
  colorSchema,
  idSchema,
  okResponseSchema,
  projectSchema,
  sectionSchema,
  sortOrderSchema,
} from "./schemas";

export const projectsContract = {
  list: oc
    .route({ method: "GET", path: "/v1/projects" })
    .output(z.object({ projects: z.array(projectSchema) })),

  create: oc
    .route({ method: "POST", path: "/v1/projects" })
    .input(
      z.object({
        id: idSchema.optional(),
        name: z.string().min(1).max(100),
        color: colorSchema.nullable().optional(),
        icon: z.string().min(1).max(32).nullable().optional(),
      }),
    )
    .output(projectSchema),

  update: oc
    .route({ method: "PATCH", path: "/v1/projects/{id}" })
    .input(
      z.object({
        id: idSchema,
        name: z.string().min(1).max(100).optional(),
        color: colorSchema.nullable().optional(),
        icon: z.string().min(1).max(32).nullable().optional(),
      }),
    )
    .output(projectSchema),

  archive: oc
    .route({ method: "POST", path: "/v1/projects/{id}/archive" })
    .input(z.object({ id: idSchema }))
    .output(projectSchema),

  reorder: oc
    .route({ method: "PATCH", path: "/v1/projects/reorder" })
    .input(
      z.object({
        projectId: idSchema,
        sortOrder: sortOrderSchema,
      }),
    )
    .output(projectSchema),

  delete: oc
    .route({ method: "DELETE", path: "/v1/projects/{id}" })
    .input(z.object({ id: idSchema }))
    .output(okResponseSchema),
};

export const sectionsContract = {
  create: oc
    .route({ method: "POST", path: "/v1/projects/{projectId}/sections" })
    .input(
      z.object({
        projectId: idSchema,
        id: idSchema.optional(),
        name: z.string().min(1).max(100),
      }),
    )
    .output(sectionSchema),

  update: oc
    .route({ method: "PATCH", path: "/v1/sections/{id}" })
    .input(
      z.object({
        id: idSchema,
        name: z.string().min(1).max(100),
      }),
    )
    .output(sectionSchema),

  reorder: oc
    .route({ method: "PATCH", path: "/v1/sections/reorder" })
    .input(
      z.object({
        sectionId: idSchema,
        sortOrder: sortOrderSchema,
      }),
    )
    .output(sectionSchema),

  delete: oc
    .route({ method: "DELETE", path: "/v1/sections/{id}" })
    .input(z.object({ id: idSchema }))
    .output(okResponseSchema),
};
