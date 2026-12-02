import type { Member, Task } from "./types";

export const WORK_STAGES = {
  todo: "Akan dikerjakan",
  doing: "Sedang dikerjakan",
  blocked: "Terhambat",
  review: "Perlu ditinjau",
  done: "Selesai",
} as const;
export type WorkStage = keyof typeof WORK_STAGES;

export function workStage(task: Task): WorkStage {
  if (task.status === "selesai") return "done";
  return task.workStage ?? (task.status === "berjalan" ? "doing" : "todo");
}

export function transitionTask(task: Task, stage: WorkStage, actor: string, at: string, reason = "", actualHours?: number): Task {
  if (stage === workStage(task)) return task;
  if (task.status === "selesai" || task.status === "draf" || task.status === "menunggu" || !task.assignments.length) return task;
  if (stage === "done" && !validActualHours(actualHours)) return task;
  if ((stage === "done" || stage === "review") && task.checklist?.some(item => !item.done)) return task;
  if (stage === "review" && !validActualHours(actualHours)) return task;
  const target = stage === "done" && task.requiresReview ? "review" : stage;
  if (stage === "blocked" && reason.trim().length < 10) return task;
  const status = target === "done" ? "selesai" : target === "todo" ? "belum" : "berjalan";
  return {
    ...task,
    // Tasks with an assigned PIC retain their allocation in the To do column.
    status: status === "belum" ? "berjalan" : status,
    workStage: target,
    pendingHandover: target === "review" || target === "done" ? undefined : task.pendingHandover,
    replacementOffer: target === "review" || target === "done" ? undefined : task.replacementOffer,
    blockedReason: target === "blocked" ? reason.trim() : undefined,
    blockerMemberId: target === "blocked" ? task.blockerMemberId : undefined,
    reviewNote: target === "review" ? undefined : task.reviewNote,
    actualHours: target === "done" || target === "review" ? actualHours ?? task.actualHours : task.actualHours,
    completedAt: target === "done" ? at.slice(0, 10) : task.completedAt,
    remainingHours: target === "done" ? 0 : task.remainingHours,
    activity: [...(task.activity ?? []), { id: at + target, actor, at, text: WORK_STAGES[target] + (reason ? " · " + reason.trim() : "") }],
  };
}

export function assignmentLabel(task: Task) {
  if (task.status === "draf") return "Draf";
  if (!task.assignments.length) return "Belum ada penanggung jawab";
  if (task.status === "menunggu") return task.proposal ? "Menunggu jawaban freelancer" : "Menunggu jawaban";
  return "Penanggung jawab ditetapkan";
}

export function canReadMemberTask(task: Task, memberId: string): boolean {
  return Boolean(memberId) && (task.assignments.some(assignment => assignment.memberId === memberId) ||
    task.replacementOffer?.assignments.some(assignment => assignment.memberId === memberId) ||
    (task.comments ?? []).some(comment => comment.mentions.includes(memberId)));
}

export function validActualHours(hours: number | undefined): boolean {
  return hours !== undefined && Number.isFinite(hours) && hours > 0;
}

export function canManagerStartTask(task: Task, members: Member[]): boolean {
  return task.status === "menunggu" && !task.proposal &&
    !task.assignments.some(assignment => members.find(member => member.id === assignment.memberId)?.employmentType === "freelancer");
}
