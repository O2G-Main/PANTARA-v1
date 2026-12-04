import type { Level, Member, Task } from "@/lib/demo/types";
import { groupIdentity, type DevelopmentDraft } from "./follow-up";

export const developmentStatuses = {
  draft: "Draf", active: "Berjalan", review: "Menunggu validasi",
  returned: "Perlu perbaikan", validated: "Tervalidasi",
} as const;
export type DevelopmentStatus = keyof typeof developmentStatuses;

export interface DevelopmentCycle {
  id: string;
  competencyId: string;
  level: Level;
  baseline: string[];
}

export interface DevelopmentEvent {
  status: DevelopmentStatus;
  at: string;
  taskId?: string;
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
  return { baseline: baseline.size, contributions: contributions.size, total: baseline.size + contributions.size };
}

export function developmentEvidence(tasks: Task[], memberId: string) {
  return tasks.filter(task => task.status === "selesai" && task.assignments.some(assignment => assignment.memberId === memberId));
}
