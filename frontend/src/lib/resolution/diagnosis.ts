import { rankCandidates } from "../engine/score";
import { workloadRows } from "../workload";
import type { Task } from "../demo/types";
import type { ResolutionContext } from "./types";
export function resolutionDiagnosis(context:ResolutionContext,task:Task) {
 const available=context.members.filter(m=>m.isActive!==false && m.access==="anggota" && m.availableHours!==null);
 const unknown=context.members.filter(m=>m.isActive!==false && m.access==="anggota" && m.availableHours===null).length;
 const end=new Date(`${context.today}T00:00:00Z`);end.setUTCDate(end.getUTCDate()+(5-end.getUTCDay()+7)%7);
 const rows=workloadRows(context.members,context.tasks,{start:context.today,end:end.toISOString().slice(0,10)},context.today,context.settings.reserveRatio);
 const primary=rows.find(row=>task.assignments.some(a=>a.memberId===row.member.id));
 const facts:string[]=[];
 if(!task.dna?.confirmed) facts.push("Kebutuhan tugas perlu diperiksa sebelum penerima baru ditetapkan.");
 else {const ranked=rankCandidates(task,context.members,context.tasks,context.settings,{},context.today);facts.push(ranked.candidates.length?`${ranked.candidates.length} anggota lolos syarat awal. Tetap periksa dampak perubahan pada jadwal dan beban.`:"Belum ada anggota yang lolos seluruh syarat awal. Penyesuaian masih perlu memenuhi batas kerja dan keahlian.");}
 if(primary && (primary.state==="over" || primary.state==="near")) facts.push(`${primary.member.name} ${primary.state==="over"?"sudah melebihi kapasitas":"hampir penuh"} pada minggu ini.`);
 if(unknown)facts.push(`${unknown} anggota belum memiliki data jam dasar; HR perlu melengkapinya sebelum mereka dapat dipilih.`);
 const choices = ["reschedule","staffing",...(available.length>1 && task.assignments.length?["support"]:[]),...(task.remainingHours>=2?["split"]:[]),...(context.tasks.some(t=>t.assignments.length && t.status==="berjalan")?["reallocate"]:[])];
 return {facts,choices};
}
