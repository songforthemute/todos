import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { implement } from "@orpc/server";
import { healthContract } from "@todos/contract";
import { Hono } from "hono";

const os = implement({ health: healthContract });

const router = os.router({
  health: os.health.handler(() => ({
    status: "ok" as const,
    timestamp: Date.now(),
  })),
});

const openAPIHandler = new OpenAPIHandler(router);

export const app = new Hono();

app.all("/api/*", async (c, next) => {
  const { matched, response } = await openAPIHandler.handle(c.req.raw, {
    prefix: "/api",
  });

  if (matched) {
    return c.newResponse(response.body, response);
  }

  return next();
});

export default app;
