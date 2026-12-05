import { expect, it } from "vitest";
import { developmentRecords } from "./development-records";
import type { DevelopmentDraft } from "./follow-up";

it("membuka ID siklus yang sama lintas bulan, termasuk sasaran lama", () => {
  const legacy = JSON.stringify(["individual", "gita", "2026-09"]);
  const second = JSON.stringify(["individual", "gita", "2026-09", "goal2"]);
  const draft: DevelopmentDraft = { goal: "Praktik", action: "Uji", evidence: "", reviewDate: "2026-09-28", competencyId: "", level: 2, target: 1 };
  const drafts = { [legacy]: draft, [second]: { ...draft, reviewDate: "2026-11-04" } };
  for (const month of ["2026-09", "2026-10", "2026-11"])
    expect(developmentRecords(drafts, month).map(row => row.planId)).toEqual([legacy, legacy]);
  expect(developmentRecords(drafts, "2026-12")).toEqual([]);
});
