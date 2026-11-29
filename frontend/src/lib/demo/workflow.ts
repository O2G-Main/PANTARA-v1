import type { Task } from "./types";

export const WORK_STAGES = {
  todo: "Akan dikerjakan",
  doing: "Sedang dikerjakan",
  blocked: "Terhambat",
  done: "Selesai",
} as const;
export type WorkStage = keyof typeof WORK_STAGES;

export function workStage(task: Task): WorkStage {
  if (task.status === "selesai") return "done";
  return task.workStage ?? (task.status === "berjalan" ? "doing" : "todo");
}

export function transitionTask(task: Task, stage: WorkStage, actor: string, at: string, reason = ""): Task {
  if (stage === workStage(task)) return task;
  if (task.status === "selesai" || task.status === "draf" || task.status === "menunggu" || !task.assignments.length) return task;
  if (stage === "blocked" && reason.trim().length < 10) return task;
  const status = stage === "done" ? "selesai" : stage === "todo" ? "belum" : "berjalan";
  return {
    ...task,
    // Tasks with an assigned PIC retain their allocation in the To do column.
    status: status === "belum" ? "berjalan" : status,
    workStage: stage,
    completedAt: stage === "done" ? at.slice(0, 10) : task.completedAt,
    remainingHours: stage === "done" ? 0 : task.remainingHours,
    activity: [...(task.activity ?? []), { id: at + stage, actor, at, text: WORK_STAGES[stage] + (reason ? " · " + reason.trim() : "") }],
  };
}

export function assignmentLabel(task: Task) {
  if (task.status === "draf") return "Draf";
  if (!task.assignments.length) return "Belum ada PIC";
  if (task.status === "menunggu") return task.proposal ? "Menunggu jawaban freelancer" : "Menunggu jawaban";
  return "PIC ditetapkan";
}
