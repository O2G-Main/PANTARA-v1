import type { Assignment, Task, WorkRequest } from "./types";
import { mockDna } from "./mock-dna";
import { validActualHours } from "./workflow";
import { addDays } from "../calendar";
import { calendarScheduleError } from "../task-calendar";

export const WORK_KINDS = { project: "Proyek", activity: "Kegiatan", operations: "Operasional rutin" } as const;

export function acceptWorkRequest(request: WorkRequest, id: string, at: string): { request: WorkRequest; task?: Task } {
  if (request.status !== "pending") return { request };
  return { request: { ...request, status: "accepted", taskId: id }, task: {
    id, requestId: request.id, projectId: request.projectId ?? "", title: request.title, description: request.description,
    dueDate: request.dueDate, priority: request.priority, status: "belum", assignments: [], remainingHours: 0,
    createdAt: at, competencyIds: [], requiresReview: true, dna: mockDna(request.title, request.description, request.priority),
  } };
}

export function reviewWork(task: Task, approve: boolean, actor: string, at: string, note = ""): Task {
  if (task.status !== "berjalan" || task.workStage !== "review" || (!approve && note.trim().length < 10)) return task;
  if (approve && (!validActualHours(task.actualHours) || task.checklist?.some(item => !item.done))) return task;
  return { ...task, status: approve ? "selesai" : "berjalan", workStage: approve ? "done" : "doing",
    completedAt: approve ? at.slice(0, 10) : undefined, remainingHours: approve ? 0 : task.remainingHours,
    reviewNote: note.trim() || undefined, reviewedBy: approve ? actor : undefined,
    activity: [...(task.activity ?? []), { id: at + "review" + approve, actor, at, text: approve ? "Hasil disetujui" : "Dikembalikan untuk perbaikan · " + note.trim() }] };
}

export function recurringTask(task: Task, id: string, at: string): Task | undefined {
  if (!task.recurrence || task.status !== "selesai" || task.nextOccurrenceId) return;
  const base = task.dueDate > at.slice(0, 10) ? task.dueDate : at.slice(0, 10);
  const date = new Date(base + "T12:00:00Z");
  if (!Number.isFinite(date.getTime())) return;
  if (task.recurrence === "monthly") {
    const day = date.getUTCDate(); date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() + 1);
    const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate(); date.setUTCDate(Math.min(day, last));
  } else date.setUTCDate(date.getUTCDate() + (task.recurrence === "daily" ? 1 : 7));
  return { id, projectId: task.projectId, departmentId: task.departmentId, title: task.title, description: task.description,
    priority: task.priority, dueDate: date.toISOString().slice(0, 10), dueTime: task.dueTime,
    startDate: task.startDate && !calendarScheduleError(task.startDate, task.dueDate)
      ? addDays(date.toISOString().slice(0, 10), Math.round((Date.parse(task.startDate) - Date.parse(task.dueDate)) / 86400000)) : undefined,
    status: "belum", assignments: [], remainingHours: task.dna?.effortHours ?? task.remainingHours,
    createdAt: at, competencyIds: [], requiresReview: task.requiresReview, recurrence: task.recurrence, recurrenceSourceId: task.id,
    checklist: task.checklist?.map(item => ({ ...item, done: false })), dna: task.dna ? { ...task.dna, confirmed: false, dependencies: [] } : undefined };
}

export function prepareHandover(task: Task, note: string, actor: string, at: string): Task {
  if (!task.assignments.length || task.status !== "berjalan" || task.workStage === "review" || note.trim().length < 10 || task.replacementOffer) return task;
  return { ...task, pendingHandover: { note: note.trim(), actor, at } };
}

export function commitHandover(task: Task, assignments: Assignment[], actor: string, at: string): Task {
  if (!task.pendingHandover || task.status !== "berjalan" || task.workStage === "review" || assignments.length !== 1 || assignments[0].hours <= 0 || !Number.isFinite(assignments[0].hours)) return task;
  return { ...task, assignments, pendingHandover: undefined, replacementOffer: undefined, workStage: "todo", blockedReason: undefined,
    handovers: [...(task.handovers ?? []), { from: task.assignments.map(a => a.memberId), to: assignments.map(a => a.memberId),
      note: task.pendingHandover.note, resultNote: task.resultNote, checklist: (task.checklist ?? []).map(({ text, done }) => ({ text, done })), actor, at }],
    activity: [...(task.activity ?? []), { id: at + "handover", actor, at, text: "Serah terima penanggung jawab · " + task.pendingHandover.note }] };
}

export function nextTaskId(tasks: Task[]): string {
  return `TGS-${String(Math.max(140, ...tasks.map(task => Number(task.id.slice(4)) || 0)) + 1).padStart(4, "0")}`;
}
