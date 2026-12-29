import { oc } from "@orpc/contract";
import { z } from "zod";
import { checklistContract } from "./checklist";
import { labelsContract } from "./labels";
import { projectsContract, sectionsContract } from "./projects";
import { completionsContract, tasksContract } from "./tasks";
import { viewsContract } from "./views";

export * from "./checklist";
export * from "./labels";
export * from "./projects";
export * from "./schemas";
export * from "./tasks";
export * from "./views";

export const healthContract = oc.route({ method: "GET", path: "/v1/health" }).output(
  z.object({
    status: z.literal("ok"),
    timestamp: z.number(),
  }),
);

export const apiContract = {
  health: healthContract,
  views: viewsContract,
  projects: projectsContract,
  sections: sectionsContract,
  tasks: tasksContract,
  completions: completionsContract,
  checklist: checklistContract,
  labels: labelsContract,
};
