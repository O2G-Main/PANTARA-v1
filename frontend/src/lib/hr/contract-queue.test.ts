import { expect, it } from "vitest";
import { MEMBERS } from "@/lib/demo/seed";
import { contractDeadline, contractQueue } from "./contract-queue";

it.each([
  ["2026-12-03", "overdue"], ["2026-12-04", "soon"], ["2027-01-03", "soon"],
  ["2027-01-04", ""], ["2026-02-30", "undated"], ["", "undated"],
])("mengelompokkan tanggal kontrak %s", (endDate, expected) => {
  expect(contractDeadline(endDate, "2026-12-04")).toBe(expected);
});

it("mengurutkan kontrak bertanggal sebelum tanpa tanggal dan melewati karyawan tetap", () => {
  const members = MEMBERS.slice(0, 3).map((member, index) => ({ member: {
    ...member, employmentType: index === 0 ? "freelancer" as const : "karyawan" as const,
  } }));
  const profiles = { [members[1].member.id]: { fixedTerm: true, endDate: "2026-12-15" } };
  expect(contractQueue(members, profiles, "2026-12-04").map(item => item.row)).toEqual([members[1], members[0]]);
});
