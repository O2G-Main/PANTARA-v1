import type { Level, Member, Task } from "@/lib/demo/types";
import { groupIdentity, type DevelopmentDraft } from "./follow-up";

import { recordIdentity } from "./development-records";

export const developmentStatuses = {
  draft: "Draf", agreement: "Menunggu masukan anggota", manager: "Menunggu kesepakatan manajer", active: "Berjalan", review: "Menunggu validasi",
  returned: "Perlu perbaikan", validated: "Tervalidasi",
} as const;
type DevelopmentStatus = keyof typeof developmentStatuses;

export interface DevelopmentCycle {
  id: string;
  competencyId: string;
  level: Level;
  baseline: string[];
}

interface DevelopmentEvent {
  actor?: string;
  status: DevelopmentStatus;
  at: string;
  taskId?: string;
  observation?: string;
  level?: Level;
  note?: string;
}

export interface DevelopmentProgress {
  target?: { key: string; cycleId: string };
  events: DevelopmentEvent[];
}

export interface DevelopmentCycles {
  decisions?: Record<string, { at: string; draft: DevelopmentDraft; targetKey?: string; submitted: boolean }[]>;
  targets: Record<string, DevelopmentCycle>;
  priorTargets?: Record<string, DevelopmentCycle[]>;
  plans: Record<string, DevelopmentProgress>;
}

export const emptyDevelopmentCycles: DevelopmentCycles = { targets: {}, plans: {} };
export const developmentKey = (scope: "division" | "individual", id: string, month: string) => JSON.stringify([scope, id, month]);
export const developmentStatus = (progress?: DevelopmentProgress) => progress?.events.at(-1)?.status ?? "draft";
export const cycleMatches = (cycle: DevelopmentCycle, draft: DevelopmentDraft) =>
  cycle.competencyId === draft.competencyId && cycle.level === draft.level;

export function divisionEmployees(people: Member[]) {
  return people.filter(person => person.employmentType !== "freelancer");
}

export function validDevelopmentLevel(level: number): level is 1 | 2 | 3 {
  return level === 1 || level === 2 || level === 3;
}

export function divisionBaseline(draft: DevelopmentDraft, people: Member[]) {
  const employeesOnly = draft.divisionPopulation === "employees";
  const scope = employeesOnly ? divisionEmployees(people) : people;
  return [...new Set(scope.filter(member => member.competencies.some(skill =>
    skill.id === draft.competencyId && skill.level >= draft.level && (!employeesOnly || skill.source === "verifikasi"),
  )).map(member => member.id))];
}

export function targetBelongsToMember(member: Member, key: string, draft: DevelopmentDraft | undefined, month: string) {
  const identity = recordIdentity(key);
  const division = groupIdentity(member, "division").key;
  return member.employmentType !== "freelancer" && division !== "null" && identity?.scope === "division" &&
    identity.owner === division && identity.start <= month && !!draft?.competencyId && draft.published !== false &&
    month <= (draft.reviewDate.slice(0, 7) || identity.start);
}

export function createDevelopmentCycle(id: string, draft: DevelopmentDraft, people: Member[]): DevelopmentCycle {
  return {
    id, competencyId: draft.competencyId, level: draft.level,
    baseline: divisionBaseline(draft, people),
  };
}

export function developmentRelation(member: Member, month: string, progress: DevelopmentProgress | undefined,
  cycles: DevelopmentCycles, drafts: Record<string, DevelopmentDraft>) {
  const target = progress?.target;
  if (!target) return "independent";
  const identity = recordIdentity(target.key);
  const draft = drafts[target.key];
  const cycle = cycles.targets[target.key];
  return identity?.scope === "division" && identity.owner === groupIdentity(member, "division").key && identity.start <= month && draft && cycle?.id === target.cycleId && cycleMatches(cycle, draft)
    ? "linked" : "stale";
}

export function developmentCoverage(people: Member[], month: string, cycle: DevelopmentCycle,
  cycles: DevelopmentCycles, drafts: Record<string, DevelopmentDraft>) {
  const baseline = new Set(cycle.baseline);
  const byId = new Map(divisionEmployees(people).map(person => [person.id, person]));
  const contributions = new Set<string>();
  const projected = new Set(baseline);
  for (const [key, progress] of Object.entries(cycles.plans)) {
    const identity = recordIdentity(key);
    if (identity?.scope !== "individual" || identity.start > month || progress.target?.cycleId !== cycle.id) continue;
    const member = byId.get(identity.owner);
    if (!member || baseline.has(member.id) || developmentRelation(member, month, progress, cycles, drafts) !== "linked") continue;
    projected.add(member.id);
    if (developmentStatus(progress) === "validated") contributions.add(member.id);
  }
  return { baseline: baseline.size, contributions: contributions.size, contributorIds: [...contributions],
    total: baseline.size + contributions.size, projected: projected.size };
}

export function developmentEvidence(tasks: Task[], memberId: string) {
  return tasks.filter(task => task.status === "selesai" && task.assignments.some(assignment => assignment.memberId === memberId));
}

export type DevelopmentAction =
  | { kind: "requestAgreement"; at: string }
  | { kind: "memberInput" | "managerAgree"; at: string; note: string }
  | { kind: "submit"; at: string; taskId: string; note: string }
  | { kind: "submitObservation"; at: string; observation: string }
  | { kind: "return"; at: string; note: string }
  | { kind: "validate"; at: string; level?: Level };

export function advanceDevelopment(progress: DevelopmentProgress, action: DevelopmentAction, evidence: Task[], minimum?: Level, allowObservation = false) {
  const current = progress.events.at(-1);
  const status = developmentStatus(progress);
  let next: DevelopmentEvent;
  switch (action.kind) {
    case "requestAgreement":
      if (status !== "draft") return progress;
      next = { status: "agreement", at: action.at };
      break;
    case "memberInput":
      if (status !== "agreement" || !action.note.trim()) return progress;
      next = { status: "manager", at: action.at, note: action.note.trim() };
      break;
    case "managerAgree":
      if (status !== "manager" || !action.note.trim()) return progress;
      next = { status: "active", at: action.at, note: action.note.trim() };
      break;
    case "submit":
      if ((status !== "active" && status !== "returned") || !action.note.trim() ||
          !evidence.some(task => task.id === action.taskId)) return progress;
      next = { status: "review", at: action.at, taskId: action.taskId, note: action.note.trim() };
      break;
    case "submitObservation":
      if (!allowObservation || (status !== "active" && status !== "returned") || !action.observation.trim() ||
          action.observation.length > 500) return progress;
      next = { status: "review", at: action.at, observation: action.observation.trim() };
      break;
    case "return":
      if (status !== "review" || !action.note.trim()) return progress;
      next = { status: "returned", at: action.at, taskId: current?.taskId, observation: current?.observation, note: action.note.trim() };
      break;
    case "validate":
      if (status !== "review" || !(evidence.some(task => task.id === current?.taskId) || (allowObservation && current?.observation)) ||
          (minimum !== undefined && (action.level === undefined || !validDevelopmentLevel(action.level) || action.level < minimum))) return progress;
      next = { status: "validated", at: action.at, taskId: current?.taskId, observation: current?.observation, level: action.level };
      break;
  }
  const actor = action.kind === "requestAgreement" ? "HR" : action.kind === "memberInput" || action.kind === "submit" || action.kind === "submitObservation" ? "Anggota (simulasi)" : "Manajer (simulasi)";
  return { ...progress, events: [...progress.events, { ...next, actor }] };
}
