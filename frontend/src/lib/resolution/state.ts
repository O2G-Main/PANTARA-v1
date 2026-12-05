import type { DemoState } from "../demo/store";
import type { Account } from "../session";
import { NOW } from "../demo/seed";
import { withWorkPolicy } from "../engine/work-capacity";
import { aggregateContainers, makeResolution, requestResolution, answerResolution, applyResolution } from "./engine";
import type { ResolutionInput } from "./types";
import { canAssignMembers, managesTask } from "../management-scope";

export type ResolutionOperation =
 | { kind: "save"; id: string; input: ResolutionInput; at: string }
 | { kind: "request" | "cancel" | "apply"; id: string; at: string; key?: string }
 | { kind: "answer"; id: string; accept: boolean; note: string; at: string }
 | { kind: "supportDone"; id: string; at: string };
export function changeResolution(state: DemoState, operation: ResolutionOperation, account: Account | null): DemoState {
 const context = { tasks: state.tasks, members: state.members.map(m => withWorkPolicy(m,state.hrSettings)), settings: state.settings, today: NOW.slice(0,10) };
 const plans = state.resolutionPlans ?? [];
 if (operation.kind === "supportDone") {
   if (!account?.memberId || !["karyawan","freelance"].includes(account.role)) throw new Error("Hanya pendamping dapat mencatat bantuannya.");
   const task = state.tasks.find(t => t.id === operation.id);
   if (!task?.supportAssignments?.some(a => a.memberId === account.memberId && !a.completedAt)) throw new Error("Bantuan tidak ditemukan.");
   return { ...state, tasks: state.tasks.map(t => t.id !== task.id ? t : { ...t, supportAssignments: t.supportAssignments?.map(a => a.memberId === account.memberId ? { ...a, completedAt: operation.at } : a), activity: [...(t.activity ?? []), { id: operation.at, at: operation.at, actor: account.name, text: "Pendamping menyelesaikan bantuan" }] }) };
 }
 const previous = plans.find(p => p.id === operation.id);
 if (account?.role === "manager") {
   const input = operation.kind === "save" ? operation.input : previous?.input;
   const task = state.tasks.find(task=>task.id===input?.taskId);
   const ids = input ? [...input.changes.flatMap(change=>change.memberId ? [change.memberId] : []), ...(input.parts ?? []).flatMap(part=>part.memberId ? [part.memberId] : []), ...(input.support ? [input.support.memberId] : [])] : [];
   if (!task || !managesTask(account,task,state.members,state.managementScopes) || !canAssignMembers(account,task,ids,state.members,state.managementScopes)) throw new Error("Rencana atau penerima berada di luar tim yang Anda kelola.");
 }
 if (operation.kind === "save" && previous && !["draft","stale","cancelled","ready"].includes(previous.status)) throw new Error("Batalkan permintaan lama sebelum mengubah rencana.");
 let plan = operation.kind === "save" ? makeResolution(context,operation.input,account,operation.id,operation.at) : previous;
 if (!plan) throw new Error("Rencana tidak ditemukan.");
 let result = state;
 if (operation.kind === "request") plan = requestResolution(context,plan,account,operation.at);
 if (operation.kind === "answer") plan = answerResolution(context,plan,account,operation.accept,operation.note,operation.at);
 if (operation.kind === "cancel") {
   if (account?.role !== "manager" || plan.status === "applied") throw new Error("Rencana ini tidak dapat dibatalkan.");
   plan = { ...plan, status: "cancelled", updatedAt: operation.at };
 }
 if (operation.kind === "apply") {
   const applied = applyResolution(context,plan,account,operation.key ?? "",operation.at);
   plan = applied.plan;
   result = { ...state, tasks: aggregateContainers(applied.tasks,operation.at), decisions: [...state.decisions,...applied.decisions] };
 }
 return { ...result, resolutionPlans: [plan,...plans.filter(p => p.id !== plan.id)] };
}
