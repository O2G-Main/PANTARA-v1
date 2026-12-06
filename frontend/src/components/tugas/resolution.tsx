"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRightLeft, CalendarClock, GitFork, Handshake, LifeBuoy, Check, ArrowRight } from "lucide-react";
import { Person } from "@/components/app/parts";
import { isOwnApproval, visibleResolution } from "@/lib/resolution/presentation";
import { DatePicker } from "@/components/ui/date-picker";
import { Modal, Icon, Badge } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { DATA_MODE } from "@/lib/api";
import { changeResolution, type ResolutionOperation } from "@/lib/resolution/state";
import { resolutionDiagnosis } from "@/lib/resolution/diagnosis";
import { previewResolution } from "@/lib/resolution/engine";
import { managesTask } from "@/lib/management-scope";
import { resolutionApi } from "@/lib/resolution/client";
import { STRATEGIES, type ResolutionInput, type ResolutionPlan, type ResolutionPreview, type TaskPart, type ResolutionNarrative } from "@/lib/resolution/types";
import type { Member, Task, Requirement } from "@/lib/demo/types";
import { hours, shortDate } from "@/lib/format";
import styles from "./resolution.module.css";

const labels = { draft: "Draf", waiting: "Menunggu jawaban", ready: "Siap ditetapkan", applied: "Sudah diterapkan", cancelled: "Dibatalkan", stale: "Perlu diperiksa ulang" };
const options = [
 { key: "reallocate", icon: ArrowRightLeft, text: "Ganti penanggung jawab untuk tugas ini. Jadwal dan estimasi tidak berubah." },
 { key: "split", icon: GitFork, text: "Bagi hasil pekerjaan menjadi beberapa tugas dengan penerima masing-masing." },
 { key: "support", icon: Handshake, text: "Minta bantuan anggota lain untuk tugas ini. Penanggung jawab utama tetap." },
 { key: "reschedule", icon: CalendarClock, text: "Ubah tanggal atau hasil yang diminta, lalu periksa estimasinya." },
 { key: "staffing", icon: LifeBuoy, text: "Minta HR mencari bantuan untuk tugas ini, lalu pilih penerimanya." },
] as const;
function useResolutionActions() {
 const workspace = useDemo(), account = useSession();
 const current = useRef({ ...workspace, tasks: [...workspace.tasks,...workspace.taskContainers] });
 useEffect(() => { current.current = { ...workspace, tasks: [...workspace.tasks,...workspace.taskContainers] }; },[workspace]);
 async function run(operation: ResolutionOperation) {
   if (DATA_MODE === "mock") {
     const result = changeResolution(current.current,operation,account);
     current.current = { ...current.current, ...result };
     workspace.dispatch({ type: "resolution", operation });
     return result.resolutionPlans?.find(plan => plan.id === operation.id);
   }
   const result = await resolutionApi.operate(operation);
   if (result.supportTask) { workspace.dispatch({type:"upsertTask",task:result.supportTask}); return; }
   if (!result.plan) throw new Error("Respons rencana tidak valid.");
   const remotePlan=result.plan;
   workspace.dispatch({type:"resolutionRemote",plan:remotePlan});
   for (const task of result.tasks ?? []) workspace.dispatch({ type: "upsertTask",task });
   return result.plan;
 }
 return { workspace, account, plans: workspace.resolutionPlans ?? [], run, error: workspace.error };
}
function Field({ title, children, full = false }: { title: string; children: ReactNode; full?: boolean }) { return <label className={`field ${full ? styles.full : ""}`}><span className="field-label">{title}</span>{children}</label>; }
function MemberChoice({ title, value, onChange, members }: { title: string; value: string; onChange: (id: string) => void; members: Member[] }) { const {assignableMembers}=useDemo(); return <Field title={title}><select className="select" name={title} required value={value} onChange={e => onChange(e.target.value)}><option value="">Pilih anggota divisi Anda</option>{members.filter(m => assignableMembers.some(member=>member.id===m.id)).map(m => <option key={m.id} value={m.id}>{m.name} · {m.team ?? m.role}</option>)}</select></Field>; }

function Requirements({value,onChange,label}:{value:Requirement[];onChange:(value:Requirement[])=>void;label:string}) {
 const {competencies,names}=useDemo();
 return <fieldset className={styles.requirements}><legend>{label}</legend>{value.map(req=><div className={styles.skill} key={req.competencyId}><span>{names[req.competencyId] ?? req.competencyId}</span><label><span className="sr-only">Level {names[req.competencyId]}</span><select className="select" value={req.level} onChange={e=>onChange(value.map(r=>r.competencyId===req.competencyId?{...r,level:Number(e.target.value) as 0|1|2|3}:r))}><option value="0">Belum</option><option value="1">Dasar</option><option value="2">Mandiri</option><option value="3">Mahir</option></select></label><button type="button" className="button secondary" onClick={()=>onChange(value.filter(r=>r.competencyId!==req.competencyId))}>Hapus</button></div>)}<Field title="Tambah keahlian"><select className="select" name="skill" value="" onChange={e=>{if(e.target.value)onChange([...value,{competencyId:e.target.value,level:1,p:1,quote:"Kebutuhan diperiksa oleh Manager"}]);}}><option value="">Pilih keahlian</option>{competencies.filter(c=>!value.some(r=>r.competencyId===c.id)).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>{!value.length && <p className="small muted">Belum ada keahlian khusus dipilih. Periksa apakah hasil tugas ini memang tidak memerlukannya.</p>}</fieldset>;
}

export function ResolutionLauncher({ taskId, existing }: { taskId: string; existing?: ResolutionPlan }) {
 const { workspace, account, run } = useResolutionActions();
 const task = workspace.taskById(taskId);
 const [open,setOpen] = useState(false);
 if (account?.role !== "manager" || !task || !managesTask(account,task,workspace.members,workspace.managementScopes) || task.isContainer || task.status === "selesai" || task.workStage === "review" || task.proposal || task.replacementOffer) return null;
 return <><button type="button" className="button secondary" onClick={() => setOpen(true)}><Icon icon={ArrowRightLeft} size={16} />{existing ? "Periksa rencana" : "Atur ulang pekerjaan"}</button>{open && <ResolutionEditor task={task} existing={existing} run={run} onClose={() => setOpen(false)} />}</>;
}
function ResolutionEditor({ task, existing, run, onClose }: { task: Task; existing?: ResolutionPlan; run: ReturnType<typeof useResolutionActions>["run"]; onClose: () => void }) {
 const workspace = useDemo();
 const [id] = useState(() => existing?.id ?? crypto.randomUUID());
 const [step,setStep] = useState(existing ? 1 : 0), [input,setInput] = useState<ResolutionInput>(existing?.input ?? { taskId: task.id, strategy: "reallocate", reason: "", changes: [{ taskId: task.id, memberId: task.assignments[0]?.memberId ?? "", startDate: task.startDate ?? workspace.today, dueDate: task.dueDate, dueTime: task.dueTime ?? "17:00", remainingHours: task.remainingHours, description: task.description }] });
 const [narrative,setNarrative] = useState<ResolutionNarrative>();
 const [preview,setPreview] = useState<ResolutionPreview | null>(null), [busy,setBusy] = useState(false), [error,setError] = useState(""), [saved,setSaved] = useState<ResolutionPlan>();
 const heading = useRef<HTMLHeadingElement>(null);
 const errorElement = useRef<HTMLParagraphElement>(null);
 useEffect(()=>{if(error)errorElement.current?.focus();},[error]);
 useEffect(() => { heading.current?.focus(); },[step]);
 const context = { tasks: [...workspace.tasks,...workspace.taskContainers], members: workspace.members, settings: workspace.settings, today: workspace.today };
 const diagnosis=resolutionDiagnosis({...context,members:workspace.assignableMembers},task);
 const patch = (change: Partial<ResolutionInput>) => { setNarrative(undefined); setSaved(undefined); setError(""); setInput(previous => ({ ...previous,...change })); };
 const patchChange = (index: number, change: Partial<ResolutionInput["changes"][number]>) => patch({ changes: input.changes.map((item,i) => i === index ? { ...item,...change } : item) });
 const newPart = (): TaskPart => ({ id: crypto.randomUUID(), title: "", description: "", hours: Math.max(.5, task.remainingHours / 2), memberId: "", startDate: task.startDate ?? workspace.today, dueDate: task.dueDate, dueTime: task.dueTime ?? "17:00", requirements: task.dna?.requirements ?? [], confirmed: false, checklist: [] });
 const patchPart = (index: number, change: Partial<TaskPart>) => patch({ parts: input.parts?.map((part,i) => i === index ? { ...part,...change } : part) });
 async function check() {
   setBusy(true); setError("");
   try { const result = DATA_MODE === "mock" ? previewResolution(context,input,id,workspace.now) : await resolutionApi.preview(id,input); setPreview(result); setStep(2); }
   catch (e) { setError(e instanceof Error ? e.message : "Dampak belum dapat dihitung."); }
   finally { setBusy(false); }
 }
 async function save(send: boolean) {
   setBusy(true); setError("");
   try { const plan = await run({ kind: "save", id,input,at:workspace.now }); if (!plan) throw new Error("Rencana belum tersimpan."); const next = send ? await run({ kind:"request",id,at:workspace.now }) : plan; setSaved(next); if(send && next?.status==="ready" && !next.approvals.length && preview?.changes.length) setSaved(await run({kind:"apply",id,key:id,at:workspace.now})); }
   catch(e) { setError(e instanceof Error ? e.message : "Rencana belum tersimpan."); }
   finally { setBusy(false); }
 }
 async function apply() { setBusy(true); try { setSaved(await run({ kind:"apply",id,key:id,at:workspace.now })); } catch(e) { setError(e instanceof Error ? e.message : "Rencana belum diterapkan."); } finally { setBusy(false); } }
 return <Modal title="Atur ulang pekerjaan" onClose={onClose} className={styles.dialog}><div className={styles.flow}>
   <p className="small muted">Penyesuaian hanya untuk tugas: <strong>{task.title}</strong></p>
   <ol className={styles.steps} aria-label="Langkah rencana">{["Pilih cara","Cek dampak","Tetapkan rencana"].map((label,i) => <li key={label} aria-current={step === i ? "step" : undefined}>{i+1}. {label}</li>)}</ol>
   <div><h3 ref={heading} tabIndex={-1}>{step === 0 ? "Bagaimana pekerjaan ini bisa dilanjutkan?" : step===2 ? "Tinjau perubahan sebelum ditetapkan" : task.title}</h3><p className="small muted">{hours(task.remainingHours)} tersisa · tenggat {shortDate(task.dueDate)}{task.assignments.length ? ` · ${workspace.memberById(task.assignments[0].memberId)?.name}` : " · belum ada penerima"}</p></div>
   {step === 0 && <><ul className={styles.issues}>{diagnosis.facts.map(text=><li key={text}>{text}</li>)}</ul><div className={styles.options}>{options.filter(option=>diagnosis.choices.includes(option.key)).map(option => <button className={styles.option} type="button" key={option.key} onClick={() => { patch({ strategy: option.key, changes: ["split","support"].includes(option.key) ? [] : [{taskId:task.id,memberId:task.assignments[0]?.memberId,startDate:task.startDate,dueDate:task.dueDate,dueTime:task.dueTime,remainingHours:task.remainingHours,description:task.description}], parts: option.key === "split" ? [newPart(),newPart()] : undefined, support: undefined, hrRequest: undefined }); setStep(1); }}><Icon icon={option.icon} /><span><strong>{STRATEGIES[option.key]}</strong><small>{option.text}</small></span><Icon icon={ArrowRight} size={16} /></button>)}</div></>}
   {step === 1 && <form className={styles.flow} onSubmit={e => { e.preventDefault(); void check(); }}>
     <h3>{STRATEGIES[input.strategy]}</h3>
     {input.strategy !== "split" && input.changes.map((change,index) => { const source = workspace.taskById(change.taskId) ?? task; return <section aria-label={source.title} className={styles.part} key={change.taskId}><div className={styles.row}><strong>{source.title}</strong>{index > 0 && <button className="button secondary" type="button" onClick={() => patch({changes:input.changes.filter((_,i)=>i!==index)})}>Hapus dari rencana</button>}</div><div className={styles.fields}>
       {["reallocate","staffing"].includes(input.strategy) && <MemberChoice title="Penanggung jawab" members={workspace.members} value={change.memberId ?? source.assignments[0]?.memberId ?? ""} onChange={memberId => patchChange(index,{memberId})} />}
       {input.strategy === "reschedule" && <><Field title="Sisa estimasi (jam)"><input className="input" name="hours" type="number" min="0.5" step="0.5" required value={change.remainingHours ?? source.remainingHours} onChange={e=>patchChange(index,{remainingHours:Number(e.target.value)})}/></Field>
       <Field title="Tanggal mulai"><DatePicker name="startDate" aria-label="Tanggal mulai" value={change.startDate ?? source.startDate ?? workspace.today} onChange={startDate=>patchChange(index,{startDate})}/></Field>
       <Field title="Tenggat"><DatePicker name="dueDate" aria-label="Tenggat" min={workspace.today} value={change.dueDate ?? source.dueDate} onChange={dueDate=>patchChange(index,{dueDate})}/></Field>
       <Field title="Jam tenggat (WIB)"><input className="input" name="dueTime" type="time" required value={change.dueTime ?? source.dueTime ?? "17:00"} onChange={e=>patchChange(index,{dueTime:e.target.value})}/></Field></>}
       {input.strategy === "reschedule" && <Field title="Hasil yang diminta" full><textarea name="description" required minLength={10} value={change.description ?? source.description} onChange={e=>patchChange(index,{description:e.target.value,requirementsConfirmed:false})}/></Field>}
       {input.strategy === "reschedule" && <div className={styles.full}><Requirements label="Keahlian untuk hasil tugas" value={change.requirements ?? source.dna?.requirements ?? []} onChange={requirements=>patchChange(index,{requirements,requirementsConfirmed:false})}/></div>}
       {input.strategy === "reschedule" && (change.description !== source.description || change.requirements!==undefined) && <label className={`check-row ${styles.full}`}><input type="checkbox" required checked={change.requirementsConfirmed ?? false} onChange={e=>patchChange(index,{requirementsConfirmed:e.target.checked})}/>Saya sudah memeriksa kembali keahlian, keluaran, dan estimasi untuk lingkup baru.</label>}
     </div></section>; })}
     {input.strategy === "split" && <>{input.parts?.map((part,index)=><section aria-label={`Bagian ${index+1}`} className={styles.part} key={part.id}><div className={styles.row}><h4>Bagian {index+1}</h4>{(input.parts?.length ?? 0)>2 && <button className="button secondary" type="button" onClick={()=>patch({parts:input.parts?.filter((_,i)=>i!==index)})}>Hapus bagian</button>}</div><div className={styles.fields}><Field title="Nama bagian" full><input className="input" name="title" required maxLength={255} value={part.title} onChange={e=>patchPart(index,{title:e.target.value,confirmed:false})}/></Field><Field title="Hasil yang harus diselesaikan" full><textarea name="result" required minLength={10} value={part.description} onChange={e=>patchPart(index,{description:e.target.value,confirmed:false})}/></Field><MemberChoice title="Penerima bagian" members={workspace.members} value={part.memberId ?? ""} onChange={memberId=>patchPart(index,{memberId})}/><Field title="Estimasi bagian (jam)"><input className="input" name="partHours" required type="number" step="0.5" min="0.5" value={part.hours} onChange={e=>patchPart(index,{hours:Number(e.target.value),confirmed:false})}/></Field><Field title="Mulai bagian"><DatePicker name="partStart" aria-label={`Mulai bagian ${index+1}`} value={part.startDate ?? workspace.today} onChange={startDate=>patchPart(index,{startDate})}/></Field><Field title="Tenggat bagian"><DatePicker name="partDue" aria-label={`Tenggat bagian ${index+1}`} min={workspace.today} value={part.dueDate} onChange={dueDate=>patchPart(index,{dueDate})}/></Field><Field title="Langkah yang perlu selesai (satu per baris)" full><textarea name="checklist" value={part.checklist.join("\n")} onChange={e=>patchPart(index,{checklist:e.target.value.split("\n")})}/></Field></div><Requirements label="Keahlian bagian" value={part.requirements} onChange={requirements=>patchPart(index,{requirements,confirmed:false})}/><Field title="Prasyarat bagian (opsional)"><select className="select" name="partDependency" value={part.dependencies?.[0] ?? ""} onChange={e=>patchPart(index,{dependencies:e.target.value?[e.target.value]:[],confirmed:false})}><option value="">Tidak ada prasyarat</option>{input.parts?.filter(p=>p.id!==part.id).map(p=><option key={p.id} value={p.id}>{p.title || "Bagian lain"}</option>)}{workspace.tasks.filter(t=>t.id!==task.id).map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></Field><label className="check-row"><input name="confirmed" type="checkbox" required checked={part.confirmed} onChange={e=>patchPart(index,{confirmed:e.target.checked})}/>Kebutuhan dan estimasi bagian ini sudah sesuai.</label></section>)}<button type="button" className="button secondary" onClick={()=>patch({parts:[...(input.parts ?? []),newPart()]})}>Tambah bagian</button></>}
     {input.strategy === "support" && <section className={styles.part}><h4>Bantuan yang dibutuhkan</h4><div className={styles.fields}><MemberChoice title="Pendamping" members={workspace.members} value={input.support?.memberId ?? ""} onChange={memberId=>patch({support:{memberId,hours:input.support?.hours ?? 1,note:input.support?.note ?? ""}})}/><Field title="Jam bantuan"><input className="input" name="supportHours" type="number" min="0.5" step="0.5" required value={input.support?.hours ?? 1} onChange={e=>patch({support:{memberId:input.support?.memberId ?? "",hours:Number(e.target.value),note:input.support?.note ?? ""}})}/></Field><Field title="Apa yang dibantu?" full><textarea name="supportNote" required minLength={10} value={input.support?.note ?? ""} onChange={e=>patch({support:{memberId:input.support?.memberId ?? "",hours:input.support?.hours ?? 1,note:e.target.value}})}/></Field></div><p className="small muted">Pendamping perlu menerima permintaan ini sebelum rencana ditetapkan.</p></section>}
     {input.strategy === "staffing" && <><button className="button secondary" type="button" onClick={()=>patch({changes: input.changes.length ? [] : [{taskId:task.id}]})}>{input.changes.length ? "Minta bantuan HR dulu" : "Pilih anggota yang sudah tersedia"}</button><Field title="Kebutuhan bantuan untuk HR (opsional)" full><textarea name="hrRequest" value={input.hrRequest ?? ""} onChange={e=>patch({hrRequest:e.target.value})} placeholder="Keahlian, jam, dan batas waktu yang diperlukan"/></Field></>}
     <Field title="Alasan penyesuaian"><textarea name="reason" required minLength={10} maxLength={4000} value={input.reason} onChange={e=>patch({reason:e.target.value})}/><span className="field-hint">Terlihat oleh pihak terkait. Minimal 10 karakter.</span></Field>
     <div className="dialog-actions"><button type="button" className="button secondary" onClick={()=>setStep(0)}>Kembali</button><button type="submit" className="button primary" disabled={busy}>{busy?"Menghitung…":"Cek dampak"}</button></div>
   </form>}
   {step === 2 && preview && <><div className={styles.preview}>
     {preview.changes.filter(t=>!t.isContainer).map(next=>{
       const before=workspace.taskById(next.id);
       const owner=(t:Task)=>workspace.memberById(t.assignments[0]?.memberId)?.name ?? "Belum ada penerima";
       const schedule=(t:Task)=>shortDate(t.startDate ?? workspace.today)+" – "+shortDate(t.dueDate)+" · "+(t.dueTime ?? "17:00")+" WIB";
       const rows=[{label:"Penanggung jawab",old:before ? owner(before) : "Bagian baru",next:owner(next)},{label:"Estimasi tersisa",old:before ? hours(before.remainingHours) : "—",next:hours(next.remainingHours)},{label:"Jadwal",old:before ? schedule(before) : "—",next:schedule(next)}];
       return <section className={styles.previewTask} key={next.id}><h4>{next.title}</h4><dl className={styles.comparison}>{rows.map(row=><div key={row.label}><dt>{row.label}</dt><dd>{row.old !== row.next ? <><span className={styles.before}><span className="sr-only">Sebelumnya: </span>{row.old}</span><Icon icon={ArrowRight} size={16}/><strong><span className="sr-only">Rencana baru: </span>{row.next}</strong></> : <span>{row.next}<small className="muted"> · Tidak berubah</small></span>}</dd></div>)}</dl></section>;
     })}
     {input.support && <section className={styles.previewTask}><h4>Pendamping yang ditambahkan</h4><p><strong>{workspace.memberById(input.support.memberId)?.name}</strong> · {hours(input.support.hours)}</p><p className="small muted">{input.support.note}</p></section>}
     {!!preview.impacts.filter(i=>i.before!==i.after).length && <section className={styles.previewTask}><h4>Dampak pada beban tugas</h4><p className="small muted">Total sisa estimasi seluruh tugas aktif, termasuk bantuan.</p><dl className={styles.comparison}>{preview.impacts.filter(i=>i.before!==i.after).map(i=><div key={i.memberId}><dt>{workspace.memberById(i.memberId)?.name}</dt><dd><span className={styles.before}>{hours(i.before)}</span><Icon icon={ArrowRight} size={16}/><strong>{hours(i.after)}</strong></dd></div>)}</dl></section>}
   </div>
   {input.changes.some(c=>c.requirementsConfirmed) && <p className={styles.confirmed}><Icon icon={Check} size={16}/>Kebutuhan, hasil, dan estimasi baru sudah diperiksa.</p>}
   {!!preview.blockers.length && <ul className={styles.issues} role="alert">{preview.blockers.map(text=><li key={text}><strong>Perlu diperbaiki:</strong> {text}</li>)}</ul>}
   {!!preview.warnings.length && <ul className={styles.issues}>{preview.warnings.map(text=><li key={text}>{text}</li>)}</ul>}
   {!!preview.approvals.length && <p className="small">Perlu jawaban: {preview.approvals.map(a=>a.kind==="hr"?"HR":workspace.memberById(a.memberId ?? "")?.name).join(", ")}. Beban belum berubah selama menunggu.</p>}
   {saved && ["draft","waiting","ready"].includes(saved.status) && DATA_MODE === "api" && <button className="button secondary" type="button" disabled={busy} onClick={async()=>{setBusy(true);try{setNarrative(await resolutionApi.explain(saved.id,saved.revision,[...preview.changes.map(t=>t.id),...preview.impacts.map(i=>i.memberId)]));}catch(e){setError(e instanceof Error?e.message:"Penjelasan belum tersedia.");}finally{setBusy(false);}}}>Muat penjelasan AI</button>}
   {narrative && <aside className={styles.issues}><strong>{narrative.source==="ai"?"Penjelasan AI":"Ringkasan berdasarkan aturan"}</strong><p>{narrative.summary}</p>{narrative.reasons.map((reason,i)=><p key={i}>{reason.text}</p>)}</aside>}
   {saved && <p role="status"><Badge tone={saved.status==="applied"?"ok":"neutral"}>{labels[saved.status]}</Badge> {saved.status==="waiting"?"Permintaan tersedia di halaman pihak terkait.":saved.status==="applied"?"Tugas dan beban sudah diperbarui.":"Rencana tersimpan; tugas aktif belum berubah."}</p>}
   <div className="dialog-actions">{!["applied","waiting"].includes(saved?.status ?? "") && <><button type="button" className="button secondary" disabled={busy || saved?.status==="waiting"} onClick={()=>{setSaved(undefined);setStep(1);}}>Ubah rencana</button><button type="button" className="button secondary" disabled={busy || saved?.status==="waiting"} onClick={()=>void save(false)}>Simpan draf</button>{saved?.status==="ready"?<button className="button primary" type="button" disabled={busy} onClick={()=>void apply()}>Tetapkan rencana</button>:<button className="button primary" type="button" disabled={busy || preview.blockers.length > 0 || saved?.status==="waiting"} onClick={()=>void save(true)}> {preview.approvals.length?"Kirim permintaan jawaban":"Tetapkan rencana"}</button>}</>}{["applied","waiting"].includes(saved?.status ?? "") && <button className="button secondary" type="button" onClick={onClose}>{saved?.status==="applied"?"Selesai":"Tutup"}</button>}</div></>}
   {error && <p className="field-error" role="alert" tabIndex={-1} ref={errorElement}>{error}</p>}
 </div></Modal>;
}
export function ResolutionInbox({ taskId }: { taskId?: string }) {
 const { workspace, account, plans, run, error: loadError } = useResolutionActions();
 const [error,setError] = useState("");
 const [busy,setBusy] = useState(false);
 const [notes,setNotes] = useState<Record<string,string>>({});
 const manager = account?.role === "manager", hr = account?.role === "hr";
 const supports = workspace.tasks.filter(t => account?.memberId && t.status !== "selesai" && t.supportAssignments?.some(a => a.memberId === account.memberId && !a.completedAt) && (!taskId || t.id === taskId));
 const shown = plans.filter(p => (!taskId || p.input.taskId === taskId) && visibleResolution(p,account,workspace.tasks)
   && !(p.status === "applied" && !manager && !hr && p.input.support?.memberId === account?.memberId));
 async function act(operation: ResolutionOperation) {
   setBusy(true); setError("");
   try { await run(operation); } catch(e) { setError(e instanceof Error ? e.message : "Perubahan belum tersimpan."); } finally { setBusy(false); }
 }
 if (!shown.length && !supports.length && !loadError) return null;
 return <section className={`card ${styles.inbox}`} aria-label="Rencana penyesuaian">
   <header className={styles.sectionHead}><Icon icon={hr ? LifeBuoy : supports.length && !shown.length ? Handshake : ArrowRightLeft} size={20}/><h2>{hr ? "Permintaan bantuan tim" : supports.length && !shown.length ? "Tugas pendampingan" : "Penyesuaian pekerjaan"}</h2></header>
   {loadError && <p role="alert">{loadError}</p>}
   {shown.map(plan => {
     const task = workspace.taskById(plan.input.taskId);
     const own = plan.approvals.find(a => a.status === "pending" && isOwnApproval(a,account));
     const note = notes[plan.id] ?? "";
     const supportMember = plan.input.support && workspace.memberById(plan.input.support.memberId);
     const parts = plan.input.parts?.filter(part => manager || part.memberId === account?.memberId) ?? [];
     return <article className={styles.plan} key={plan.id}>
       <div className={styles.row}><div className={styles.planTitle}><h3>{taskId ? STRATEGIES[plan.input.strategy] : task?.title ?? "Rencana pekerjaan"}</h3>{!taskId && <span className="small muted">{STRATEGIES[plan.input.strategy]}</span>}</div><Badge tone={plan.status === "applied" ? "ok" : plan.status === "stale" ? "warn" : "neutral"}>{labels[plan.status]}</Badge></div>
       {hr ? <div className={styles.request}><strong>Bantuan yang dibutuhkan</strong><p>{plan.input.hrRequest || plan.input.reason}</p>{plan.input.hrRequest && <p className="small muted">Alasan: {plan.input.reason}</p>}<p className="small muted">HR menindaklanjuti kebutuhan anggota. Manajer tetap menetapkan penerima tugas.</p></div> : <>
         {plan.status !== "applied" && <p className={styles.prose}>{plan.input.reason}</p>}
         {!!parts.length && !(taskId && plan.status === "applied") && <div className={styles.partList}>{parts.map(part => <div className={styles.partItem} key={part.id}><Icon icon={GitFork} size={18}/><div><strong>{part.title}</strong><p className="small muted">{workspace.memberById(part.memberId ?? "")?.name ?? "Penerima belum dipilih"} · {hours(part.hours)} · Tenggat {shortDate(part.dueDate)}</p><p className="small">Hasil yang diminta: {part.description}</p></div></div>)}</div>}
         {plan.input.support && supportMember && !(taskId && plan.status === "applied") && <div className={styles.supportPerson}><Person member={supportMember} sub={`Pendamping · ${hours(plan.input.support.hours)}`}/><p>{plan.input.support.note}</p></div>}
         {plan.input.strategy !== "split" && plan.input.strategy !== "support" && <div className={styles.partList}>{plan.input.changes.filter(c=>manager || Boolean(account?.memberId && (c.memberId===account.memberId || workspace.taskById(c.taskId)?.assignments.some(a=>a.memberId===account.memberId)))).map(c => <div key={c.taskId} className={styles.partItem}><Icon icon={CalendarClock} size={18}/><div><strong>{workspace.taskById(c.taskId)?.title ?? "Tugas terkait"}</strong><p className="small muted">{workspace.memberById(c.memberId ?? task?.assignments[0]?.memberId ?? "")?.name ?? "Penerima belum dipilih"} · {hours(c.remainingHours ?? task?.remainingHours ?? 0)} · Tenggat {shortDate(c.dueDate ?? task?.dueDate ?? workspace.today)}</p></div></div>)}</div>}
       </>}
       {!!plan.approvals.filter(a=>!own || !isOwnApproval(a,account)).length && <div className={styles.approvals}>{plan.approvals.filter(a=>!own || !isOwnApproval(a,account)).map((a,i) => <p className="small" key={i}><strong>{a.kind === "hr" ? "HR" : workspace.memberById(a.memberId ?? "")?.name ?? "Anggota terkait"}</strong><span className="muted"> — {a.status === "pending" ? "Menunggu jawaban" : a.status === "accepted" ? "Menyetujui" : "Meminta perubahan"}{a.note ? ` · ${a.note}` : ""}</span></p>)}</div>}
       {manager && plan.audit && <details className="disclosure"><summary>Alasan dan riwayat perubahan</summary><div className={styles.history}><p>{plan.input.reason}</p>{plan.audit.after.filter(t => !t.isContainer).map(after => {
         const before = plan.audit?.before.find(t => t.id === after.id);
         return <p className="small" key={after.id}><strong>{after.title}</strong><br/>{before ? `${hours(before.remainingHours)} → ` : "Bagian baru: "}{hours(after.remainingHours)} · Tenggat {before && before.dueDate !== after.dueDate ? `${shortDate(before.dueDate)} → ` : ""}{shortDate(after.dueDate)}</p>;
       })}</div></details>}
       {own && plan.status === "waiting" && <form className={styles.response} onSubmit={e => { e.preventDefault(); void act({kind:"answer",id:plan.id,accept:true,note,at:workspace.now}); }}>
         <Field title={hr ? "Catatan tindak lanjut (opsional)" : "Catatan untuk manajer (opsional)"}><textarea className="input" name="response" rows={2} value={note} placeholder={hr ? "Contoh: sedang mencari anggota yang tersedia" : "Sampaikan hal yang perlu diperhatikan"} onChange={e=>setNotes({...notes,[plan.id]:e.target.value})}/><span className="field-hint">Wajib diisi jika meminta perubahan.</span></Field>
         <div className="page-actions"><button className="button primary" type="submit" disabled={busy}><Icon icon={Check} size={16}/>{hr ? "Konfirmasi tindak lanjut" : "Terima penyesuaian"}</button><button className="button secondary" type="button" disabled={busy} onClick={()=>{if(note.trim().length < 10){setError("Jelaskan perubahan yang diperlukan, minimal 10 karakter.");return;} void act({kind:"answer",id:plan.id,accept:false,note,at:workspace.now});}}>Minta perubahan</button></div>
       </form>}
       {manager && !["applied","cancelled"].includes(plan.status) && <div className="page-actions">{plan.status === "ready" && <button className="button primary" type="button" disabled={busy} onClick={()=>void act({kind:"apply",id:plan.id,key:plan.id,at:workspace.now})}>Tetapkan rencana</button>}{["draft","stale","ready"].includes(plan.status) && <ResolutionLauncher taskId={plan.input.taskId} existing={plan}/>}<button className="button secondary" type="button" disabled={busy} onClick={()=>void act({kind:"cancel",id:plan.id,at:workspace.now})}>Batalkan rencana</button></div>}
     </article>;
   })}
   {supports.map(task => {const support = task.supportAssignments!.find(a=>a.memberId === account?.memberId && !a.completedAt)!;const primary=workspace.memberById(task.assignments[0]?.memberId);return <article className={styles.plan} key={task.id}><div className={styles.row}><h3>{task.title}</h3><Badge tone="neutral">Pendamping · {hours(support.hours)}</Badge></div><p className={styles.prose}>{support.note}</p><p className="small muted">Bekerja bersama {primary?.name ?? "penanggung jawab"} · Tenggat {shortDate(task.dueDate)} · {task.dueTime ?? "17:00"} WIB</p><div className="page-actions"><Link className="button secondary" href={`/saya/tugas/${task.id}`}>Lihat tugas<Icon icon={ArrowRight} size={16}/></Link><button className="button primary" disabled={busy} onClick={()=>void act({kind:"supportDone",id:task.id,at:workspace.now})}><Icon icon={Check} size={16}/>Bantuan selesai</button></div></article>;})}
   {error && <p className="field-error" role="alert">{error}</p>}
 </section>;
}
export function TaskFamily({ task }: { task: Task }) {
 const { tasks, taskById, memberById } = useDemo(); const account=useSession();
 const parent = task.parentTaskId ? taskById(task.parentTaskId) : undefined;
 const parentLabel = parent?.title ?? task.parentTaskTitle;
 const children = tasks.filter(t=>t.parentTaskId === task.id);
 if (!parentLabel && !children.length && !task.supportAssignments?.length) return null;
 return <section className={`card ${styles.inbox}`}><header className={styles.sectionHead}><Icon icon={task.isContainer ? GitFork : Handshake} size={20}/><h2>{task.isContainer ? "Bagian pekerjaan" : parentLabel ? "Tugas terkait" : "Pendamping tugas"}</h2></header>
   {parentLabel && <p className="small">Bagian dari {account?.role === "manager" && parent ? <Link href={`/tugas/${parent.id}`}>{parentLabel}</Link> : parentLabel}</p>}
   {!!children.length && <><p className="small muted">{children.filter(t=>t.status === "selesai").length} dari {children.length} bagian selesai</p><div className={styles.partList}>{children.map(t=><Link className={styles.partItem} key={t.id} href={`/tugas/${t.id}`}><Icon icon={GitFork} size={18}/><div><strong>{t.title}</strong><p className="small muted">{memberById(t.assignments[0]?.memberId)?.name ?? "Belum ditetapkan"} · {hours(t.remainingHours)} tersisa · Tenggat {shortDate(t.dueDate)} · {t.status === "selesai" ? "Selesai" : "Belum selesai"}</p><p className="small">Hasil yang diminta: {t.description}</p></div><Icon icon={ArrowRight} size={16}/></Link>)}</div></>}
   {!!task.originalChecklist?.length && <details className="disclosure"><summary>Langkah sebelum tugas dibagi</summary><ul>{task.originalChecklist.map(item=><li key={item.id}>{item.text} · {item.done ? "Sudah selesai sebelum pembagian" : "Dilanjutkan pada bagian pekerjaan"}</li>)}</ul></details>}
   {task.supportAssignments?.map(a=>{const member=memberById(a.memberId);return <div className={styles.supportPerson} key={a.memberId}><div className={styles.row}>{member ? <Person member={member} sub={`Pendamping · ${hours(a.hours)}`}/> : <strong>Anggota tidak tersedia</strong>}<Badge tone={a.completedAt ? "ok" : "neutral"}>{a.completedAt ? "Bantuan selesai" : "Sedang membantu"}</Badge></div><p>{a.note}</p></div>;})}
 </section>;
}
