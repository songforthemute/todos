import { oc } from "@orpc/contract";
import { z } from "zod";
import {
  idSchema,
  projectViewSchema,
  taskSummarySchema,
  timestampMsSchema,
  timezoneSchema,
  todayViewSchema,
  upcomingViewSchema,
} from "./schemas";

export const viewsContract = {
  today: oc
    .route({ method: "GET", path: "/v1/views/today" })
    .input(
      z.object({
        now: timestampMsSchema,
        timezone: timezoneSchema,
      }),
    )
    .output(todayViewSchema),

  upcoming: oc
    .route({ method: "GET", path: "/v1/views/upcoming" })
    .input(
      z.object({
        from: timestampMsSchema,
        days: z.number().int().min(1).max(90).default(14),
        timezone: timezoneSchema,
      }),
    )
    .output(upcomingViewSchema),

  inbox: oc
    .route({ method: "GET", path: "/v1/views/inbox" })
    .output(z.object({ tasks: z.array(taskSummarySchema) })),

  project: oc
    .route({ method: "GET", path: "/v1/views/projects/{projectId}" })
    .input(z.object({ projectId: idSchema }))
    .output(projectViewSchema),
};
