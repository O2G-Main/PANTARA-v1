import { expect, it } from "vitest";
import { MEMBERS, TASKS } from "@/lib/demo/seed";
import { monthlyResults } from "./overview";
import { divisionComparison, finishedForPeople, teamChoices } from "./division-report";
import type { DevelopmentDraft } from "./follow-up";

const people = [0, 1, 2].map((index) => ({ ...MEMBERS[index], division: index === 2 ? "Desain" : "Teknis" }));
const rows = monthlyResults(people, [], "2026-09");
const task = { ...TASKS[0], status: "selesai" as const, completedAt: "2026-09-15", dueDate: "2026-09-15", assignments: people.map(person => ({ memberId: person.id, hours: 2 })) };

it("counts a shared task once per division and once across the selected cohort", () => {
  const tasks = [task, task, { ...task, id: "previous", completedAt: "2026-08-30" }];
  expect(divisionComparison(rows, tasks, "2026-09").map(group => [group.label, group.reviews.pending, group.tasks.ontime])).toEqual([["Teknis", 2, 1], ["Desain", 1, 1]]);
  expect(finishedForPeople(tasks, people, "2026-09")).toEqual([task]);
  expect(divisionComparison([rows[2]], tasks, "2026-09")).toHaveLength(1);
  expect(finishedForPeople(tasks, [], "2026-09")).toEqual([]);
});

it("keeps a saved team accessible even after people move, scoped by division and month", () => {
  const teamKey = JSON.stringify(["Teknis", null]);
  const draft: DevelopmentDraft = { goal: "", evidence: "", action: "Pelatihan", reviewDate: "2026-10-01", competencyId: "qa", level: 2, target: 2 };
  const drafts = { [JSON.stringify(["team", teamKey, "2026-09"])]: draft };
  expect(teamChoices([], JSON.stringify("Teknis"), "2026-09", drafts, "")[teamKey]).toBe("Tim belum diisi");
  expect(teamChoices([], JSON.stringify("Desain"), "2026-09", drafts, teamKey)[teamKey]).toBeUndefined();
  expect(teamChoices([], JSON.stringify("Teknis"), "2026-08", drafts, "")[teamKey]).toBeUndefined();
});
