import { expect, it } from "vitest";
import { MEMBERS, TASKS } from "@/lib/demo/seed";
import { competencyCoverage, completedOnTime, employmentKind, groupIdentity } from "./follow-up";

it("keeps identically named teams in distinct divisions", () => {
  const employee = { ...MEMBERS[0], team: "Operasi", division: "Utara" };
  const colleague = { ...employee, division: "Selatan" };
  expect(groupIdentity(employee, "team").key).not.toBe(groupIdentity(colleague, "team").key);
  expect(groupIdentity(employee, "team").key).toBe(groupIdentity({ ...employee, division: " Utara " }, "team").key);
});

it("recognizes contract employees without changing the underlying employment type", () => {
  const employee = { ...MEMBERS[0], employmentType: "karyawan" as const };
  expect(employmentKind(employee)).toBe("employee");
  expect(employmentKind(employee, { fixedTerm: true, endDate: "" })).toBe("contract");
  expect(employmentKind({ ...employee, employmentType: "freelancer" })).toBe("freelancer");
});

it("counts people once above the competency threshold and excludes missing skills", () => {
  const member = { ...MEMBERS[0], competencies: [{ id: "qa", level: 2 as const, source: "verifikasi" as const }] };
  expect(competencyCoverage([member, { ...member, competencies: [] }], "qa", 2)).toBe(1);
  expect(competencyCoverage([member], "qa", 3)).toBe(0);
});

it("counts a same-day completion timestamp and excludes missing dates", () => {
  const task = { ...TASKS[0], dueDate: "2026-12-01" };
  expect(completedOnTime({ ...task, completedAt: "2026-12-01T10:00:00Z" })).toBe(true);
  expect(completedOnTime({ ...task, completedAt: undefined })).toBe(false);
});
