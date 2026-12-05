import type { Account } from "./session";
import type { Member, Task } from "./demo/types";

/** HR owns team responsibility; a division name alone never grants authority. */
export interface TeamManagement { division: string; team: string; managerEmail: string }
const normalized = (value: string) => value.trim().toLowerCase();
export function managesMember(account: Account | null, member: Member, scopes: TeamManagement[] = []): boolean {
  return account?.role === "manager" && member.isActive !== false && !!member.team?.trim() && !!member.division?.trim() && scopes.some(scope =>
    normalized(scope.managerEmail) === normalized(account.email) && scope.team === member.team?.trim() && scope.division === member.division?.trim());
}
export function managesTask(account: Account | null, task: Task, members: Member[], scopes: TeamManagement[] = []): boolean {
  if (account?.role !== "manager" || !scopes.some(scope => normalized(scope.managerEmail) === normalized(account.email))) return false;
  if (!task.assignments.length && task.managerEmail && normalized(task.managerEmail) !== normalized(account.email)) return false;
  return task.assignments.every(a => members.some(member => member.id === a.memberId && managesMember(account, member, scopes)));
}
export function canAssignMembers(account: Account | null, task: Task, ids: string[], members: Member[], scopes: TeamManagement[] = []): boolean {
  return managesTask(account, task, members, scopes) && ids.every(id => members.some(member => member.id === id && member.access === "anggota" && managesMember(account, member, scopes)));
}
