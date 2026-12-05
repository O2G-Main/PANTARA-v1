"use client";

import { FileText, MessageSquare } from "lucide-react";
import { canExecuteTask } from "@/lib/task-permissions";
import { Choice } from "@/components/hr/filter-combobox";
import { Modal } from "@/components/ui";
import { useEffect, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { WORK_STAGES, workStage, validActualHours, type WorkStage } from "@/lib/demo/workflow";
import type { Task } from "@/lib/demo/types";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { canRequestExtraTime } from "@/lib/engine/capacity";
import { ExtraTimeModal } from "@/components/saya/extra-time-modal";
import { WorkExecution } from "@/components/pekerjaan/work-execution";
import { hours, shortDate } from "@/lib/format";
import styles from "./task-workspace.module.css";
import { DeadlineRequest } from "./deadline-request";
import { taskProgress } from "@/lib/task-presentation";

export function TaskWorkspace({ task, showContext = true }: { task: Task; showContext?: boolean }) {
  const { members, dispatch, now } = useDemo();
  const account = useSession();
  useEffect(() => {
    const id = "discussion-" + task.id;
    if (window.location.hash === "#" + id) document.getElementById(id)?.focus();
  }, [task.id]);
  const [actualHours, setActualHours] = useState(String(task.actualHours ?? task.assignments.reduce((sum, assignment) => sum + assignment.hours, 0)));
  const [text, setText] = useState("");
  const [reason, setReason] = useState("");
  const [mention, setMention] = useState("");
  const [mentions, setMentions] = useState<string[]>([]);
  const [extra, setExtra] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [progressOpen, setProgressOpen] = useState(false);
  const [progressError, setProgressError] = useState("");
  const [blocker, setBlocker] = useState(task.blockerMemberId ?? "");
  const [busy, setBusy] = useState(false);
  const actor = account?.name ?? "Anggota";
  const mine = task.assignments.some(a => a.memberId === account?.memberId);
  const manager = account?.role === "manager";
  const writable = canExecuteTask(task, account);
  const canDiscuss = manager || ((account?.role === "karyawan" || account?.role === "freelance") && (mine || (task.comments ?? []).some(comment => comment.mentions.includes(account.memberId ?? ""))));
  const stage = workStage(task);
  const [nextStage, setNextStage] = useState<WorkStage | null>(null);
  const selectedStage = nextStage ?? stage;

  async function comment(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || !canDiscuss || busy) return;
    if (DATA_MODE === "api") {
      setBusy(true); setFeedback("");
      try {
        const res = await api.tasks.addComment(task.id, { text: text.trim(), mentions });
        dispatch({ type: "upsertTask", task: res.task });
        setText(""); setMentions([]); setFeedback("Komentar dikirim.");
      } catch (err) {
        setFeedback(err instanceof ApiError ? err.message : "Gagal mengirim komentar.");
      } finally {
        setBusy(false);
      }
      return;
    }
    dispatch({ type: "comment", id: task.id, comment: { id: crypto.randomUUID(), author: actor, text: text.trim(), mentions, at: now } });
    setText(""); setMentions([]); setFeedback("Komentar dikirim.");
  }

  return <section className={`card task-workspace ${styles.root} ${showContext ? "spaced" : ""}`}>
    <section className={styles.overview} aria-label="Deskripsi tugas">
    <div className="task-workspace-heading"><h2 className={styles.sectionTitle}><FileText size={18} aria-hidden="true" />Deskripsi tugas</h2>
    {writable && task.status === "berjalan" && task.workStage !== "review" && <button type="button" className="button secondary" onClick={() => { setBlocker(task.blockerMemberId ?? ""); setProgressError(""); setProgressOpen(true); }}>Perbarui progres</button>}</div>
    {showContext && <p className="muted">{taskProgress(task).label} · {task.assignments.map(assignment => members.find(member => member.id === assignment.memberId)?.name ?? assignment.memberId).join(", ") || "Belum ada penanggung jawab"} · tenggat {shortDate(task.dueDate)}</p>}
    <p className="work-description">{task.description || "Belum ada deskripsi tugas."}</p>
    {(task.actualHours !== undefined || task.externalSource || (task.extraTime && task.extraTime.status !== "menunggu")) && <dl className={styles.facts} aria-label="Catatan pengerjaan">
      {task.actualHours !== undefined && <div><dt>Jam aktual</dt><dd>{hours(task.actualHours)}</dd></div>}
      {task.externalSource && <div><dt>Dikelola di</dt><dd>{task.externalSource}</dd></div>}
      {task.extraTime && task.extraTime.status !== "menunggu" && <div><dt>Tambahan jam</dt><dd>{hours(task.extraTime.hours)} · {task.extraTime.status}</dd></div>}
    </dl>}
    {(task.status === "belum" || task.status === "draf" || task.status === "menunggu") && <p className="task-phase-hint small">{task.status === "menunggu" ? "Penugasan masih menunggu jawaban. Pengerjaan dimulai setelah penerima mengonfirmasi." : "Periksa kebutuhan dan tetapkan penanggung jawab sebelum pekerjaan dimulai."}</p>}
    </section>
    {!manager && <DeadlineRequest task={task} />}
    {progressOpen && <Modal title="Perbarui progres" onClose={() => setProgressOpen(false)}><form className="work-form" onSubmit={async event => {
      event.preventDefault();
      if (busy || !canExecuteTask(task, account)) return;
      if ((selectedStage === "done" || selectedStage === "review") && task.checklist?.some(item => !item.done)) { setProgressError("Selesaikan seluruh checklist sebelum mengajukan hasil."); return; }
      if (selectedStage === "blocked" && reason.trim().length < 10) { setProgressError("Tulis alasan hambatan minimal 10 karakter."); return; }
      const actual = Number(actualHours);
      if ((selectedStage === "done" || selectedStage === "review") && (!actualHours.trim() || !validActualHours(actual))) { setProgressError("Isi jam aktual lebih dari 0."); return; }
      if (DATA_MODE === "api") {
        setBusy(true); setProgressError("");
        try {
          const res = await api.tasks.workflow(task.id, { stage: selectedStage, reason: selectedStage === "blocked" ? reason.trim() : "", actualHours: selectedStage === "done" ? actual : undefined });
          dispatch({ type: "upsertTask", task: res.task });
          setFeedback("Progres diperbarui."); setReason(""); setNextStage(null); setProgressOpen(false);
        } catch (err) {
          setProgressError(err instanceof ApiError ? err.message : "Gagal memperbarui progres.");
        } finally {
          setBusy(false);
        }
        return;
      }
      if (selectedStage === "blocked") dispatch({ type: "updateTask", id: task.id, patch: { blockerMemberId: blocker || undefined } });
      dispatch({ type: "workflow", id: task.id, stage: selectedStage, actor, at: now, reason, actualHours: selectedStage === "done" || selectedStage === "review" ? actual : undefined });
      setFeedback("Progres diperbarui."); setReason(""); setNextStage(null); setProgressOpen(false);
    }}><label className="field"><span className="field-label">Status pekerjaan</span><select className="select" aria-label="Status pekerjaan" value={selectedStage} onChange={event => setNextStage(event.target.value as WorkStage)}>{Object.entries(WORK_STAGES).filter(([key]) => key !== "review").map(([key, label]) => <option key={key} value={key}>{key === "done" && task.requiresReview ? "Ajukan hasil untuk ditinjau" : label}</option>)}</select></label>
      {(selectedStage === "done" || selectedStage === "review") && <label className="field"><span className="field-label">Jam aktual</span><input className="input" type="number" min="0" step="any" required value={actualHours} onChange={event => setActualHours(event.target.value)} /></label>}
      {selectedStage === "blocked" && <><label className="field"><span className="field-label">Alasan hambatan</span><textarea required minLength={10} value={reason} onChange={event => setReason(event.target.value)} /></label><label className="field spaced"><span className="field-label">Menunggu siapa? (opsional)</span><select className="select" aria-label="Menunggu siapa? (opsional)" value={blocker} onChange={event => setBlocker(event.target.value)}><option value="">Pihak luar atau belum diketahui</option>{members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label></>}{progressError && <p role="alert" className="field-error">{progressError}</p>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setProgressOpen(false)}>Batal</button><button className="button primary" disabled={busy}>{busy ? "Menyimpan..." : "Simpan progres"}</button></div></form></Modal>}
    {writable && mine && canRequestExtraTime(task, now, members.find(member => member.id === account?.memberId)) && <button type="button" className="button secondary spaced" onClick={() => setExtra(true)}>Minta tambahan jam</button>}
    {extra && <ExtraTimeModal task={task} onClose={() => setExtra(false)} onSubmit={async (hours, reasonText) => {
      if (!writable || !canRequestExtraTime(task, now, members.find(member => member.id === account?.memberId)) || !account?.memberId) return;
      if (DATA_MODE === "api") {
        setBusy(true); setFeedback("");
        try {
          const res = await api.self.requestExtraTime(task.id, { hours, reason: reasonText });
          dispatch({ type: "upsertTask", task: res.task });
          setExtra(false); setFeedback("Permintaan tambahan jam dikirim.");
        } catch (err) {
          setFeedback(err instanceof ApiError ? err.message : "Gagal mengirim permintaan tambahan jam.");
        } finally {
          setBusy(false);
        }
        return;
      }
      dispatch({ type: "updateTask", id: task.id, patch: { extraTime: { memberId: account.memberId, hours, reason: reasonText, requestedAt: now, status: "menunggu" } } });
      setExtra(false); setFeedback("Permintaan tambahan jam dikirim.");
    }} />}
    <WorkExecution task={task} />
    <section className={styles.discussion} aria-labelledby={`discussion-${task.id}`}><h2 className={styles.sectionTitle} tabIndex={-1} id={`discussion-${task.id}`}><MessageSquare size={18} aria-hidden="true" />Diskusi tugas</h2>
    <div className={styles.comments}>
    {(task.comments ?? []).map(item => <article className="workspace-comment" key={item.id}><strong>{item.author}</strong><small> · {new Date(item.at).toLocaleString("id-ID")}</small><p style={{ whiteSpace: "pre-wrap" }}>{item.text}</p>{item.mentions.length > 0 && <small>Ditandai · {item.mentions.map(id => members.find(member => member.id === id)?.name ?? id).join(", ")}</small>}</article>)}
    {!task.comments?.length && <p className="small muted">Belum ada komentar. Tanyakan atau sampaikan perkembangan tugas di sini.</p>}
    </div>
    {canDiscuss && <form className={styles.composer} onSubmit={comment}><label className="field"><span className="field-label">Tulis komentar</span><textarea rows={3} required maxLength={4000} value={text} onChange={event => setText(event.target.value)} placeholder="Tulis perkembangan atau pertanyaan tentang tugas ini" /></label>
      <div className={styles.commentActions}><Choice label="Tandai anggota (opsional)" choices={{ "": "Tandai anggota", ...Object.fromEntries(members.map(member => [member.id, member.name])) }} value={mention} onChange={id => {
        setMention("");
        if (id && !mentions.includes(id)) { setMentions([...mentions, id]); setText(text + " @" + members.find(member => member.id === id)?.name); }
      }} /><button type="submit" className="button primary" disabled={busy || !text.trim()}>Kirim komentar</button></div>
      {mentions.length > 0 && <button className="inline-link" type="button" onClick={() => setMentions([])}>Hapus penerima mention</button>}
    </form>}
    {feedback && <p role="status" className={styles.feedback}>{feedback}</p>}
    </section>
    {showContext && <details className="disclosure"><summary>Aktivitas tugas</summary>{(task.activity ?? []).map(item => <p key={item.id}><strong>{item.actor}</strong> · {item.text} · {new Date(item.at).toLocaleString("id-ID")}</p>)}{!task.activity?.length && <p className="muted">Belum ada perubahan progres.</p>}</details>}
  </section>;
}
