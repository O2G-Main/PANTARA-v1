import type { Account } from "../session";
import type { Decision, Task } from "../demo/types";
import { workdays, hoursUntil, committedUntil } from "../engine/capacity";
import { memberLevel } from "../engine/score";
import { workloadRows } from "../workload";
import { parseResolutionInput } from "./contract";
import type { ResolutionContext, ResolutionInput, ResolutionPlan, ResolutionPreview, ResolutionApproval } from "./types";

function resolutionRevision(context: ResolutionContext): string {
  const content = JSON.stringify({ tasks: context.tasks.toSorted((a,b) => a.id.localeCompare(b.id)), members: context.members.toSorted((a,b) => a.id.localeCompare(b.id)), settings: context.settings, today: context.today });
  // Mock change token, not authentication; the server calculates its own authoritative SHA-256 revision.
  let left = 2166136261, right = 5381;
  for (let i = 0; i < content.length; i++) { left = Math.imul(left ^ content.charCodeAt(i), 16777619); right = Math.imul(right, 33) ^ content.charCodeAt(i); }
  return `${(left >>> 0).toString(16)}${(right >>> 0).toString(16)}`;
}
const mutable = (task: Task) => !task.isContainer && task.status !== "selesai" && task.workStage !== "review" && !task.proposal && !task.replacementOffer;
const iso = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(`${value}T12:00:00Z`).toISOString().slice(0,10) === value;
const active = (task: Task) => !task.isContainer && !task.proposal && (task.status === "berjalan" || task.status === "menunggu");

export function previewResolution(context: ResolutionContext, raw: ResolutionInput, planId: string, at: string): ResolutionPreview {
  const input = parseResolutionInput(raw), revision = resolutionRevision(context);
  const blockers: string[] = [], warnings: string[] = [], approvals: ResolutionApproval[] = [];
  const root = context.tasks.find(task => task.id === input.taskId);
  const result = (changes: Task[], impacts: ResolutionPreview["impacts"] = []) => ({ revision, blockers: [...new Set(blockers)], warnings: [...new Set(warnings)], approvals, changes, impacts, summary: blockers.length ? "Masih ada syarat yang perlu dipenuhi sebelum rencana bisa diterapkan." : "Periksa perubahan dan dampaknya sebelum menetapkan rencana." });
  if (!root || !mutable(root)) { blockers.push("Tugas tidak tersedia untuk penyesuaian."); return result([]); }
  if (input.reason.trim().length < 10) blockers.push("Jelaskan alasan penyesuaian minimal 10 karakter.");
  if (new Set(input.changes.map(change => change.taskId)).size !== input.changes.length) blockers.push("Satu tugas tidak boleh diubah dua kali dalam satu rencana.");
  if (input.strategy === "split" && input.changes.length) blockers.push("Pemecahan tugas tidak boleh sekaligus mengubah tugas lain.");
  if (input.changes.some(change=>change.taskId !== root.id)) blockers.push("Rencana hanya boleh mengubah tugas yang sedang dibuka.");
  if (input.strategy !== "split" && input.parts?.length) blockers.push("Bagian tugas hanya digunakan saat memecah tugas.");
  if (input.strategy !== "support" && input.support) blockers.push("Pendamping hanya digunakan saat menambah pendamping.");
  if (input.strategy !== "staffing" && input.hrRequest?.trim()) blockers.push("Permintaan HR hanya digunakan saat mencari bantuan.");
  if (input.strategy === "reschedule" && input.changes.some(c=>c.memberId !== undefined && c.memberId !== root.assignments[0]?.memberId)) blockers.push("Perubahan jadwal tidak boleh mengganti penanggung jawab.");
  if (input.strategy !== "reschedule" && input.changes.some(c=>c.startDate !== undefined && c.startDate !== root.startDate || c.dueDate !== undefined && c.dueDate !== root.dueDate || c.dueTime !== undefined && c.dueTime !== (root.dueTime ?? "17:00") || c.remainingHours !== undefined && c.remainingHours !== root.remainingHours || c.description !== undefined && c.description !== root.description || c.requirements !== undefined)) blockers.push("Jadwal, estimasi, dan kebutuhan hanya diubah melalui penyesuaian jadwal / lingkup.");
  if (input.strategy === "support" && input.changes.some(c=>c.memberId !== undefined && c.memberId !== root.assignments[0]?.memberId)) blockers.push("Menambah pendamping tidak mengganti penanggung jawab utama.");
  if (["reallocate","staffing"].includes(input.strategy) && input.changes.length && !input.hrRequest?.trim() && input.changes.every(c=>(c.memberId ?? root.assignments[0]?.memberId) === root.assignments[0]?.memberId)) blockers.push("Pilih penanggung jawab baru yang berbeda dari penerima saat ini.");
  if (input.strategy === "split" && root.supportAssignments?.some(a=>!a.completedAt)) blockers.push("Selesaikan bantuan pendamping sebelum membagi tugas agar lingkup bantuannya tidak hilang.");
  if (input.hrRequest?.trim() && input.hrRequest.trim().length < 10) blockers.push("Jelaskan kebutuhan bantuan HR minimal 10 karakter.");
  if (blockers.length) return result([]);
  const changed: Task[] = [];
  for (const change of input.changes) {
    const source = context.tasks.find(task => task.id === change.taskId);
    if (!source || !mutable(source)) { blockers.push("Ada tugas yang sudah berubah, selesai, atau tidak dapat diubah."); continue; }
    const { memberId, taskId: _taskId, requirementsConfirmed: _confirmed, requirements, ...patch } = change;
    void _taskId; void _confirmed;
    const next: Task = { ...source, ...patch, assignments: memberId ? [{ memberId, hours: change.remainingHours ?? source.remainingHours }] : source.assignments };
    if (requirements && !change.requirementsConfirmed) blockers.push("Konfirmasi keahlian setelah kebutuhan diubah.");
    if (requirements || change.description !== undefined && change.description!==source.description) next.dna = { ...(source.dna ?? {requirements:[],effortSize:"M",effortP:1,complexity:1,complexitySpread:0,dependencies:[],model:"manager-confirmed",prompt:"resolution-v1",confirmed:false}), requirements: requirements ?? source.dna?.requirements ?? [], effortHours: next.remainingHours, confirmed: Boolean(change.requirementsConfirmed), model:"manager-confirmed",prompt:"resolution-v1" };
    if (memberId && !source.assignments.some(a => a.memberId === memberId)) { next.status = "berjalan"; next.workStage = "todo"; }
    if (change.description !== undefined && change.description.trim() !== source.description.trim()) {
      if (!change.requirementsConfirmed) blockers.push("Konfirmasi kebutuhan tugas setelah mengubah lingkup.");
      if (!change.remainingHours) blockers.push("Perubahan lingkup memerlukan estimasi baru.");
      // Same confirmed requirements must be explicitly checked in the UI; arbitrary AI cannot confirm DNA.
      if (!change.requirementsConfirmed) warnings.push(`Kebutuhan dan hasil ${source.title} perlu diperiksa kembali setelah lingkup berubah.`);
    }
    changed.push(next);
  }
  if (input.strategy === "split") {
    const parts = input.parts ?? [];
    if (parts.length < 2) blockers.push("Buat setidaknya dua bagian tugas.");
    if (new Set(parts.map(part => part.id)).size !== parts.length || parts.some(part => context.tasks.some(task => task.id === part.id))) blockers.push("Identitas bagian tugas tidak valid atau sudah digunakan.");
    for (const part of parts) {
      if (!part.title.trim() || part.description.trim().length < 10 || !part.confirmed || !part.memberId) blockers.push("Lengkapi hasil, penerima, dan konfirmasi kebutuhan setiap bagian.");
      if (!part.requirements.length && root.dna?.requirements.length) warnings.push(`Bagian ${part.title || "baru"} tidak memerlukan keahlian dari tugas induk. Pastikan hasil dan kebutuhannya sudah benar.`);
      changed.push({ id: part.id, projectId: root.projectId, departmentId: root.departmentId, parentTaskId: root.id, parentTaskTitle: root.title, title: part.title.trim(), description: part.description.trim(), priority: root.priority, startDate: part.startDate ?? root.startDate, dueDate: part.dueDate, dueTime: part.dueTime ?? root.dueTime, status: "berjalan", workStage: "todo", assignments: part.memberId ? [{ memberId: part.memberId, hours: part.hours }] : [], remainingHours: part.hours, createdAt: at, competencyIds: part.requirements.map(req => req.competencyId), requiresReview: root.requiresReview, checklist: part.checklist.filter(text => text.trim()).map((text,index) => ({ id: `${part.id}-${index}`, text: text.trim(), done: false })), dna: { requirements: part.requirements, effortSize: root.dna?.effortSize ?? "M", effortP: root.dna?.effortP ?? 1, effortHours: part.hours, complexity: root.dna?.complexity ?? 1, complexitySpread: 0, model: "manager-confirmed", prompt: "resolution-v1", dependencies: part.dependencies ? part.dependencies.map(taskId=>({taskId,p:1})) : root.dna?.dependencies ?? [], confirmed: part.confirmed } });
    }
    changed.push({ ...root, isContainer: true, originalChecklist: root.checklist, checklist: [], assignments: [], supportAssignments: [], remainingHours: 0 });
    const total = parts.reduce((sum,part) => sum + part.hours,0);
    if (Math.abs(total - root.remainingHours) > .01) warnings.push(`Estimasi berubah dari ${root.remainingHours} menjadi ${total} jam. Pastikan perubahan ini disengaja.`);
    if (root.checklist?.length || root.resultNote || root.actualHours) warnings.push("Checklist, hasil dan jam sebelumnya dipertahankan pada induk. Periksa pembagian langkah tiap bagian.");
  }
  if (input.strategy === "support") {
    const support = input.support;
    const target = changed.find(task => task.id === root.id) ?? root;
    if (!support || support.note.trim().length < 10 || !target.assignments.length) blockers.push("Pilih pekerja utama, pendamping, jam, dan bentuk bantuan yang jelas.");
    else {
      if (target.assignments.some(assignment => assignment.memberId === support.memberId)) blockers.push("Pendamping harus berbeda dari pekerja utama.");
      if (target.supportAssignments?.some(item => item.memberId === support.memberId && !item.completedAt)) blockers.push("Anggota ini sudah mendampingi tugas tersebut.");
      const next = { ...target, supportAssignments: [...(target.supportAssignments ?? []), { ...support, confirmedAt: at }] };
      const index = changed.findIndex(task => task.id === root.id); if (index >= 0) changed[index] = next; else changed.push(next);
      approvals.push({ kind: "participant", memberId: support.memberId, status: "pending" });
    }
  }
  if (input.strategy === "staffing" && input.hrRequest?.trim()) approvals.push({ kind: "hr", status: "pending" });
  if (!changed.length && !(input.strategy === "staffing" && input.hrRequest?.trim().length && input.hrRequest.trim().length >= 10)) blockers.push("Pilih perubahan yang akan diterapkan.");
  const after = [...context.tasks.filter(task => !changed.some(next => next.id === task.id)), ...changed];
  const affected = new Set<string>();
  for (const task of changed) {
    const source = context.tasks.find(item => item.id === task.id);
    for (const assignment of [...(source?.assignments ?? []), ...task.assignments]) affected.add(assignment.memberId);
    for (const support of task.supportAssignments ?? []) if (!support.completedAt) affected.add(support.memberId);
    if (task.isContainer) continue;
    if (task.supportAssignments?.some(s=>!s.completedAt && task.assignments.some(a=>a.memberId === s.memberId))) blockers.push("Pendamping tidak boleh merangkap penanggung jawab. Selesaikan bantuan sebelum memindahkan tugas kepadanya.");
    const start = task.startDate && task.startDate > context.today ? task.startDate : context.today;
    if (!iso(task.dueDate) || task.startDate && (!iso(task.startDate) || task.startDate > task.dueDate) || task.dueDate < context.today || (Date.parse(task.dueDate)-Date.parse(context.today))/86400000 > 730 || !/^([01]\d|2[0-3]):[0-5]\d$/.test(task.dueTime ?? "17:00")) { blockers.push(`Periksa tanggal dan jam tugas ${task.title}. Rentang maksimal dua tahun.`); return result([]); }
    if (task.dna && !task.dna.confirmed) blockers.push(`Periksa dan konfirmasi kebutuhan ${task.title} terlebih dahulu.`);
    for (const assignment of [...task.assignments, ...(task.supportAssignments ?? []).filter(item => !item.completedAt)]) {
      const member = context.members.find(item => item.id === assignment.memberId);
      if (!member || member.access !== "anggota" || member.isActive === false || (member.availableHours === null || !Number.isFinite(member.availableHours) || member.availableHours <= 0)) { blockers.push("Anggota tidak aktif, tidak tersedia, atau jam dasar belum diisi HR."); continue; }
      if (!workdays(start,task.dueDate).some(day => !member.leaveDates.includes(day))) blockers.push(`${member.name} tidak memiliki hari kerja tersedia sebelum tenggat.`);
      if (member.employmentType === "freelancer" && !approvals.some(item => item.memberId === member.id) && (!source?.assignments.some(item => item.memberId === member.id) || source.remainingHours !== task.remainingHours || source.dueDate !== task.dueDate || source.startDate !== task.startDate || source.description !== task.description)) approvals.push({ kind: "participant", memberId: member.id, status: "pending" });
    }
    const primary = context.members.find(member => member.id === task.assignments[0]?.memberId);
    if (primary) for (const requirement of task.dna?.requirements ?? []) {
      if (memberLevel(primary,requirement.competencyId) >= Math.max(0,requirement.level-context.settings.levelTolerance)) continue;
      const covered = (task.supportAssignments ?? []).some(support => !support.completedAt && context.members.some(member => member.id === support.memberId && memberLevel(member,requirement.competencyId) >= requirement.level));
      if (!covered) blockers.push(`Keahlian ${requirement.competencyId} belum terpenuhi untuk ${primary.name}. Pilih pendamping yang sesuai atau cara lain.`);
      else warnings.push(`${primary.name} memerlukan pendamping untuk keahlian ${requirement.competencyId}.`);
    }
  }
  const horizon = changed.reduce((end,task) => task.dueDate > end ? task.dueDate : end,context.today);
  for (let cursor = context.today; cursor <= horizon;) {
    const end = new Date(`${cursor}T00:00:00Z`); end.setUTCDate(end.getUTCDate() + (7-end.getUTCDay())%7);
    const weekEnd=end.toISOString().slice(0,10);
    const weekLoads = workloadRows(context.members.filter(m=>affected.has(m.id)),after,{start:cursor,end:weekEnd},context.today,context.settings.reserveRatio);
    for (const row of weekLoads) if (row.planned > row.member.weeklyLimit + .001) blockers.push(`${row.member.name} melewati batas kerja yang ditentukan HR.`);
    end.setUTCDate(end.getUTCDate()+1);cursor=end.toISOString().slice(0,10);
  }
  const byId=new Map(after.map(task=>[task.id,task]));
  function cyclic(id:string,path:Set<string>):boolean {
    if(path.has(id)) return true;
    const task=byId.get(id);if(!task) return false;
    const next=new Set(path).add(id);
    return (task.dna?.dependencies ?? []).some(dep=>cyclic(dep.taskId,next));
  }
  for(const task of changed.filter(task=>!task.isContainer)) {
    if(cyclic(task.id,new Set())) blockers.push("Prasyarat membentuk lingkaran. Pilih urutan pekerjaan yang bisa dijalankan.");
    for(const dep of task.dna?.dependencies ?? []) {
      const before=byId.get(dep.taskId);
      if(!before || before.id===task.parentTaskId || before.dueDate>task.dueDate) blockers.push("Prasyarat belum sesuai dengan jadwal tugas.");
    }
  }
  const impacts = context.members.filter(member => affected.has(member.id)).map(member => {
    const before = context.tasks.filter(active).reduce((sum,task) => sum + (task.assignments.some(a=>a.memberId===member.id) ? task.remainingHours : 0) + (task.supportAssignments ?? []).filter(a => a.memberId === member.id && !a.completedAt).reduce((n,a) => n+a.hours,0),0);
    const next = after.filter(active).reduce((sum,task) => sum + (task.assignments.some(a=>a.memberId===member.id) ? task.remainingHours : 0) + (task.supportAssignments ?? []).filter(a => a.memberId === member.id && !a.completedAt).reduce((n,a) => n+a.hours,0),0);
    for (const task of changed.filter(task => !task.isContainer && task.assignments.some(a => a.memberId === member.id))) if (committedUntil(member.id,task.dueDate,after) > hoursUntil(member,task.dueDate,context.today)) warnings.push(`${member.name} masih berisiko kekurangan waktu sebelum tenggat. Periksa jadwal atau kurangi tugas lain.`);
    return { memberId: member.id, before, after: next, available: member.availableHours };
  });
  if (root.dna?.dependencies.some(dep => changed.some(task => task.id === dep.taskId && task.dueDate > root.dueDate))) blockers.push("Jadwal prasyarat melewati tenggat tugas yang bergantung padanya.");
  void planId;
  return result(changed,impacts);
}

export function makeResolution(context: ResolutionContext, input: ResolutionInput, account: Account | null, id: string, at: string): ResolutionPlan {
  if (account?.role !== "manager") throw new Error("Hanya Manager yang dapat membuat rencana.");
  const preview = previewResolution(context,input,id,at);
  return { schemaVersion: 1, id, input: parseResolutionInput(input), revision: preview.revision, status: "draft", approvals: preview.approvals, createdBy: account.email, createdAt: at, updatedAt: at };
}
export function requestResolution(context: ResolutionContext, plan: ResolutionPlan, account: Account | null, at: string): ResolutionPlan {
  if (account?.role !== "manager" || !["draft", "ready"].includes(plan.status)) throw new Error("Rencana tidak dapat dikirim.");
  const preview = previewResolution(context,plan.input,plan.id,at);
  if (plan.revision !== preview.revision) throw new Error("Data sudah berubah. Periksa ulang dampak dan simpan pratinjau baru.");
  if (preview.blockers.length) throw new Error(preview.blockers[0]);
  return { ...plan, status: plan.approvals.some(approval => approval.status === "pending") ? "waiting" : "ready", updatedAt: at };
}
export function answerResolution(context: ResolutionContext, plan: ResolutionPlan, account: Account | null, accept: boolean, note: string, at: string): ResolutionPlan {
  if (!account || plan.status !== "waiting") throw new Error("Rencana ini tidak menunggu jawaban.");
  const target = plan.approvals.find(item => item.status === "pending" && (item.kind === "hr" ? account.role === "hr" : item.memberId === account.memberId && (account.role === "karyawan" || account.role === "freelance")));
  if (!target) throw new Error("Anda tidak berhak menjawab permintaan ini.");
  if (!accept && note.trim().length < 10) throw new Error("Jelaskan alasan penolakan minimal 10 karakter.");
  if (plan.revision !== resolutionRevision(context)) return { ...plan, status: "stale", updatedAt: at };
  const approvals = plan.approvals.map(item => item === target ? { ...item, status: accept ? "accepted" as const : "rejected" as const, note: note.trim(), answeredAt: at } : item);
  return { ...plan, approvals, status: !accept ? "cancelled" : approvals.every(item => item.status === "accepted") ? "ready" : "waiting", updatedAt: at };
}
export function applyResolution(context: ResolutionContext, plan: ResolutionPlan, account: Account | null, key: string, at: string): { tasks: Task[]; plan: ResolutionPlan; decisions: Decision[] } {
  if (account?.role !== "manager") throw new Error("Hanya Manager dapat menetapkan rencana.");
  if (plan.status === "applied" && plan.commitKey === key) return { tasks: context.tasks, plan, decisions: [] };
  if (plan.status !== "ready" || !key || plan.approvals.some(approval => approval.status !== "accepted")) throw new Error("Rencana belum siap ditetapkan.");
  const preview = previewResolution(context,plan.input,plan.id,at);
  if (preview.revision !== plan.revision) throw new Error("Data sudah berubah. Buat pratinjau baru sebelum menetapkan.");
  if (preview.blockers.length) throw new Error(preview.blockers[0]);
  if (!preview.changes.length) throw new Error("HR sudah menindaklanjuti. Pilih anggota bantuan dan buat pratinjau baru sebelum menetapkan tugas.");
  const changes = preview.changes.map(task => ({ ...task,
    deadlineRequests: task.deadlineRequests?.map(request => {
      const before=context.tasks.find(t=>t.id===task.id);
      return task.isContainer && request.status==="menunggu" ? {...request,status:"ditolak" as const,decidedAt:at,decidedBy:account.name,response:"Tugas dibagi menjadi beberapa bagian. Periksa tenggat setiap bagian."} : !task.isContainer && request.status==="menunggu" && request.previousDate===before?.dueDate && request.previousTime===(before?.dueTime ?? "17:00") && task.dueDate===request.dueDate && (task.dueTime ?? "17:00")===request.dueTime && task.assignments.some(a=>a.memberId===request.memberId) ? {...request,status:"disetujui" as const,decidedAt:at,decidedBy:account.name,response:plan.input.reason} : request;
    }),
    changeRequest: task.changeRequest?.status==="pending" ? {...task.changeRequest,status:"reviewed" as const} : task.changeRequest,
    activity: [...(task.activity ?? []), { id: plan.id, at, actor: account.name, text: `Rencana penyesuaian diterapkan · ${plan.input.reason}` }] }));
  const decisions: Decision[] = changes.filter(task => !task.isContainer && task.assignments.length).map(task => ({ id: `${plan.id}:${task.id}`, taskId: task.id, memberIds: task.assignments.map(item => item.memberId), rank: null, preset: context.settings.preset, reasonCode: "info", note: plan.input.reason, decidedAt: at, decisionMs: Math.max(0,Date.parse(at)-Date.parse(plan.createdAt)), conflictsSeen: preview.warnings.length }));
  return { tasks: [...context.tasks.filter(task => !changes.some(next => next.id === task.id)), ...changes], plan: { ...plan, status: "applied", commitKey: key, updatedAt: at, audit: { before: context.tasks.filter(task=>changes.some(next=>next.id===task.id)), after: changes, warnings: preview.warnings, at } }, decisions };
}
export function aggregateContainers(tasks: Task[], at: string): Task[] {
  return tasks.map(task => {
    if (!task.isContainer || task.status === "selesai" || task.workStage === "review") return task;
    const children = tasks.filter(child => child.parentTaskId === task.id);
    if (!children.length || children.some(child => child.status !== "selesai")) return task;
    return { ...task, status: task.requiresReview ? "berjalan" : "selesai", workStage: task.requiresReview ? "review" : "done", actualHours: (task.actualHours ?? 0) + children.reduce((sum,child) => sum + (child.actualHours ?? 0),0), completedAt: task.requiresReview ? undefined : at.slice(0,10) };
  });
}
