import type { Level, Member, Task } from "@/lib/demo/types";

export interface ContractProfile {
  fixedTerm: boolean;
  endDate: string;
}

export interface ContractDraft {
  outcome: string;
  reason: string;
  evidence: string;
}

export interface DevelopmentDraft {
  kind?: "competency" | "career";
  divisionPopulation?: "employees";
  lead?: string;
  approach?: string;
  support?: string;
  published?: boolean;
  goal: string;
  evidence: string;
  action: string;
  reviewDate: string;
  competencyId: string;
  level: Level;
  target: number;
}

export interface HrFollowUps {
  contracts: Record<string, ContractProfile>;
  renewals: Record<string, ContractDraft>;
  development: Record<string, DevelopmentDraft>;
}

export const emptyFollowUps: HrFollowUps = { contracts: {}, renewals: {}, development: {} };

export function employmentKind(member: Member, profile?: ContractProfile) {
  if (member.employmentType === "freelancer") return "freelancer";
  return profile?.fixedTerm ? "contract" : "employee";
}

export const employmentLabels = { freelancer: "Freelancer", contract: "Karyawan kontrak", employee: "Karyawan" };

export function groupIdentity(member: Member, by: "team" | "division") {
  const division = member.division?.trim() || null;
  const divisionLabel = division ?? "Divisi belum diisi";
  if (by === "division") return { key: JSON.stringify(division), label: divisionLabel };

  const team = member.team?.trim() || null;
  return { key: JSON.stringify([division, team]), label: team ?? "Tim belum diisi", division: divisionLabel };
}

export function competencyCoverage(members: Member[], competencyId: string, level: Level) {
  return members.filter(member => member.competencies.some(skill => skill.id === competencyId && skill.level >= level)).length;
}

// Completion may be a date or timestamp. Compare calendar dates in the format used by the work history.
export function completedOnTime(task: Task) {
  return Boolean(task.completedAt && task.completedAt.slice(0, 10) <= task.dueDate.slice(0, 10));
}
