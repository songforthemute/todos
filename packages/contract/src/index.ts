import { oc } from "@orpc/contract";
import { z } from "zod";

export const healthContract = oc.route({ method: "GET", path: "/v1/health" }).output(
  z.object({
    status: z.literal("ok"),
    timestamp: z.number(),
  }),
);

export const apiContract = {
  health: healthContract,
};
