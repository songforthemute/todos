import { describe, expect, it } from "vitest";
import { MAX_SUBTASK_DEPTH } from "./index";

describe("@todos/core", () => {
  it("도메인 상수를 정상적으로 export한다", () => {
    expect(MAX_SUBTASK_DEPTH).toBe(2);
  });
});
