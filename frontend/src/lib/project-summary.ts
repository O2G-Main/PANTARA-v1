import type { Task } from "./demo/types";

/** Ringkasan dari status tugas, tanpa menyimpulkan kesehatan proyek atau kinerja orang. */
export function projectSummary(tasks: Task[], today: string) {
  const active = tasks.filter(task => task.status !== "draf" && task.status !== "selesai");
  return {
    total: tasks.length,
    completed: tasks.filter(task => task.status === "selesai").length,
    drafts: tasks.filter(task => task.status === "draf").length,
    active: active.length,
    unassigned: active.filter(task => !task.assignments.length).length,
    blocked: active.filter(task => task.workStage === "blocked").length,
    overdue: active.filter(task => task.dueDate < today).length,
  };
}
