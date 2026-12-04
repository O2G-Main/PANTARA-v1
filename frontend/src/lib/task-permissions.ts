import type { Account } from "./session";
import type { Task } from "./demo/types";
import { calendarScheduleError } from "./task-calendar";

export function canExecuteTask(task: Task, account: Account | null): boolean {
  return (account?.role === "karyawan" || account?.role === "freelance") &&
    !task.isContainer && !!account.memberId && task.assignments.some(a => a.memberId === account.memberId) &&
    task.status === "berjalan" && !task.proposal && task.workStage !== "review";
}

export function canConfigureTask(task: Task, account: Account | null): boolean {
  return account?.role === "manager" && !task.isContainer && task.status !== "selesai" && task.workStage !== "review";
}

export function canReviewTask(task: Task, account: Account | null): boolean {
  return account?.role === "manager" && task.status === "berjalan" && task.workStage === "review";
}

/** Checklist definitions belong to the manager; only the assigned worker records completion. */
export function canPatchTask(task: Task, patch: Partial<Task>, account: Account | null): boolean {
  if (!account || account.role === "hr") return false;
  const keys = Object.keys(patch) as (keyof Task)[];
  if (!keys.length || keys.some(key => ["parentTaskId", "parentTaskTitle", "isContainer", "supportAssignments", "originalChecklist"].includes(key))) return false;
  if ((keys.includes("startDate") || keys.includes("dueDate")) && calendarScheduleError(
    keys.includes("startDate") ? patch.startDate : task.startDate, patch.dueDate ?? task.dueDate)) return false;
  const execution: (keyof Task)[] = ["resultNote", "deliverableUrl", "remainingHours", "blockerMemberId"];
  if (keys.some(key => ["workStage", "actualHours", "completedAt", "status"].includes(key))) return false;
  if (keys.includes("checklist")) {
    const before = task.checklist ?? [];
    const after = patch.checklist ?? [];
    if (account.role === "manager") {
      if (!canConfigureTask(task, account) || after.some(item => item.done !== (before.find(row => row.id === item.id)?.done ?? false))) return false;
    } else if (!canExecuteTask(task, account) || before.length !== after.length ||
      before.some((item, index) => item.id !== after[index]?.id || item.text !== after[index]?.text)) return false;
  }
  if (account.role === "manager") return !keys.some(key => execution.includes(key)) && (!keys.some(key => key === "requiresReview" || key === "recurrence") || canConfigureTask(task, account));
  return canExecuteTask(task, account) && keys.every(key => execution.includes(key) || key === "checklist" || key === "extraTime");
}
