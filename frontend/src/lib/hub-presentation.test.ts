import { expect, it } from "vitest";
import { activityDay } from "./hub-presentation";

it("groups activity dates at midnight in Jakarta", () => {
  expect(activityDay("2026-09-28T16:59:59Z")).toBe("2026-09-28");
  expect(activityDay("2026-09-28T17:00:00Z")).toBe("2026-09-29");
});
