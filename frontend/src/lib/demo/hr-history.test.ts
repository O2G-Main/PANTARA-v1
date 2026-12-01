import { expect, it } from "vitest";
import { allocatedHours, DEFAULT_SETTINGS } from "@/lib/engine/score";
import { competencyCoverage, emptyFollowUps, type DevelopmentDraft } from "@/lib/hr/follow-up";
import { monthlyResults } from "@/lib/hr/overview";
import { automaticPerformance } from "@/lib/hr/performance";
import { completeHrDemoHistory } from "./hr-history";
import { COMPETENCIES, MEMBERS, PROJECTS, TASKS } from "./seed";
import type { DemoState } from "./store";
import type { PerformanceReview } from "./types";

const base: DemoState = {
  tasks: TASKS, members: MEMBERS, projects: PROJECTS, competencies: COMPETENCIES,
  decisions: [], settings: DEFAULT_SETTINGS, flowStart: {}, readNotifications: [],
};

it("uses one shared placement and evidence-backed snapshots for the mock workspace", () => {
  const state = completeHrDemoHistory(base);
  expect(state.members).toHaveLength(20);
  expect(state.members.every(member => member.team && member.division)).toBe(true);
  expect(state.departments?.map(department => department.name).sort()).toEqual(["Desain", "Mutu", "Operasi", "Teknis"]);
  for (const member of state.members) {
    expect(allocatedHours(member.id, state.tasks)).toBe(allocatedHours(member.id, base.tasks));
  }
  const reviews = state.performanceReviews!;
  expect(new Set(reviews.map(review => review.period))).toEqual(new Set(["2026-07", "2026-08", "2026-09"]));
  for (const review of reviews) {
    const automatic = automaticPerformance(state.tasks, review.memberId, review.period);
    expect(review.automaticScore).toBe(automatic.score);
    expect(review.onTimeScore).toBe(automatic.onTime);
    expect(review.qualityScore).toBe(automatic.quality);
  }
  expect(new Set(monthlyResults(state.members, reviews, "2026-09").map(row => row.status))).toEqual(new Set(["complete", "pending", "incomplete"]));
  const targets = Object.entries(state.hrFollowUps!.development).map(([key, draft]) => {
    const [, divisionKey] = JSON.parse(key);
    const people = state.members.filter(member => JSON.stringify(member.division) === divisionKey);
    return competencyCoverage(people, draft.competencyId, draft.level) >= draft.target;
  });
  expect(new Set(targets)).toEqual(new Set([true, false]));
});

it("enriches a legacy session once and preserves edits, including drafts for the former empty team", () => {
  const key = JSON.stringify(["team", JSON.stringify(["Teknis", null]), "2026-09"]);
  const draft: DevelopmentDraft = { goal: "Ulasan HR", action: "", level: 2, competencyId: "sql", target: 2, reviewDate: "", evidence: "" };
  const review: PerformanceReview = {
    id: "saved", memberId: "ayu", period: "2026-09", author: "Manajer", note: "Catatan saya",
    criteria: [], automaticWeight: 50, automaticScore: null, onTimeScore: null, qualityScore: null,
  };
  const editedTask = { ...TASKS[0], id: "HR-2026-07-ayu", title: "Judul saya" };
  const state = completeHrDemoHistory({
    ...base, members: base.members.map(member => member.id === "ayu" ? { ...member, division: "Layanan", team: "Nasabah" } : { ...member, team: undefined }),
    tasks: [...TASKS, editedTask], performanceReviews: [review],
    hrFollowUps: { ...emptyFollowUps, contracts: { putri: { fixedTerm: false, endDate: "" } }, development: { [key]: draft } },
  });
  expect(state.members.find(member => member.id === "ayu")).toMatchObject({ division: "Layanan", team: "Nasabah" });
  expect(state.members.find(member => member.id === "hana")).toMatchObject({ division: "Desain", team: "Produk" });
  expect(state.performanceReviews?.filter(item => item.period === review.period && item.memberId === review.memberId)).toEqual([review]);
  expect(state.tasks.filter(task => task.id === editedTask.id)).toEqual([editedTask]);
  expect(state.hrFollowUps?.contracts.putri.fixedTerm).toBe(false);
  expect(state.hrFollowUps?.development[key]).toBe(draft);
  expect(completeHrDemoHistory(state)).toBe(state);
});
