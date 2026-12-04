import type { Member, Task } from "./demo/types";
import { workdays } from "./engine/capacity";

export type LoadState = "available" | "near" | "over" | "unavailable" | "unknown";
const active = (task: Task) => !task.isContainer && !task.proposal && (task.status === "berjalan" || task.status === "menunggu");

/** Remaining work spread over working days, as in the existing planning projection. No ranking changes. */
export function workloadRows(members: Member[], tasks: Task[], period: { start: string; end: string }, today: string, reserveRatio = 0) {
  const start = period.start > today ? period.start : today;
  const periodDays = workdays(start, period.end);
  return members.map(member => {
    const leaveDays = periodDays.filter(day => member.leaveDates.includes(day));
    const days = periodDays.filter(day => !member.leaveDates.includes(day));
    const capacity = member.availableHours === null ? null : member.availableHours / 5 * days.length;
    const ownTasks = tasks.filter(task => active(task) && (task.assignments.some(assignment => assignment.memberId === member.id) || task.supportAssignments?.some(a => a.memberId === member.id && !a.completedAt)));
    const planned = ownTasks.reduce((sum, task) => {
      const total = task.assignments.reduce((n, assignment) => n + assignment.hours, 0);
      const own = task.assignments.filter(assignment => assignment.memberId === member.id).reduce((n, assignment) => n + assignment.hours, 0);
      const scheduleStart = task.startDate && task.startDate > today ? task.startDate : today;
      const schedule = workdays(scheduleStart, task.dueDate < scheduleStart ? scheduleStart : task.dueDate);
      const within = schedule.filter(day => day >= start && day <= period.end).length;
      const support = (task.supportAssignments ?? []).filter(a => a.memberId === member.id && !a.completedAt).reduce((n,a) => n+a.hours,0);
      return sum + (schedule.length ? ((total ? task.remainingHours * own / total : 0) + support) * within / schedule.length : 0);
    }, 0);
    const reserve = capacity === null ? 0 : Math.min(capacity, Math.max((member.effectiveReserveHours ?? member.reserveHoursOverride ?? 0) / 5 * days.length, capacity * reserveRatio));
    const free = capacity === null ? 0 : Math.max(0, capacity - planned - reserve);
    const excess = capacity === null ? 0 : Math.max(0, planned - capacity);
    const state: LoadState = capacity === null ? "unknown" : excess > .001 ? "over" : capacity === 0 ? "unavailable" : planned / capacity >= .85 || free === 0 ? "near" : "available";
    return { member, capacity, planned, reserve, free, excess, leaveDays, tasks: ownTasks, state };
  }).toSorted((a, b) => {
    if (a.capacity === null || b.capacity === null) {
      return a.capacity === b.capacity ? a.member.name.localeCompare(b.member.name, "id") : a.capacity === null ? 1 : -1;
    }
    const utilization = (capacity: number, planned: number) => capacity > 0 ? planned / capacity : planned > 0 ? Infinity : 0;
    const left = utilization(a.capacity, a.planned), right = utilization(b.capacity, b.planned);
    return left !== right ? left > right ? -1 : 1 : b.excess - a.excess || b.planned - a.planned || a.member.name.localeCompare(b.member.name, "id");
  });
}

export function workloadForecast(members: Member[], tasks: Task[], today: string) {
  const first = new Date(`${today}T00:00:00Z`);
  first.setUTCDate(first.getUTCDate() - (first.getUTCDay() + 6) % 7);
  const starts = Array.from({ length: 4 }, (_, index) => {
    const date = new Date(first); date.setUTCDate(first.getUTCDate() + index * 7); return date.toISOString().slice(0, 10);
  });
  return starts.map(start => {
    const last = new Date(`${start}T00:00:00Z`); last.setUTCDate(last.getUTCDate() + 4);
    const rows = workloadRows(members, tasks, { start, end: last.toISOString().slice(0, 10) }, today);
    return { start, ...rows.filter(row => row.capacity !== null).reduce((sum, row) => ({ planned: sum.planned + row.planned, capacity: sum.capacity + (row.capacity ?? 0) }), { planned: 0, capacity: 0 }) };
  });
}

/** Operational impact only; private leave reasons are never needed for workload summaries. */
export function tasksDuringLeave(memberId: string, start: string, end: string, tasks: Task[], today: string) {
  return tasks.filter(task => active(task) && task.assignments.some(assignment => assignment.memberId === memberId) && task.dueDate >= start && (task.startDate ?? today) <= end);
}

/** Consecutive working leave days form one schedule entry, including ranges already in progress. */
export function scheduledLeave(members: Member[], today: string) {
  return members.flatMap(member => {
    const ranges: { member: Member; start: string; end: string; days: number }[] = [];
    for (const day of [...new Set(member.leaveDates)].sort()) {
      const last = ranges.at(-1);
      if (last && workdays(last.end, day).length === 2) { last.end = day; last.days += 1; }
      else ranges.push({ member, start: day, end: day, days: 1 });
    }
    return ranges.filter(range => range.end >= today);
  }).toSorted((a, b) => a.start.localeCompare(b.start) || a.member.name.localeCompare(b.member.name, "id"));
}

/** Net team balance; individual overload warnings remain separate and must not be hidden by this sum. */
export function teamWorkloadTotals(rows: ReturnType<typeof workloadRows>) {
  const known = rows.filter(row => row.capacity !== null);
  const rounded = (value: number) => Math.round(value * 10) / 10;
  const capacity = rounded(known.reduce((sum, row) => sum + (row.capacity ?? 0), 0));
  const planned = rounded(known.reduce((sum, row) => sum + row.planned, 0));
  const reserve = rounded(known.reduce((sum, row) => sum + row.reserve, 0));
  return { capacity, planned, reserve, remaining: Math.max(0, capacity - planned - reserve), shortfall: Math.max(0, planned + reserve - capacity), known: known.length };
}
