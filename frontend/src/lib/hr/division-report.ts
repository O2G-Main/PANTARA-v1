import type { Member, Task } from "@/lib/demo/types";
import { completedOnTime, groupIdentity, type DevelopmentDraft } from "./follow-up";
import type { monthlyResults, statuses } from "./overview";

export type ReviewRows = ReturnType<typeof monthlyResults>;

export function reviewCounts(rows: ReviewRows) {
  const counts: Record<keyof typeof statuses, number> = { complete: 0, incomplete: 0, pending: 0 };
  for (const row of rows) counts[row.status]++;
  return counts;
}

export function finishedForPeople(tasks: Task[], people: Member[], month: string) {
  const ids = new Set(people.map(member => member.id));
  const unique = new Map<string, Task>();
  for (const task of tasks) {
    if (task.status === "selesai" && task.completedAt?.startsWith(month) &&
      task.assignments.some(assignment => ids.has(assignment.memberId))) unique.set(task.id, task);
  }
  return [...unique.values()].sort((a, b) => b.completedAt!.localeCompare(a.completedAt!) || a.title.localeCompare(b.title, "id"));
}

export function divisionComparison(rows: ReviewRows, tasks: Task[], month: string) {
  const groups = new Map<string, { key: string; label: string; rows: ReviewRows }>();
  for (const row of rows) {
    const { key, label } = groupIdentity(row.member, "division");
    const group = groups.get(key) ?? { key, label, rows: [] };
    group.rows.push(row);
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => b.rows.length - a.rows.length || a.label.localeCompare(b.label, "id")).map(group => {
    const finished = finishedForPeople(tasks, group.rows.map(row => row.member), month);
    const ontime = finished.filter(completedOnTime).length;
    return { ...group, reviews: reviewCounts(group.rows), tasks: { ontime, late: finished.length - ontime } };
  });
}

function tuple(value: string): unknown[] {
  try {
    const data: unknown = JSON.parse(value);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function teamChoices(people: Member[], divisionKey: string, month: string, drafts: Record<string, DevelopmentDraft>, selected: string): Record<string, string> {
  const teams = new Map(people.map(member => {
    const { key, label } = groupIdentity(member, "team");
    return [key, label];
  }));
  const saved = Object.keys(drafts).map(tuple).filter(([by, , period]) => by === "team" && period === month);
  for (const key of [selected, ...saved.map(([, key]) => key)]) {
    if (typeof key !== "string" || !key) continue;
    const parts = tuple(key);
    if (parts.length !== 2) continue;
    const [division, team] = parts;
    if (JSON.stringify(division) === divisionKey && (team === null || typeof team === "string"))
      teams.set(key, team ?? "Tim belum diisi");
  }
  return Object.fromEntries([["", "Semua tim"], ...[...teams].sort(([, a], [, b]) => a.localeCompare(b, "id"))]);
}
