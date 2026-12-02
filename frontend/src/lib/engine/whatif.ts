import { capacityBreakdown } from "./work-capacity";
import type { Assignment, Member, Task } from "@/lib/demo/types";
import { shortDate } from "@/lib/format";
import { allocatedHours, nearbyDeadlines } from "./score";

export type Tone = "ok" | "warn" | "crit";

interface SimRow {
  member: Member;
  before: number;
  after: number;
  available: number;
  added: number;
}

interface Conflict { tone: Tone; text: string }

export function utilTone(util: number, overloadAt = 0.85): Tone {
  return util >= 1 ? "crit" : util >= overloadAt ? "warn" : "ok";
}

/** Simulasi what-if: akibat skenario penugasan ke beban tim, tanpa mengubah data. */
export function simulate(task: Task, scenario: Assignment[], members: Member[], tasks: Task[], overloadAt = 0.85, reserveRatio = 0) {
  const rows: SimRow[] = members
    .filter(m => m.availableHours !== null)
    .map(m => {
      const available = task.priority === "tinggi" ? m.availableHours as number : (m.availableHours as number) - capacityBreakdown(m, 0, reserveRatio).reserve;
      const before = allocatedHours(m.id, tasks);
      const released = task.pendingHandover ? task.assignments.filter(assignment => assignment.memberId === m.id).reduce((sum, assignment) => sum + assignment.hours, 0) : 0;
      const added = scenario.filter(s => s.memberId === m.id).reduce((s, a) => s + a.hours, 0);
      return { member: m, before, after: before - released + added, available, added: added - released };
    });
  const conflicts: Conflict[] = [];
  for (const s of scenario) {
    const row = rows.find(r => r.member.id === s.memberId);
    if (!row) continue;
    const util = row.available ? row.after / row.available : row.after ? 1 : 0;
    const name = row.member.name.split(" ")[0];
    if (util >= 1) conflicts.push({ tone: "crit", text: `${name} jadi ${Math.round(util * 100)}% (${row.after}/${row.available} jam), melebihi kapasitas periode ini` });
    else if (util >= overloadAt) conflicts.push({ tone: "warn", text: `${name} jadi ${Math.round(util * 100)}%, mendekati penuh` });
    for (const t of nearbyDeadlines(s.memberId, task.dueDate, tasks, task.id)) {
      conflicts.push({ tone: "warn", text: `${name} juga memegang "${t.title}" yang tenggatnya berdekatan` });
    }
  }
  for (const dep of task.dna?.dependencies ?? []) {
    const depTask = tasks.find(t => t.id === dep.taskId);
    if (depTask && depTask.status !== "selesai") {
      conflicts.push({ tone: "warn", text: `Bergantung pada "${depTask.title}" yang belum selesai (tenggat ${shortDate(depTask.dueDate)})` });
    }
  }
  const peak = (key: "before" | "after") => Math.max(0, ...rows.map(r => r.available ? r[key] / r.available : r[key] ? 1 : 0));
  const total = (key: "before" | "after") => rows.reduce((s, r) => s + r[key], 0);
  const capacity = rows.reduce((s, r) => s + r.available, 0);
  return {
    rows,
    conflicts,
    peakBefore: peak("before"),
    peakAfter: peak("after"),
    teamBefore: (capacity ? total("before") / capacity : 0),
    teamAfter: (capacity ? total("after") / capacity : 0),
  };
}

