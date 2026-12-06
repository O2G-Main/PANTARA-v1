import type { Account } from "./session";
import type { Member, Task } from "./demo/types";

/** HR assigns one division per Manager. team remains optional for legacy snapshots. */
export interface TeamManagement { division: string; team?: string; managerEmail: string }
export interface OrganizationTeam { division: string; name: string }
const normalized = (value: string) => value.trim().toLowerCase();
export function managedDivision(account: Account | null, scopes: TeamManagement[] = []): string | undefined {
  if (account?.role !== "manager") return undefined;
  const divisions = [...new Set(scopes.filter(scope => normalized(scope.managerEmail) === normalized(account.email)).map(scope => scope.division.trim()).filter(Boolean))];
  return divisions.length === 1 ? divisions[0] : undefined;
}
/** Upgrade old per-team grants once; retain the first division, never merge people or tasks. */
export function migrateManagement(scopes: TeamManagement[]): TeamManagement[] {
  const owners = new Map<string, string>();
  const used = new Set<string>();
  for (const scope of scopes) {
    if (owners.has(scope.division)) continue;
    const email = normalized(scope.managerEmail);
    if (email && used.has(email)) continue;
    owners.set(scope.division, email);
    if (email) used.add(email);
  }
  return [...owners].map(([division, managerEmail]) => ({ division, managerEmail }));
}
export function managesMember(account: Account | null, member: Member, scopes: TeamManagement[] = []): boolean {
  const division = managedDivision(account, scopes);
  return !!division && member.isActive !== false && member.division?.trim() === division;
}
export function managesTask(account: Account | null, task: Task, members: Member[], scopes: TeamManagement[] = []): boolean {
  const division = managedDivision(account, scopes);
  if (!division || task.division && task.division !== division) return false;
  if (!task.assignments.length && !task.managerEmail && !task.division) return false;
  if (!task.division && !task.assignments.length && task.managerEmail && normalized(task.managerEmail) !== normalized(account!.email)) return false;
  return task.assignments.every(a => members.some(member => member.id === a.memberId && managesMember(account, member, scopes)));
}
export function canAssignMembers(account: Account | null, task: Task, ids: string[], members: Member[], scopes: TeamManagement[] = []): boolean {
  return managesTask(account, task, members, scopes) && ids.every(id => members.some(member => member.id === id && member.access === "anggota" && managesMember(account, member, scopes)));
}
