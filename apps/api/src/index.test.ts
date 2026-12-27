import { describe, expect, it } from "vitest";
import { app } from "./index";

describe("@todos/api", () => {
  it("GET /api/v1/health 요청에 200 ok 응답을 반환한다", async () => {
    const res = await app.request("/api/v1/health");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; timestamp: number };
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("number");
  });
});
