"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckSquare2, FileCheck2, Pencil, Plus, Settings2, Trash2 } from "lucide-react";
import { Badge, Modal } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { DATA_MODE, request } from "@/lib/api";
import { canExecuteTask, canConfigureTask, canReviewTask } from "@/lib/task-permissions";
import type { Task } from "@/lib/demo/types";

export function WorkExecution({ task }: { task: Task }) {
  const { dispatch, now, memberById } = useDemo();
  const account = useSession();
  const manager = account?.role === "manager";
  const writable = canExecuteTask(task, account);
  const configurable = DATA_MODE === "mock" && canConfigureTask(task, account);
  const reviewable = canReviewTask(task, account);
  const [busy,setBusy] = useState(false);
  const [step, setStep] = useState("");
  const [editor, setEditor] = useState<"checklist" | "result" | "settings" | null>(null);
  const [note, setNote] = useState("");
  const [url, setUrl] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const checklist = task.checklist ?? [];
  const completed = checklist.filter(item => item.done).length;
  const hasResults = task.assignments.length > 0 || task.status === "selesai" || Boolean(task.resultNote || task.deliverableUrl);
  const safeUrl = task.deliverableUrl && /^https?:\/\//i.test(task.deliverableUrl) ? task.deliverableUrl : undefined;

  async function persist(patch: Partial<Task>) {
    if (busy) return false;
    if (DATA_MODE === "mock") { dispatch({type:"updateTask",id:task.id,patch}); return true; }
    setBusy(true);setError("");
    try { const result=await request<{task:Task}>(`/tasks/${encodeURIComponent(task.id)}/execution-data`,{method:"PATCH",body:JSON.stringify(patch)});dispatch({type:"upsertTask",task:result.task});return true; }
    catch(e) { setError(e instanceof Error?e.message:"Hasil belum tersimpan.");return false; }
    finally {setBusy(false);}
  }
  async function review(approve:boolean) {
    if (!reviewable || busy) return;
    if (!approve && reviewNote.trim().length < 10) {setFeedback("Tulis catatan perbaikan minimal 10 karakter.");return;}
    if (DATA_MODE === "mock") dispatch({type:"reviewWork",id:task.id,approve,actor:account!.name,at:now,note:reviewNote});
    else {setBusy(true);setError("");try{const result=await request<{task:Task}>(`/tasks/${encodeURIComponent(task.id)}/review-work`,{method:"POST",body:JSON.stringify({approve,note:reviewNote})});dispatch({type:"upsertTask",task:result.task});}catch(e){setError(e instanceof Error?e.message:"Tinjauan belum tersimpan.");return;}finally{setBusy(false);}}
    setFeedback(approve?"Hasil disetujui.":"Hasil dikembalikan untuk perbaikan.");
  }
  async function saveResult(event: React.FormEvent) {
    event.preventDefault();
    if (!writable) return;
    const target = url.trim();
    if (target) {
      try { if (!["http:", "https:"].includes(new URL(target).protocol)) throw new Error(); }
      catch { setError("Gunakan tautan http atau https yang lengkap."); return; }
    }
    if (await persist({resultNote:note.trim(),deliverableUrl:target})) {setEditor(null); setFeedback("Hasil pekerjaan disimpan.");}
  }

  return <div className="work-execution">
    {error && !editor && <p role="alert" className="field-error">{error}</p>}
    {task.workStage === "review" && task.status !== "selesai" && <section className="work-review">
      <Badge tone="warn">Menunggu persetujuan manager</Badge>
      <p>{manager ? "Periksa hasil sebelum menyetujui atau meminta perbaikan." : "Hasilmu sudah diajukan. Tunggu keputusan manager sebelum memperbarui pengerjaan."}</p>
      <aside className="work-note"><strong>Hasil yang diajukan</strong><p>{task.resultNote || "Ringkasan hasil belum ditambahkan."}</p>{safeUrl && <a className="text-link" href={safeUrl} target="_blank" rel="noopener noreferrer">Buka bukti hasil</a>}</aside>
      {reviewable && <>
        <label className="field"><span className="field-label">Catatan tinjauan (wajib jika dikembalikan)</span><textarea aria-label="Catatan tinjauan (wajib jika dikembalikan)" value={reviewNote} onChange={event => setReviewNote(event.target.value)} /></label>
        <div className="page-actions">
          <button type="button" className="button secondary" disabled={busy} onClick={() => void review(false)}>Kembalikan untuk perbaikan</button>
          <button type="button" className="button primary" disabled={busy || checklist.some(item => !item.done)} onClick={() => void review(true)}>Setujui hasil</button>
        </div>
      </>}
    </section>}
    {task.blockedReason && <aside className="work-note"><strong>Hambatan pekerjaan</strong><p>{task.blockedReason}</p>{task.blockerMemberId && <p className="small muted">Menunggu {memberById(task.blockerMemberId)?.name ?? "anggota terkait"}</p>}</aside>}
    {task.reviewNote && <aside className="work-note"><strong>Catatan tinjauan</strong><p>{task.reviewNote}</p></aside>}

    <section className="work-section" aria-label="Yang perlu diselesaikan">
      <div className="work-section-heading">
        <span className="work-section-icon" aria-hidden="true"><CheckSquare2 size={18} /></span><div><h3>Yang perlu diselesaikan</h3><p className="muted small">{checklist.length ? `${completed} dari ${checklist.length} langkah selesai` : (configurable ? "Tambahkan langkah untuk memperjelas hasil yang diharapkan." : "Manager belum menambahkan langkah penyelesaian.")}</p></div>
        {configurable && <button type="button" className="button secondary" onClick={() => { setStep(""); setError(""); setEditor("checklist"); }}><Plus size={16} />Tambah langkah</button>}
      </div>
      {checklist.length > 0 && <progress className="work-progress" aria-label="Langkah yang sudah selesai" max={checklist.length} value={completed} />}
      {checklist.length > 0 && <ul className="work-checklist">{checklist.map(item => <li key={item.id}>
        <label><input type="checkbox" checked={item.done} disabled={!writable || busy} onChange={() => { if (writable) void persist({checklist:checklist.map(row=>row.id===item.id?{...row,done:!row.done}:row)}); }} /><span>{item.text}</span></label>
        {configurable && <button type="button" className="icon-button" aria-label={`Hapus langkah ${item.text}`} onClick={() => dispatch({ type: "updateTask", id: task.id, patch: { checklist: checklist.filter(row => row.id !== item.id) } })}><Trash2 size={16} /></button>}
      </li>)}</ul>}
    </section>

    {hasResults && task.workStage !== "review" && <section className="work-section" aria-label="Hasil pekerjaan">
      <div className="work-section-heading">
        <span className="work-section-icon" aria-hidden="true"><FileCheck2 size={18} /></span><div><h3>Hasil pekerjaan</h3><p className="muted small">{task.resultNote || task.deliverableUrl ? "Hasil yang dicatat oleh penanggung jawab." : writable ? "Catat hasil yang sudah tersedia untuk tugas ini." : "Menunggu hasil dari penanggung jawab."}</p></div>
        <div className="work-result-actions">{writable && <button type="button" className="button secondary" onClick={() => { setNote(task.resultNote ?? ""); setUrl(task.deliverableUrl ?? ""); setError(""); setEditor("result"); }}><Pencil size={16} />{task.resultNote || task.deliverableUrl ? "Ubah hasil" : "Tulis hasil"}</button>}</div>
      </div>
      {task.resultNote && <p className="work-result-copy">{task.resultNote}</p>}
      {safeUrl && <a className="text-link" href={safeUrl} target="_blank" rel="noopener noreferrer">Buka hasil pekerjaan</a>}
    </section>}

    {configurable && <section className="work-settings-actions" aria-label="Aturan tugas"><div><h3 className="work-settings-title"><Settings2 size={18} aria-hidden="true" />Aturan tugas</h3><dl className="work-settings-summary"><div><dt>Persetujuan hasil</dt><dd>{task.requiresReview ? "Oleh manager" : "Tidak diperlukan"}</dd></div><div><dt>Pengulangan</dt><dd>{task.recurrence ? ({ daily: "Setiap hari", weekly: "Setiap minggu", monthly: "Setiap bulan" }[task.recurrence]) : "Tidak berulang"}</dd></div></dl></div><button type="button" className="button secondary" onClick={() => setEditor("settings")}><Settings2 size={16} />Pengaturan tugas</button></section>}
    {task.nextOccurrenceId && manager && <Link className="button secondary" href={`/tugas/${task.nextOccurrenceId}/kebutuhan`}>Periksa kebutuhan siklus berikutnya</Link>}
    {task.pendingHandover && manager && <aside className="work-note"><strong>{task.replacementOffer ? "Menunggu jawaban pengganti" : "Rencana serah terima"}</strong><p>{task.pendingHandover.note}</p><p className="small muted">Penanggung jawab saat ini tetap berlaku sampai pengganti ditetapkan atau menerima tawaran.</p><div className="page-actions">{!task.replacementOffer && <Link className="button secondary" href={`/tugas/${task.id}/kandidat`}>Lanjut pilih pengganti</Link>}<button type="button" className="button secondary" onClick={() => dispatch({ type: "updateTask", id: task.id, patch: { pendingHandover: undefined, replacementOffer: undefined } })}>Batalkan rencana serah terima</button></div></aside>}
    {!!task.handovers?.length && <details className="disclosure"><summary>Riwayat serah terima ({task.handovers.length})</summary><div className="work-form spaced">{task.handovers.map((handover, index) => <article className="work-note" key={handover.at + index}><strong>{handover.from.map(id => memberById(id)?.name ?? id).join(", ")} → {handover.to.map(id => memberById(id)?.name ?? id).join(", ")}</strong><p>{handover.note}</p>{handover.resultNote && <p>Hasil saat dipindah: {handover.resultNote}</p>}{handover.checklist.map((item, row) => <p key={row} className="small">{item.done ? "Selesai" : "Belum"}: {item.text}</p>)}<p className="small muted">{handover.actor} · {handover.at.slice(0, 10)}</p></article>)}</div></details>}
    {feedback && <p role="status" className="small work-feedback">{feedback}</p>}

    {editor === "settings" && configurable && <Modal title="Pengaturan tugas" onClose={() => setEditor(null)}>
      <div className="work-form">
        <label className="check-row"><input type="checkbox" disabled={task.workStage === "review"} checked={task.requiresReview ?? false} onChange={event => dispatch({ type: "updateTask", id: task.id, patch: { requiresReview: event.target.checked } })} /><span>Hasil perlu persetujuan manager</span></label>
        <label className="field"><span className="field-label">Pengulangan tugas</span><select className="select" aria-label="Pengulangan tugas" value={task.recurrence ?? ""} onChange={event => dispatch({ type: "updateTask", id: task.id, patch: { recurrence: (event.target.value || undefined) as Task["recurrence"] } })}><option value="">Sekali saja</option><option value="daily">Setiap hari</option><option value="weekly">Setiap minggu</option><option value="monthly">Setiap bulan</option></select><span className="field-hint">Siklus berikutnya dibuat setelah selesai. Penerima dan kapasitas diperiksa ulang.</span></label>
      </div>
      <div className="dialog-actions"><button type="button" className="button primary" onClick={() => setEditor(null)}>Selesai</button></div>
    </Modal>}
    {editor === "checklist" && configurable && <Modal title="Tambah langkah" onClose={() => setEditor(null)}><form className="work-form" onSubmit={event => {
      event.preventDefault(); if (!step.trim() || !configurable) return;
      dispatch({ type: "updateTask", id: task.id, patch: { checklist: [...checklist, { id: crypto.randomUUID(), text: step.trim(), done: false }] } }); setEditor(null); setFeedback("Langkah ditambahkan.");
    }}><label className="field"><span className="field-label">Apa yang perlu diselesaikan?</span><input className="input" data-autofocus required maxLength={180} value={step} onChange={event => setStep(event.target.value)} placeholder="Contoh: Undangan sudah dikirim ke seluruh peserta" /></label><div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setEditor(null)}>Batal</button><button className="button primary">Tambah langkah</button></div></form></Modal>}
    {editor === "result" && writable && <Modal title="Catat hasil pekerjaan" onClose={() => setEditor(null)}><form className="work-form" onSubmit={saveResult}>
      <label className="field"><span className="field-label">Ringkasan hasil atau perkembangan</span><textarea aria-label="Ringkasan hasil atau perkembangan" data-autofocus value={note} onChange={event => setNote(event.target.value)} placeholder="Tuliskan hasil yang sudah tersedia dan yang perlu dilanjutkan." /></label>
      <label className="field"><span className="field-label">Tautan hasil atau berkas (opsional)</span><input className="input" type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://…" /></label>
      {error && <p role="alert" className="field-error">{error}</p>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setEditor(null)}>Batal</button><button className="button primary" disabled={busy}>Simpan hasil</button></div>
    </form></Modal>}
  </div>;
}
