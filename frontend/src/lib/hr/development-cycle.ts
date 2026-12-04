import type { Level, Member, Task } from "@/lib/demo/types";
import { groupIdentity, type DevelopmentDraft } from "./follow-up";

export const developmentStatuses = {
  draft: "Draf", active: "Berjalan", review: "Menunggu validasi",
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
  status: DevelopmentStatus;
  at: string;
  taskId?: string;
  level?: Level;
  note?: string;
}

export interface DevelopmentProgress {
  target?: { key: string; cycleId: string };
  events: DevelopmentEvent[];
}

export interface DevelopmentCycles {
  targets: Record<string, DevelopmentCycle>;
  plans: Record<string, DevelopmentProgress>;
}

export const emptyDevelopmentCycles: DevelopmentCycles = { targets: {}, plans: {} };
export const developmentKey = (scope: "division" | "individual", id: string, month: string) => JSON.stringify([scope, id, month]);
export const developmentStatus = (progress?: DevelopmentProgress) => progress?.events.at(-1)?.status ?? "draft";
export const cycleMatches = (cycle: DevelopmentCycle, draft: DevelopmentDraft) =>
  cycle.competencyId === draft.competencyId && cycle.level === draft.level;

export function createDevelopmentCycle(id: string, draft: DevelopmentDraft, people: Member[]): DevelopmentCycle {
  return {
    id, competencyId: draft.competencyId, level: draft.level,
    baseline: [...new Set(people.filter(member =>
      member.competencies.some(skill => skill.id === draft.competencyId && skill.level >= draft.level),
    ).map(member => member.id))],
  };
}

export function developmentRelation(member: Member, month: string, progress: DevelopmentProgress | undefined,
  cycles: DevelopmentCycles, drafts: Record<string, DevelopmentDraft>) {
  const target = progress?.target;
  if (!target) return "independent";
  const currentKey = developmentKey("division", groupIdentity(member, "division").key, month);
  const draft = drafts[target.key];
  const cycle = cycles.targets[target.key];
  return target.key === currentKey && draft && cycle?.id === target.cycleId && cycleMatches(cycle, draft)
    ? "linked" : "stale";
}

export function developmentCoverage(people: Member[], month: string, cycle: DevelopmentCycle,
  cycles: DevelopmentCycles, drafts: Record<string, DevelopmentDraft>) {
  const baseline = new Set(cycle.baseline);
  const contributions = new Set(people.flatMap(member => {
    const progress = cycles.plans[developmentKey("individual", member.id, month)];
    return !baseline.has(member.id) && progress?.target?.cycleId === cycle.id &&
      developmentRelation(member, month, progress, cycles, drafts) === "linked" &&
      developmentStatus(progress) === "validated" ? [member.id] : [];
  }));
  return { baseline: baseline.size, contributions: contributions.size, contributorIds: [...contributions], total: baseline.size + contributions.size };
}

export function developmentEvidence(tasks: Task[], memberId: string) {
  return tasks.filter(task => task.status === "selesai" && task.assignments.some(assignment => assignment.memberId === memberId));
}

export type DevelopmentAction =
  | { kind: "start"; at: string }
  | { kind: "submit"; at: string; taskId: string; note: string }
  | { kind: "return"; at: string; note: string }
  | { kind: "validate"; at: string; level?: Level };

export function advanceDevelopment(progress: DevelopmentProgress, action: DevelopmentAction, evidence: Task[], minimum?: Level) {
  const current = progress.events.at(-1);
  const status = developmentStatus(progress);
  let next: DevelopmentEvent;
  switch (action.kind) {
    case "start":
      if (status !== "draft") return progress;
      next = { status: "active", at: action.at };
      break;
    case "submit":
      if ((status !== "active" && status !== "returned") || !action.note.trim() ||
          !evidence.some(task => task.id === action.taskId)) return progress;
      next = { status: "review", at: action.at, taskId: action.taskId, note: action.note.trim() };
      break;
    case "return":
      if (status !== "review" || !action.note.trim()) return progress;
      next = { status: "returned", at: action.at, taskId: current?.taskId, note: action.note.trim() };
      break;
    case "validate":
      if (status !== "review" || !evidence.some(task => task.id === current?.taskId) ||
          (minimum !== undefined && (action.level === undefined || ![1, 2, 3].includes(action.level) || action.level < minimum))) return progress;
      next = { status: "validated", at: action.at, taskId: current?.taskId, level: action.level };
      break;
  }
  return { ...progress, events: [...progress.events, next] };
}
