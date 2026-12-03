import type { Task } from "./demo/types";
import type { Account } from "./session";
import { monthGrid } from "./calendar";
import { taskProgress } from "./task-presentation";
import { deadlineAt } from "./engine/capacity";
import { workStage } from "./demo/workflow";

export function calendarTaskStatus(task: Task, now: string): { label: string; kind: "done" | "active" | "waiting" | "attention" | "neutral" } {
  const status = taskProgress(task);
  if (task.status === "selesai") return { label: status.label, kind: "done" };
  if (deadlineAt(task) < Date.parse(now)) return { label: `${status.label} · Lewat tenggat`, kind: "attention" };
  if (workStage(task) === "blocked") return { label: status.label, kind: "attention" };
  if (task.status === "menunggu" || workStage(task) === "review") return { label: status.label, kind: "waiting" };
  if (task.status === "berjalan" && workStage(task) === "doing") return { label: status.label, kind: "active" };
  return { label: status.label, kind: "neutral" };
}

export function calendarScheduleError(start: string | undefined, end: string): string | undefined {
  const valid = (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
  if (!valid(end) || (start && !valid(start))) return "Pilih tanggal yang valid.";
  if (start && start > end) return "Tanggal mulai harus sebelum atau sama dengan tenggat.";
}

/** Each week packs inclusive date spans into non-overlapping lanes; no date is inferred from creation time. */
export function calendarWeekSegments(tasks: Task[], days: string[]) {
  const lanes: number[] = [];
  return tasks.filter(task => !calendarScheduleError(task.startDate, task.dueDate) &&
    (task.startDate || task.dueDate) <= days[6] && task.dueDate >= days[0])
    .toSorted((a, b) => (a.startDate || a.dueDate).localeCompare(b.startDate || b.dueDate) || b.dueDate.localeCompare(a.dueDate) || a.id.localeCompare(b.id))
    .map(task => {
      const start = task.startDate || task.dueDate;
      const from = Math.max(0, days.findIndex(day => day >= start));
      const to = task.dueDate >= days[6] ? 6 : days.findLastIndex(day => day <= task.dueDate);
      let lane = lanes.findIndex(last => last < from);
      if (lane < 0) lane = lanes.length;
      lanes[lane] = to;
      return { task, from, to, lane, continuesBefore: start < days[0], continuesAfter: task.dueDate > days[6] };
    });
}

export function calendarDayTasks(tasks: Task[], day: string): Task[] {
  return tasks.filter(task => !calendarScheduleError(task.startDate, task.dueDate) &&
    (task.startDate || task.dueDate) <= day && task.dueDate >= day)
    .toSorted((a, b) => (a.dueTime ?? "17:00").localeCompare(b.dueTime ?? "17:00") || a.title.localeCompare(b.title, "id"));
}

export function validCalendarMonth(value: string): boolean {
  return /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
}

/** Keep complete Monday–Sunday weeks, without an unnecessary sixth empty week. */
export function visibleMonthDays(month: string): string[] {
  const grid = monthGrid(month + "-01");
  const last = grid.findLastIndex(day => day.startsWith(month));
  return grid.slice(0, Math.ceil((last + 1) / 7) * 7);
}

export function calendarTaskScope(tasks: Task[], account: Account | null): Task[] {
  if (account?.role === "manager") return tasks;
  if ((account?.role === "karyawan" || account?.role === "freelance") && account.memberId) {
    return tasks.filter(task => task.assignments.some(assignment => assignment.memberId === account.memberId));
  }
  return [];
}

export function groupCalendarTasks(tasks: Task[]): Map<string, Task[]> {
  const groups = new Map<string, Task[]>();
  for (const task of tasks) {
    const day = task.dueDate.slice(0, 10);
    groups.set(day, [...(groups.get(day) ?? []), task]);
  }
  for (const group of groups.values()) group.sort((a, b) => (a.dueTime ?? "17:00").localeCompare(b.dueTime ?? "17:00") || a.title.localeCompare(b.title, "id"));
  return groups;
}

export function initialCalendarDay(month: string, today: string, tasks: Task[]): string {
  if (today.startsWith(month)) return today;
  return tasks.map(task => task.dueDate.slice(0, 10)).filter(day => day.startsWith(month)).sort()[0] ?? month + "-01";
}
