import { describe, expect, it } from "vitest";
import type { Competency, Member, Task } from "@/lib/demo/types";
import { TASKS } from "@/lib/demo/seed";
import { atRiskCompetencies, competencyUsage } from "./skills";

const member = (id: string, competencies: Member["competencies"]): Member => ({
  id, name: id, initials: id.slice(0, 2).toUpperCase(), role: "Pengembang", email: `${id}@contoh.id`, availableHours: 32,
  leaveDates: [], weeklyLimit: 40, competencies, prefers: [], avoids: [], access: "anggota",
});
const catalog: Competency[] = [
  { id: "api", name: "Backend API", category: "Backend" },
  { id: "data", name: "Arsitektur data", category: "Data" },
  { id: "qa", name: "QA testing", category: "QA" },
];
const team = [
  member("ayu", [{ id: "api", level: 3, source: "verifikasi" }, { id: "data", level: 3, source: "verifikasi" }]),
  member("bima", [{ id: "api", level: 2, source: "riwayat" }, { id: "data", level: 1, source: "klaim" }]),
];

describe("competency catalog usage", () => {
  it("counts task references once and separates active work from draft and completed work", () => {
    const task: Task = { ...TASKS[0], status: "belum", competencyIds: ["api"], dna: { ...TASKS[0].dna!, requirements: [{ competencyId: "api", level: 1, p: 1, quote: "Kebutuhan API" }] } };
    const draft = { ...task, id: "draft", status: "draf" as const };
    const done = { ...task, id: "done", status: "selesai" as const };
    const usage = competencyUsage("api", team, [task, draft, done]);
    expect(usage.holders.map(member => member.id)).toEqual(["ayu", "bima"]);
    expect(usage.activeTasks.map(item => item.id)).toEqual([task.id]);
    expect(usage.canDelete).toBe(false);
    expect(competencyUsage("api", [], [done]).canDelete).toBe(false);
    expect(competencyUsage("api", [], [draft]).canDelete).toBe(false);
  });
  it("keeps level-zero profile references for deletion protection without counting them as skill holders", () => {
    const people = [member("new", [{ id: "api", level: 0, source: "klaim" }])];
    expect(competencyUsage("api", people, [])).toEqual({ holders: [], activeTasks: [], canDelete: false });
    expect(competencyUsage("qa", [{ ...people[0], prefers: ["qa"] }], []).canDelete).toBe(false);
    expect(competencyUsage("qa", [{ ...people[0], avoids: ["qa"] }], []).canDelete).toBe(false);
    expect(competencyUsage("unused", people, [])).toEqual({ holders: [], activeTasks: [], canDelete: true });
  });
});

describe("atRiskCompetencies", () => {
  it("menandai kompetensi yang hanya dikuasai satu orang di level Mandiri ke atas", () => {
    expect(atRiskCompetencies(catalog, team).find(r => r.competency.id === "data")?.holders.map(m => m.id)).toEqual(["ayu"]);
  });

  it("menandai kompetensi yang belum dikuasai siapa pun di level Mandiri", () => {
    expect(atRiskCompetencies(catalog, team).find(r => r.competency.id === "qa")?.holders).toEqual([]);
  });

  it("tidak menandai kompetensi yang dikuasai dua orang atau lebih", () => {
    expect(atRiskCompetencies(catalog, team).some(r => r.competency.id === "api")).toBe(false);
  });

  it("mengurutkan yang belum dikuasai siapa pun lebih dulu", () => {
    expect(atRiskCompetencies(catalog, team).map(r => r.competency.id)).toEqual(["qa", "data"]);
  });
});
