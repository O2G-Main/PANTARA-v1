import { expect, it } from "vitest";
import { MEMBERS, TASKS } from "@/lib/demo/seed";
import { advanceDevelopment, createDevelopmentCycle, developmentCoverage, developmentKey, developmentRelation,
  developmentStatus, targetBelongsToMember, type DevelopmentCycles } from "./development-cycle";
import type { DevelopmentDraft } from "./follow-up";

const month = "2026-09";
const targetKey = developmentKey("division", '"Mutu"', month);
const [mentor, learner] = MEMBERS.slice(0, 2).map((member, index) => ({
  ...member, division: "Mutu", competencies: index === 0 ? [{ id: "e2e", level: 2 as const, source: "verifikasi" as const }] : [],
}));
const planKey = developmentKey("individual", learner.id, month);
const draft: DevelopmentDraft = { competencyId: "e2e", level: 2, target: 2, goal: "", action: "Praktik", evidence: "", reviewDate: "2026-10-15" };
const task = { ...TASKS[0], status: "selesai" as const, assignments: [{ memberId: learner.id, hours: 2 }] };
const at = "2026-09-29";
const cycle = createDevelopmentCycle("mutu-sep", draft, [mentor, learner]);
const initial = { target: { key: targetKey, cycleId: cycle.id }, events: [] };

it("hanya menambah cakupan setelah validasi dan tidak menghitung anggota dua kali", () => {
  const waiting = advanceDevelopment(initial, { kind: "requestAgreement", at }, [task]);
  expect(advanceDevelopment(waiting, { kind: "managerAgree", at, note: "Terlalu awal" }, [task])).toBe(waiting);
  const input = advanceDevelopment(waiting, { kind: "memberInput", at, note: "Butuh pendamping" }, [task]);
  const activate = advanceDevelopment(input, { kind: "managerAgree", at, note: "Praktik bersama" }, [task]);
  const submit = advanceDevelopment(activate, { kind: "submit", taskId: task.id, note: "Bukti praktik", at }, [task], 2);
  const returned = advanceDevelopment(submit, { kind: "return", note: "Lengkapi skenario", at }, [task], 2);
  expect(developmentStatus(returned)).toBe("returned");
  const review = advanceDevelopment(returned, { kind: "submit", taskId: task.id, note: "Skenario lengkap", at }, [task], 2);
  const coverage = (progress: typeof review) => developmentCoverage([mentor, learner, learner], month, cycle,
    { targets: { [targetKey]: cycle }, plans: { [planKey]: progress } }, { [targetKey]: draft });
  expect(coverage(review)).toEqual({ baseline: 1, contributions: 0, contributorIds: [], total: 1, projected: 2 });
  expect(advanceDevelopment(review, { kind: "validate", level: 1, at }, [task], 2)).toBe(review);
  expect(advanceDevelopment(review, { kind: "validate", level: 2, at }, [], 2)).toBe(review);
  const validated = advanceDevelopment(review, { kind: "validate", level: 2, at }, [task], 2);
  expect(coverage(validated)).toEqual({ baseline: 1, contributions: 1, contributorIds: [learner.id], total: 2, projected: 2 });
});

it("membedakan rencana mandiri dari tautan yang perlu ditinjau", () => {
  const state: DevelopmentCycles = { targets: { [targetKey]: cycle }, plans: {} };
  expect(developmentRelation(learner, month, undefined, state, {})).toBe("independent");
  expect(developmentRelation(learner, month, initial, state, {})).toBe("stale");
  expect(developmentRelation(learner, month, initial, state, { [targetKey]: draft })).toBe("linked");
  expect(developmentRelation({ ...learner, division: "Desain" }, month, initial, state, { [targetKey]: draft })).toBe("stale");
  expect(developmentRelation(learner, month, initial, state, { [targetKey]: { ...draft, level: 3 } })).toBe("stale");
});

it("menelusuri dua sasaran dalam satu siklus dan menghitung orang sekali", () => {
  const other = JSON.stringify(["individual", learner.id, month, "rotasi"]);
  const drafts = { [targetKey]: draft, [planKey]: draft, [other]: draft };
  const validated = { ...initial, events: [{ at, status: "validated" as const }] };
  const cycles = { targets: { [targetKey]: cycle }, plans: { [planKey]: validated, [other]: validated } };
  const report = developmentCoverage([mentor, learner], "2026-10", cycle, cycles, drafts);
  expect(report.contributorIds).toEqual([learner.id]);
  expect(report.projected).toBe(2);
  expect(report.total).toBe(2);
});

it("membekukan cakupan awal target baru dari karyawan terverifikasi", () => {
  const claimed = { ...learner, competencies: [{ id: "e2e", level: 3 as const, source: "klaim" as const }] };
  const contractor = { ...mentor, id: "freelancer", employmentType: "freelancer" as const };
  const people = [mentor, mentor, claimed, contractor];
  const newDraft = { ...draft, divisionPopulation: "employees" as const };
  expect(createDevelopmentCycle("new", newDraft, people).baseline).toEqual([mentor.id]);
  expect(createDevelopmentCycle("legacy", draft, people).baseline).toEqual([mentor.id, claimed.id, contractor.id]);
});

it("membatasi tautan baru pada target terbit yang aktif di divisi anggota", () => {
  expect(targetBelongsToMember(learner, targetKey, draft, "2026-10")).toBe(true);
  expect(targetBelongsToMember(learner, targetKey, draft, "2026-11")).toBe(false);
  expect(targetBelongsToMember(learner, targetKey, { ...draft, published: false }, month)).toBe(false);
  expect(targetBelongsToMember({ ...learner, division: "Finance" }, targetKey, draft, month)).toBe(false);
});

it("meninjau catatan praktik karier dan menyimpan riwayat pengembalian", () => {
  const active = { events: [{ at, status: "active" as const }] };
  const submit = { kind: "submitObservation" as const, at, observation: "Memimpin sesi penutupan bulanan." };
  expect(advanceDevelopment(active, submit, [])).toBe(active);
  const review = advanceDevelopment(active, submit, [], undefined, true);
  const returned = advanceDevelopment(review, { kind: "return", at, note: "Tambahkan umpan balik pendamping." }, [], undefined, true);
  const resubmitted = advanceDevelopment(returned, { ...submit, observation: "Memimpin sesi dengan umpan balik pendamping." }, [], undefined, true);
  const validated = advanceDevelopment(resubmitted, { kind: "validate", at }, [], undefined, true);
  expect(validated.events.map(event => event.status)).toEqual(["active", "review", "returned", "review", "validated"]);
  expect(validated.events.at(-1)?.observation).toBe("Memimpin sesi dengan umpan balik pendamping.");
  expect(validated.events[2].note).toBe("Tambahkan umpan balik pendamping.");
});
