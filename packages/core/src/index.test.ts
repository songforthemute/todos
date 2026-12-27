import { describe, expect, it } from "vitest";
import { MAX_SUBTASK_DEPTH } from "./index";

describe("@todos/core", () => {
  it("exports domain constants", () => {
    expect(MAX_SUBTASK_DEPTH).toBe(2);
  });
});
