import type { Task } from "./demo/types";
import { deadlineAt } from "./engine/capacity";

export const TASK_ACTIONS = {
  unassigned: "Belum dibagikan", blocked: "Terhambat", review: "Menunggu tinjauan", deadline: "Pengajuan tenggat",
} as const;
export type TaskAction = keyof typeof TASK_ACTIONS;

export function needsTaskAction(task: Task, kind?: string): boolean {
  if (kind === "deadline") return !!task.deadlineRequests?.some(r => r.status === "menunggu");
  if (kind === "review") return task.status === "berjalan" && task.workStage === "review";
  if (kind === "blocked") return task.status === "berjalan" && task.workStage === "blocked";
  if (kind === "unassigned") return task.status === "belum";
  if (kind) return false;
  return Object.keys(TASK_ACTIONS).some(key => needsTaskAction(task, key)) || task.extraTime?.status === "menunggu";
}

export function taskListAction(task: Task): { label: string; href: string; kind?: TaskAction | "hours" } {
  if (needsTaskAction(task, "deadline")) return { label: "Tinjau pengajuan", href: `/tugas/${task.id}#perpanjangan-tenggat`, kind: "deadline" };
  if (task.extraTime?.status === "menunggu") return { label: "Tinjau tambahan jam", href: `/tugas/${task.id}`, kind: "hours" };
  if (needsTaskAction(task, "review")) return { label: "Tinjau hasil", href: `/tugas/${task.id}`, kind: "review" };
  if (needsTaskAction(task, "blocked")) return { label: "Lihat hambatan", href: `/tugas/${task.id}`, kind: "blocked" };
  if (task.status === "belum") return { label: "Bagikan", href: `/tugas/${task.id}/${task.dna?.confirmed ? "kandidat" : "kebutuhan"}`, kind: "unassigned" };
  if (task.status === "draf") return { label: "Periksa kebutuhan", href: `/tugas/${task.id}/kebutuhan` };
  return { label: "Buka tugas", href: `/tugas/${task.id}` };
}

export function taskInTab(task: Task, tab: string): boolean {
  if (tab === "attention") return needsTaskAction(task);
  if (tab === "done") return task.status === "selesai";
  if (tab === "all") return true;
  return task.status !== "selesai" && task.status !== "draf";
}

export function taskDueFilter(task: Task, due: string, now: string, today: string): boolean {
  if (due === "overdue") return task.status !== "selesai" && task.status !== "draf" && deadlineAt(task) < Date.parse(now);
  if (due === "today") return task.dueDate === today;
  if (due === "week") {
    const end = new Date(Date.parse(today + "T12:00:00Z") + 7 * 86400000).toISOString().slice(0, 10);
    return task.dueDate >= today && task.dueDate < end;
  }
  return true;
}

export function sortTaskList(tasks: Task[], sort: string): Task[] {
  const rank = (task: Task) => {
    const kind = taskListAction(task).kind;
    return kind ? { deadline: 0, hours: 1, review: 2, blocked: 3, unassigned: 4 }[kind] : 5;
  };
  const priority = { tinggi: 0, normal: 1, rendah: 2 };
  return [...tasks].sort((a, b) => (sort === "attention" ? rank(a) - rank(b) : sort === "priority" ? priority[a.priority] - priority[b.priority] : 0) || deadlineAt(a) - deadlineAt(b) || a.id.localeCompare(b.id));
}
