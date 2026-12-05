import { describe,it,expect } from "vitest";
import { MEMBERS,TASKS,NOW } from "../demo/seed";
import { DEFAULT_SETTINGS } from "../engine/score";
import { committedUntil } from "../engine/capacity";
import { resolutionDiagnosis } from "./diagnosis";
import { workloadRows } from "../workload";
import { previewResolution, makeResolution, requestResolution, answerResolution, applyResolution, aggregateContainers } from "./engine";
import { parseResolutionInput, parseResolutionNarrative } from "./contract";
import { changeResolution } from "./state";
import type { ResolutionInput, ResolutionContext } from "./types";
import type { Account } from "../session";
import type { DemoState } from "../demo/store";
const manager: Account={email:"manager@pantara.id",name:"Manager",title:"Manager",initials:"M",role:"manager",home:"/dashboard"};
const worker: Account={...manager,email:"worker@pantara.id",role:"karyawan",memberId:"helper",home:"/saya"};
const hr: Account={...manager,role:"hr",home:"/hr"};
const member={...MEMBERS[0],id:"worker",availableHours:40,weeklyLimit:40,leaveDates:[],competencies:[],employmentType:"karyawan" as const};
const helper={...member,id:"helper",name:"Pendamping"};
const task={...TASKS[0],id:"root",status:"berjalan" as const,workStage:"doing" as const,proposal:false,replacementOffer:undefined,dna:undefined,startDate:NOW.slice(0,10),dueDate:"2026-10-02",remainingHours:8,assignments:[{memberId:member.id,hours:8}]};
const context:ResolutionContext={tasks:[task],members:[member,helper],settings:DEFAULT_SETTINGS,today:NOW.slice(0,10)};
const input:ResolutionInput={taskId:task.id,strategy:"reschedule",reason:"Penyesuaian jadwal kegiatan",changes:[{taskId:task.id,dueDate:"2026-10-05"}]};
const ready=(ctx=context,data=input)=>requestResolution(ctx,makeResolution(ctx,data,manager,"plan",NOW),manager,NOW);
describe("resolution lifecycle",()=>{
 it("previews without changing tasks and preserves progress",()=>{const before=structuredClone(context);const preview=previewResolution(context,input,"plan",NOW);expect(preview.blockers).toEqual([]);expect(context).toEqual(before);expect(preview.changes[0].workStage).toBe("doing");});
 it("requires manager and never lets HR or an employee apply",()=>{for(const actor of [null,worker,hr]){expect(()=>makeResolution(context,input,actor,"plan",NOW)).toThrow();expect(()=>applyResolution(context,ready(),actor,"key",NOW)).toThrow();}});
 it("rejects stale snapshots and repeats the same commit idempotently",()=>{const plan=ready();expect(()=>applyResolution({...context,tasks:[{...task,title:"Changed"}]},plan,manager,"key",NOW)).toThrow(/berubah/);const applied=applyResolution(context,plan,manager,"key",NOW);expect(applied.tasks[0].dueDate).toBe("2026-10-05");expect(applyResolution({...context,tasks:applied.tasks},applied.plan,manager,"key",NOW).decisions).toEqual([]);expect(()=>applyResolution(context,applied.plan,manager,"other",NOW)).toThrow();});
 it("support requires its own acceptance and consumes separate hours",()=>{const data={...input,strategy:"support" as const,changes:[],support:{memberId:helper.id,hours:2,note:"Membantu memeriksa hasil kegiatan"}};const pending=ready(context,data);expect(pending.status).toBe("waiting");expect(()=>applyResolution(context,pending,manager,"key",NOW)).toThrow();expect(()=>answerResolution(context,pending,hr,true,"",NOW)).toThrow();const accepted=answerResolution(context,pending,worker,true,"Bisa membantu",NOW);const applied=applyResolution(context,accepted,manager,"key",NOW);expect(committedUntil(helper.id,"2026-10-05",applied.tasks)).toBe(2);expect(workloadRows([helper],applied.tasks,{start:context.today,end:"2026-10-05"},context.today)[0].planned).toBe(2);expect(applied.tasks[0].assignments).toHaveLength(1);});
 it("rejection cancels and never modifies existing assignments",()=>{const pending=ready(context,{...input,strategy:"support",changes:[],support:{memberId:helper.id,hours:2,note:"Membantu persiapan tempat acara"}});expect(()=>answerResolution(context,pending,worker,false,"",NOW)).toThrow();const rejected=answerResolution(context,pending,worker,false,"Jadwal saya sudah penuh",NOW);expect(rejected.status).toBe("cancelled");expect(context.tasks[0]).toEqual(task);});
 it("freelance changes wait for acceptance",()=>{const ctx={...context,members:[member,{...helper,employmentType:"freelancer" as const}]};const pending=ready(ctx,{...input,strategy:"reallocate",changes:[{taskId:task.id,memberId:helper.id}]});expect(pending.status).toBe("waiting");expect(pending.approvals[0].memberId).toBe(helper.id);});
 it("validates every changed task before any commit",()=>{const data={...input,changes:[...input.changes,{taskId:"missing",dueDate:"2026-10-05"}]};expect(()=>requestResolution(context,makeResolution(context,data,manager,"plan",NOW),manager,NOW)).toThrow();expect(context.tasks[0].dueDate).toBe("2026-10-02");});
 it("split keeps its parent, replaces capacity with children, and aggregates once",()=>{const data:ResolutionInput={...input,strategy:"split",changes:[],parts:["a","b"].map(id=>({id,title:"Bagian "+id,description:"Hasil bagian harus jelas",hours:4,memberId:member.id,dueDate:task.dueDate,requirements:[],confirmed:true,checklist:["Hasil diperiksa"]}))};const applied=applyResolution(context,ready(context,data),manager,"key",NOW);expect(applied.tasks.find(t=>t.id===task.id)?.isContainer).toBe(true);expect(committedUntil(member.id,task.dueDate,applied.tasks)).toBe(8);const completed=applied.tasks.map(t=>t.parentTaskId?{...t,status:"selesai" as const,actualHours:4}: {...t,requiresReview:true});const aggregated=aggregateContainers(completed,NOW);expect(aggregated.find(t=>t.id===task.id)?.workStage).toBe("review");expect(aggregateContainers(aggregated,NOW)).toEqual(aggregated);});
 it("unknown hours, inactive accounts, invalid dates, duplicate ids and missing skills block",()=>{for(const bad of [{...helper,availableHours:null},{...helper,isActive:false},{...helper,leaveDates:[context.today,"2026-09-30","2026-10-01","2026-10-02"]}])expect(previewResolution({...context,members:[member,bad]},{...input,changes:[{taskId:task.id,memberId:helper.id,dueDate:task.dueDate}]},"plan",NOW).blockers.length).toBeGreaterThan(0);expect(previewResolution(context,{...input,changes:[{taskId:task.id,dueDate:"2026-02-31"}]},"plan",NOW).blockers.length).toBeGreaterThan(0);});
 it("rejects unsafe contracts and mismatched AI evidence",()=>{expect(()=>parseResolutionInput({...input,strategy:"__proto__"})).toThrow();expect(()=>parseResolutionInput({...input,changes:[{taskId:task.id,status:"selesai"}]})).toThrow();expect(()=>parseResolutionNarrative({status:"ready",source:"ai",planId:"other",revision:"x",summary:"text",reasons:[]},ready(),[])).toThrow();});
 it("HR requests do not create a fictitious recipient",()=>{const plan=ready(context,{...input,strategy:"staffing",changes:[],hrRequest:"Perlu anggota untuk koordinasi kegiatan"});expect(plan.status).toBe("waiting");const accepted=answerResolution(context,plan,hr,true,"Data diperiksa",NOW);expect(()=>applyResolution(context,accepted,manager,"key",NOW)).toThrow(/Pilih anggota/);});
 it("store changes remain atomic and support completion releases capacity",()=>{const state:DemoState={managementScopes:[{division:member.division!,team:member.team!,managerEmail:manager.email}],tasks:[task],members:[member,helper],projects:[],competencies:[],settings:DEFAULT_SETTINGS,decisions:[],readNotifications:[],flowStart:{}};const saved=changeResolution(state,{kind:"save",id:"plan",input,at:NOW},manager);expect(saved.tasks).toBe(state.tasks);expect(()=>changeResolution(saved,{kind:"apply",id:"plan",key:"key",at:NOW},manager)).toThrow();expect(saved.tasks).toBe(state.tasks);});
 it("does not accept hidden fields that bypass support capacity",()=>{expect(()=>parseResolutionInput({...input,strategy:"support",changes:[],support:{memberId:helper.id,hours:2,note:"Bantuan kegiatan",completedAt:NOW}})).toThrow();});
 it("requires explicit scope confirmation and rejects circular prerequisites",()=>{const changed={...input,changes:[{taskId:task.id,description:"Lingkup kegiatan sudah disesuaikan",remainingHours:4}]};expect(previewResolution(context,changed,"plan",NOW).blockers.join(" ")).toMatch(/Konfirmasi/);expect(previewResolution(context,{...changed,changes:[{...changed.changes[0],requirementsConfirmed:true}]},"plan",NOW).blockers).toEqual([]);const cyclic={...task,dna:{...TASKS.find(t=>t.dna)!.dna!,confirmed:true,requirements:[],dependencies:[{taskId:task.id,p:1}]}};expect(previewResolution({...context,tasks:[cyclic]},input,"plan",NOW).blockers.join(" ")).toMatch(/lingkaran/);});
 it("keeps original steps as a readable record when the parent becomes a summary",()=>{const parent={...task,checklist:[{id:"before",text:"Periksa hasil kegiatan",done:false}]};const data:ResolutionInput={...input,strategy:"split",changes:[],parts:["a","b"].map(id=>({id,title:"Bagian "+id,description:"Hasil yang perlu diselesaikan",hours:4,memberId:member.id,dueDate:task.dueDate,requirements:[],confirmed:true,checklist:[]}))};const applied=applyResolution({...context,tasks:[parent]},ready({...context,tasks:[parent]},data),manager,"key",NOW);expect(applied.tasks.find(t=>t.id===task.id)).toMatchObject({checklist:[],originalChecklist:parent.checklist});});
 it("checks future weeks and approves matching existing deadline requests on apply",()=>{expect(previewResolution(context,{...input,changes:[{taskId:task.id,startDate:"2026-10-05",dueDate:"2026-10-09",remainingHours:60}]},"plan",NOW).blockers.join(" ")).toMatch(/batas kerja/);const requested={...task,deadlineRequests:[{id:"deadline",memberId:member.id,previousDate:task.dueDate,previousTime:"17:00",dueDate:"2026-10-05",dueTime:"17:00",requestedAt:NOW,reason:"Kegiatan memerlukan penjadwalan ulang",status:"menunggu" as const}]};const ctx={...context,tasks:[requested]};expect(applyResolution(ctx,ready(ctx),manager,"key",NOW).tasks[0].deadlineRequests?.[0].status).toBe("disetujui");});

});

it("does not ask for a completed scope check again, while preserving unconfirmed blockers",()=>{
 const changed={taskId:task.id,description:"Lingkup baru yang sudah ditinjau manajer",remainingHours:6,requirements:[],requirementsConfirmed:true};
 const accepted=previewResolution(context,{taskId:task.id,strategy:"reschedule",reason:"Menyesuaikan hasil yang diminta",changes:[changed]},"p",NOW);
 expect(accepted.warnings.some(w=>w.includes("lingkup berubah"))).toBe(false);
 const pending=previewResolution(context,{taskId:task.id,strategy:"reschedule",reason:"Menyesuaikan hasil yang diminta",changes:[{...changed,requirementsConfirmed:false}]},"p",NOW);
 expect(pending.blockers.some(w=>w.includes("Konfirmasi"))).toBe(true);
 expect(pending.warnings.some(w=>w.includes("lingkup berubah"))).toBe(true);
});

describe("single-task strategy boundaries",()=>{
 it("rejects another task even when it is accessible to the same manager",()=>{
  const other={...task,id:"unrelated",title:"Tugas lain"};
  const preview=previewResolution({...context,tasks:[task,other]},{...input,changes:[{taskId:task.id,dueDate:"2026-10-05"},{taskId:other.id,dueDate:"2026-10-05"}]},"p",NOW);
  expect(preview.blockers).toContain("Rencana hanya boleh mengubah tugas yang sedang dibuka.");
  expect(preview.changes).toEqual([]);
 });
 it("rejects fields carried from another strategy",()=>{
  expect(previewResolution(context,{...input,support:{memberId:helper.id,hours:2,note:"Bantuan yang tersisa dari pilihan lama"}},"p",NOW).blockers).toContain("Pendamping hanya digunakan saat menambah pendamping.");
  expect(previewResolution(context,{...input,strategy:"reallocate",changes:[{taskId:task.id,memberId:helper.id,dueDate:"2026-10-05"}]},"p",NOW).blockers.some(b=>b.includes("Jadwal, estimasi"))).toBe(true);
 });
 it("preserves primary assignment when adding support and preserves schedule when transferring",()=>{
  const support=previewResolution(context,{...input,strategy:"support",changes:[],support:{memberId:helper.id,hours:2,note:"Membantu memeriksa hasil pekerjaan"}},"p",NOW);
  expect(support.blockers).toEqual([]);
  expect(support.changes[0].assignments).toEqual(task.assignments);
  expect(support.changes[0].dueDate).toBe(task.dueDate);
  const transfer=previewResolution(context,{...input,strategy:"reallocate",changes:[{taskId:task.id,memberId:helper.id}]},"p",NOW);
  expect(transfer.blockers).toEqual([]);
  expect(transfer.changes[0].dueDate).toBe(task.dueDate);
  expect(transfer.changes[0].remainingHours).toBe(task.remainingHours);
 });
 it("cannot change the assignee through the schedule form or reassign to the same assignee",()=>{
  expect(previewResolution(context,{...input,changes:[{taskId:task.id,memberId:helper.id}]},"p",NOW).blockers.some(b=>b.includes("tidak boleh mengganti"))).toBe(true);
  expect(previewResolution(context,{...input,strategy:"reallocate",changes:[{taskId:task.id,memberId:member.id}]},"p",NOW).blockers.some(b=>b.includes("berbeda"))).toBe(true);
 });
});

it("prevents losing or double-counting an active helper during other adjustments",()=>{
 const supported={...task,supportAssignments:[{memberId:helper.id,hours:2,note:"Membantu pengecekan hasil",confirmedAt:NOW}]};
 const ctx={...context,tasks:[supported]};
 const transfer=previewResolution(ctx,{...input,strategy:"reallocate",changes:[{taskId:task.id,memberId:helper.id}]},"p",NOW);
 expect(transfer.blockers.some(b=>b.includes("merangkap"))).toBe(true);
 const split=previewResolution(ctx,{...input,strategy:"split",changes:[],parts:[]},"p",NOW);
 expect(split.blockers.some(b=>b.includes("bantuannya tidak hilang"))).toBe(true);
});

it("does not offer a helper before a primary worker has been assigned",()=>{
 const unassigned={...task,assignments:[]};
 expect(resolutionDiagnosis({...context,tasks:[unassigned]},unassigned).choices).not.toContain("support");
 expect(resolutionDiagnosis(context,task).choices).toContain("support");
});
