import type { Task } from "../demo/types";
import type { ResolutionApproval, ResolutionPlan } from "./types";

interface Viewer { role: string; memberId?: string }

export function isOwnApproval(approval: ResolutionApproval, viewer: Viewer | null | undefined) {
  return approval.kind === "hr" ? viewer?.role === "hr" : Boolean(viewer?.memberId && approval.memberId === viewer.memberId);
}

export function visibleResolution(plan: ResolutionPlan, viewer: Viewer | null | undefined, tasks: Task[]) {
  if (!viewer) return false;
  if (viewer.role === "manager") return true;
  // Drafts and cancelled plans are not actionable requests for other roles.
  if (["draft", "cancelled"].includes(plan.status)) return false;
  if (plan.approvals.some(approval => isOwnApproval(approval, viewer))) return true;
  if (!viewer.memberId || plan.status !== "applied") return false;
  const owns = (task: Task) => task.assignments.some(a => a.memberId === viewer.memberId);
  return Boolean(plan.audit?.after.some(owns) || plan.input.parts?.some(p => p.memberId === viewer.memberId)
    || plan.input.support?.memberId === viewer.memberId
    || plan.input.changes.some(c => c.memberId === viewer.memberId || tasks.some(t => t.id === c.taskId && owns(t))));
}
