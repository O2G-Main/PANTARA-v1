import { expect, it } from "vitest";
import { monthsEnding } from "./trend";

it("keeps all six calendar months in order across the year boundary", () => {
  expect(monthsEnding("2027-02")).toEqual([
    "2026-09", "2026-10", "2026-11", "2026-12", "2027-01", "2027-02",
  ]);
});
