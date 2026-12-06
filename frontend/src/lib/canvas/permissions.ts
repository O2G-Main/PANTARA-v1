import type { Account } from "../session";
import type { Member, Project, Task } from "../demo/types";
import { managedDivision, managesTask, type TeamManagement } from "../management-scope";
export function canvasAccess(account: Account|null,project: Project|undefined,tasks: Task[],members: Member[],scopes: TeamManagement[]=[]): "none"|"read"|"edit" {
 if(!account || !project)return "none";
 if(account.role==="hr")return "read";
 if(account.role==="manager"){
  const division=managedDivision(account,scopes);
  return division && (project.division===division || tasks.some(t=>t.projectId===project.id && managesTask(account,t,members,scopes))) ? "edit":"none";
 }
 return account.memberId && tasks.some(t=>t.projectId===project.id && !t.proposal && (t.assignments.some(a=>a.memberId===account.memberId) || t.supportAssignments?.some(a=>a.memberId===account.memberId))) ? "edit":"none";
}
