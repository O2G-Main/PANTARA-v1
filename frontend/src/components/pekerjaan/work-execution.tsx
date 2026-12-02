"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckSquare2, FileCheck2, Pencil, Plus, Settings2, Trash2 } from "lucide-react";
import { Badge, Modal } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { DATA_MODE } from "@/lib/api";
import type { Task } from "@/lib/demo/types";

export function WorkExecution({ task, onComplete, onEditCompletedResult }: { task: Task; onComplete?: () => void; onEditCompletedResult?: () => void }) {
  const { dispatch, now, memberById } = useDemo();
  const account = useSession();
  const manager = account?.role === "manager";
  const mine = task.assignments.some(assignment => assignment.memberId === account?.memberId);
  const writable = DATA_MODE === "mock" && (manager || mine) && task.status !== "selesai" && task.workStage !== "review";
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

  function saveResult(event: React.FormEvent) {
    event.preventDefault();
    if (!writable) return;
    const target = url.trim();
    if (target) {
      try { if (!["http:", "https:"].includes(new URL(target).protocol)) throw new Error(); }
      catch { setError("Gunakan tautan http atau https yang lengkap."); return; }
    }
    dispatch({ type: "updateTask", id: task.id, patch: { resultNote: note.trim() || undefined, deliverableUrl: target || undefined } });
    setEditor(null); setFeedback("Hasil pekerjaan disimpan.");
  }

  return <div className="work-execution">
    {task.workStage === "review" && task.status !== "selesai" && <section className="work-review">
      <Badge tone="warn">Menunggu persetujuan manager</Badge>
      <p>Periksa hasil berikut sebelum menyetujui atau meminta perbaikan.</p>
      <aside className="work-note"><strong>Hasil yang diajukan</strong><p>{task.resultNote || "Ringkasan hasil belum ditambahkan."}</p>{safeUrl && <a className="text-link" href={safeUrl} target="_blank" rel="noopener noreferrer">Buka bukti hasil</a>}</aside>
      {manager && DATA_MODE === "mock" && <>
        <label className="field"><span className="field-label">Catatan tinjauan (wajib jika dikembalikan)</span><textarea aria-label="Catatan tinjauan (wajib jika dikembalikan)" value={reviewNote} onChange={event => setReviewNote(event.target.value)} /></label>
        <div className="page-actions">
          <button type="button" className="button secondary" onClick={() => {
            if (reviewNote.trim().length < 10) return setFeedback("Tulis catatan perbaikan minimal 10 karakter.");
            dispatch({ type: "reviewWork", id: task.id, approve: false, actor: account.name, at: now, note: reviewNote }); setFeedback("Hasil dikembalikan untuk perbaikan.");
          }}>Kembalikan untuk perbaikan</button>
          <button type="button" className="button primary" disabled={checklist.some(item => !item.done)} onClick={() => {
            dispatch({ type: "reviewWork", id: task.id, approve: true, actor: account.name, at: now, note: reviewNote }); setFeedback("Hasil disetujui.");
          }}>Setujui hasil</button>
        </div>
      </>}
    </section>}
    {task.blockedReason && <aside className="work-note"><strong>Hambatan pekerjaan</strong><p>{task.blockedReason}</p>{task.blockerMemberId && <p className="small muted">Menunggu {memberById(task.blockerMemberId)?.name ?? "anggota terkait"}</p>}</aside>}
    {task.reviewNote && <aside className="work-note"><strong>Catatan tinjauan</strong><p>{task.reviewNote}</p></aside>}

    <section className="work-section" aria-label="Checklist hasil">
      <div className="work-section-heading">
        <span className="work-section-icon" aria-hidden="true"><CheckSquare2 size={18} /></span>
        <div><h3>Checklist hasil</h3><p className="muted small">{checklist.length ? `${completed} dari ${checklist.length} langkah selesai` : "Langkah yang perlu dipenuhi sebelum tugas selesai."}</p></div>
        {manager && writable && <button type="button" className="button secondary" onClick={() => { setStep(""); setError(""); setEditor("checklist"); }}><Plus size={16} />Tambah checklist</button>}
      </div>
      {checklist.length > 0 && <progress className="work-progress" aria-label="Checklist selesai" max={checklist.length} value={completed} />}
      <ul className="work-checklist">{checklist.map(item => <li key={item.id}>
        <label><input type="checkbox" checked={item.done} disabled={!writable} onChange={() => dispatch({ type: "updateTask", id: task.id, patch: { checklist: checklist.map(row => row.id === item.id ? { ...row, done: !row.done } : row) } })} /><span>{item.text}</span></label>
        {manager && writable && <button type="button" className="icon-button" aria-label={`Hapus langkah ${item.text}`} onClick={() => dispatch({ type: "updateTask", id: task.id, patch: { checklist: checklist.filter(row => row.id !== item.id) } })}><Trash2 size={16} /></button>}
      </li>)}</ul>
    </section>

    {hasResults && task.workStage !== "review" && <section className="work-section" aria-label="Hasil pekerjaan">
      <div className="work-section-heading">
        <span className="work-section-icon" aria-hidden="true"><FileCheck2 size={18} /></span>
        <div><h3>Hasil pekerjaan</h3><p className="muted small">Ringkasan dan berkas untuk ditinjau atau dilanjutkan.</p></div>
        <div className="work-result-actions">{writable && <button type="button" className="button secondary" onClick={() => { setNote(task.resultNote ?? ""); setUrl(task.deliverableUrl ?? ""); setError(""); setEditor("result"); }}><Pencil size={16} />{task.resultNote || task.deliverableUrl ? "Ubah hasil" : "Tulis hasil"}</button>}
        {onComplete && manager && task.workStage !== "blocked" && <button type="button" className="button primary" disabled={checklist.some(item => !item.done)} onClick={onComplete}>{task.requiresReview ? "Ajukan hasil" : "Selesaikan tugas"}</button>}
        {onEditCompletedResult && manager && <button type="button" className="button secondary" onClick={onEditCompletedResult}><Pencil size={16} />Ubah hasil</button>}</div>
      </div>
      {task.resultNote ? <p className="work-result-copy">{task.resultNote}</p> : <p className="muted small">Hasil belum ditambahkan.</p>}
      {safeUrl && <a className="text-link" href={safeUrl} target="_blank" rel="noopener noreferrer">Buka hasil pekerjaan</a>}
      {onComplete && checklist.some(item => !item.done) && <p className="small muted">Selesaikan checklist sebelum mengajukan hasil.</p>}
    </section>}

    {manager && DATA_MODE === "mock" && task.status !== "selesai" && <div className="work-settings-actions"><p className="small muted">{task.requiresReview ? "Perlu persetujuan manager" : "Selesai tanpa tinjauan"}{task.recurrence ? " · " + ({ daily: "Harian", weekly: "Mingguan", monthly: "Bulanan" }[task.recurrence]) : " · Sekali saja"}</p><button type="button" className="button secondary" onClick={() => setEditor("settings")}><Settings2 size={16} />Pengaturan tugas</button></div>}
    {task.nextOccurrenceId && manager && <Link className="button secondary" href={`/tugas/${task.nextOccurrenceId}/kebutuhan`}>Periksa kebutuhan siklus berikutnya</Link>}
    {task.pendingHandover && manager && <aside className="work-note"><strong>{task.replacementOffer ? "Menunggu jawaban pengganti" : "Rencana serah terima"}</strong><p>{task.pendingHandover.note}</p><p className="small muted">Penanggung jawab saat ini tetap berlaku sampai pengganti ditetapkan atau menerima tawaran.</p><div className="page-actions">{!task.replacementOffer && <Link className="button secondary" href={`/tugas/${task.id}/kandidat`}>Lanjut pilih pengganti</Link>}<button type="button" className="button secondary" onClick={() => dispatch({ type: "updateTask", id: task.id, patch: { pendingHandover: undefined, replacementOffer: undefined } })}>Batalkan rencana serah terima</button></div></aside>}
    {!!task.handovers?.length && <details className="disclosure"><summary>Riwayat serah terima ({task.handovers.length})</summary><div className="work-form spaced">{task.handovers.map((handover, index) => <article className="work-note" key={handover.at + index}><strong>{handover.from.map(id => memberById(id)?.name ?? id).join(", ")} → {handover.to.map(id => memberById(id)?.name ?? id).join(", ")}</strong><p>{handover.note}</p>{handover.resultNote && <p>Hasil saat dipindah: {handover.resultNote}</p>}{handover.checklist.map((item, row) => <p key={row} className="small">{item.done ? "Selesai" : "Belum"}: {item.text}</p>)}<p className="small muted">{handover.actor} · {handover.at.slice(0, 10)}</p></article>)}</div></details>}
    {feedback && <p role="status" className="small work-feedback">{feedback}</p>}

    {editor === "settings" && <Modal title="Pengaturan tugas" onClose={() => setEditor(null)}>
      <div className="work-form">
        <label className="check-row"><input type="checkbox" disabled={task.workStage === "review"} checked={task.requiresReview ?? false} onChange={event => dispatch({ type: "updateTask", id: task.id, patch: { requiresReview: event.target.checked } })} /><span>Hasil perlu persetujuan manager</span></label>
        <label className="field"><span className="field-label">Pengulangan tugas</span><select className="select" aria-label="Pengulangan tugas" value={task.recurrence ?? ""} onChange={event => dispatch({ type: "updateTask", id: task.id, patch: { recurrence: (event.target.value || undefined) as Task["recurrence"] } })}><option value="">Sekali saja</option><option value="daily">Setiap hari</option><option value="weekly">Setiap minggu</option><option value="monthly">Setiap bulan</option></select><span className="field-hint">Siklus berikutnya dibuat setelah selesai. Penerima dan kapasitas diperiksa ulang.</span></label>
      </div>
      <div className="dialog-actions"><button type="button" className="button primary" onClick={() => setEditor(null)}>Selesai</button></div>
    </Modal>}
    {editor === "checklist" && <Modal title="Tambah checklist" onClose={() => setEditor(null)}><form className="work-form" onSubmit={event => {
      event.preventDefault(); if (!step.trim() || !manager || !writable) return;
      dispatch({ type: "updateTask", id: task.id, patch: { checklist: [...checklist, { id: crypto.randomUUID(), text: step.trim(), done: false }] } }); setEditor(null); setFeedback("Checklist ditambahkan.");
    }}><label className="field"><span className="field-label">Langkah atau hasil yang diperlukan</span><input className="input" data-autofocus required maxLength={180} value={step} onChange={event => setStep(event.target.value)} placeholder="Contoh: Daftar peserta sudah dikonfirmasi" /></label><div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setEditor(null)}>Batal</button><button className="button primary">Tambah langkah</button></div></form></Modal>}
    {editor === "result" && <Modal title="Catat hasil pekerjaan" onClose={() => setEditor(null)}><form className="work-form" onSubmit={saveResult}>
      <label className="field"><span className="field-label">Ringkasan hasil atau perkembangan</span><textarea aria-label="Ringkasan hasil atau perkembangan" data-autofocus value={note} onChange={event => setNote(event.target.value)} placeholder="Tuliskan hasil yang sudah tersedia dan yang perlu dilanjutkan." /></label>
      <label className="field"><span className="field-label">Tautan hasil atau berkas (opsional)</span><input className="input" type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://…" /></label>
      {error && <p role="alert" className="field-error">{error}</p>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setEditor(null)}>Batal</button><button className="button primary">Simpan hasil</button></div>
    </form></Modal>}
  </div>;
}
