"use client";

import { Choice } from "@/components/hr/filter-combobox";
import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { WORK_STAGES, workStage, validActualHours, type WorkStage } from "@/lib/demo/workflow";
import type { Task } from "@/lib/demo/types";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { canRequestExtraTime } from "@/lib/engine/capacity";
import { ExtraTimeModal } from "@/components/saya/extra-time-modal";

export function TaskWorkspace({ task }: { task: Task }) {
  const { members, dispatch, now } = useDemo();
  const account = useSession();
  const [actualHours, setActualHours] = useState(String(task.actualHours ?? task.assignments.reduce((sum, assignment) => sum + assignment.hours, 0)));
  const [text, setText] = useState("");
  const [reason, setReason] = useState("");
  const [mention, setMention] = useState("");
  const [mentions, setMentions] = useState<string[]>([]);
  const [extra, setExtra] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const actor = account?.name ?? "Anggota";
  const mine = task.assignments.some(a => a.memberId === account?.memberId);
  const manager = account?.role === "manager";
  const writable = mine || manager;
  const canDiscuss = writable || (task.comments ?? []).some(comment => comment.mentions.includes(account?.memberId ?? ""));
  const stage = workStage(task);
  const [nextStage, setNextStage] = useState<WorkStage>(stage);
  const selectedStage = nextStage === stage ? stage : nextStage;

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

  return <section className="card spaced">
    <h2>Progres pekerjaan</h2><p className="muted">{WORK_STAGES[stage]} · {task.proposal ? "Menunggu jawaban freelancer" : task.assignments.length ? "Penanggung jawab ditetapkan" : "Belum ada penanggung jawab"}</p>
    {writable && task.status === "berjalan" && <form className="spaced" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      if (selectedStage === "blocked" && reason.trim().length < 10) { setFeedback("Tulis alasan hambatan minimal 10 karakter."); return; }
      const actual = Number(actualHours);
      if (selectedStage === "done" && (!actualHours.trim() || !validActualHours(actual))) { setFeedback("Isi jam aktual lebih dari 0."); return; }
      if (DATA_MODE === "api") {
        setBusy(true); setFeedback("");
        try {
          const res = await api.tasks.workflow(task.id, { stage: selectedStage, reason: selectedStage === "blocked" ? reason.trim() : "", actualHours: selectedStage === "done" ? actual : undefined });
          dispatch({ type: "upsertTask", task: res.task });
          setFeedback("Progres diperbarui."); setReason("");
        } catch (err) {
          setFeedback(err instanceof ApiError ? err.message : "Gagal memperbarui progres.");
        } finally {
          setBusy(false);
        }
        return;
      }
      dispatch({ type: "workflow", id: task.id, stage: selectedStage, actor, at: now, reason, actualHours: selectedStage === "done" ? actual : undefined });
      setFeedback("Progres diperbarui."); setReason("");
    }}><div className="toolbar"><Choice label="Status pekerjaan" choices={WORK_STAGES} value={selectedStage} onChange={value => setNextStage(value as WorkStage)} /><button type="submit" className="button primary" disabled={busy}>Simpan progres</button></div>
      {selectedStage === "done" && <label className="field"><span className="field-label">Jam aktual</span><input className="input" type="number" min="0" step="any" required value={actualHours} onChange={event => setActualHours(event.target.value)} /></label>}
      {selectedStage === "blocked" && <label className="field"><span className="field-label">Alasan hambatan</span><textarea required minLength={10} value={reason} onChange={event => setReason(event.target.value)} /></label>}</form>}
    {writable && mine && canRequestExtraTime(task, now, members.find(member => member.id === account?.memberId)) && <button type="button" className="button secondary spaced" onClick={() => setExtra(true)}>Minta tambahan jam</button>}
    {extra && <ExtraTimeModal task={task} onClose={() => setExtra(false)} onSubmit={async (hours, reasonText) => {
      if (!mine || !canRequestExtraTime(task, now, members.find(member => member.id === account?.memberId)) || !account?.memberId) return;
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
    <h3 className="spaced">Komentar</h3>
    {(task.comments ?? []).map(item => <article className="workspace-comment" key={item.id}><strong>{item.author}</strong><small> · {new Date(item.at).toLocaleString("id-ID")}</small><p style={{ whiteSpace: "pre-wrap" }}>{item.text}</p>{item.mentions.length > 0 && <small>Ditandai · {item.mentions.map(id => members.find(member => member.id === id)?.name ?? id).join(", ")}</small>}</article>)}
    {!task.comments?.length && <p className="muted">Belum ada komentar.</p>}
    {canDiscuss && <form className="spaced" onSubmit={comment}><label className="field"><span className="field-label">Tulis komentar</span><textarea required maxLength={4000} value={text} onChange={event => setText(event.target.value)} placeholder="Tulis perkembangan atau pertanyaan tentang tugas ini" /></label>
      <div className="toolbar"><Choice label="@mention" choices={{ "": "Tandai anggota", ...Object.fromEntries(members.map(member => [member.id, member.name])) }} value={mention} onChange={id => {
        setMention("");
        if (id && !mentions.includes(id)) { setMentions([...mentions, id]); setText(text + " @" + members.find(member => member.id === id)?.name); }
      }} /><button type="submit" className="button primary" disabled={busy}>Kirim komentar</button></div>
      {mentions.length > 0 && <button className="inline-link" type="button" onClick={() => setMentions([])}>Hapus penerima mention</button>}
    </form>}
    <p role="status">{feedback}</p>
    <details className="disclosure spaced"><summary>Aktivitas tugas</summary>{(task.activity ?? []).map(item => <p key={item.id}><strong>{item.actor}</strong> · {item.text} · {new Date(item.at).toLocaleString("id-ID")}</p>)}{!task.activity?.length && <p className="muted">Belum ada perubahan progres.</p>}</details>
  </section>;
}
