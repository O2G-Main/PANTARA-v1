"use client";

import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { WORK_STAGES, workStage, type WorkStage } from "@/lib/demo/workflow";
import type { Task } from "@/lib/demo/types";
import { DATA_MODE } from "@/lib/api";
import { canRequestExtraTime } from "@/lib/engine/capacity";
import { ExtraTimeModal } from "@/components/saya/extra-time-modal";

export function TaskWorkspace({ task }: { task: Task }) {
  const { members, dispatch, now } = useDemo();
  const account = useSession();
  const [text, setText] = useState("");
  const [reason, setReason] = useState("");
  const [mention, setMention] = useState("");
  const [mentions, setMentions] = useState<string[]>([]);
  const [extra, setExtra] = useState(false);
  const [feedback, setFeedback] = useState("");
  const actor = account?.name ?? "Anggota";
  const mine = task.assignments.some(a => a.memberId === account?.memberId);
  const manager = account?.role === "admin" || account?.role === "manajer";
  const writable = DATA_MODE === "mock" && (mine || manager);
  const canDiscuss = DATA_MODE === "mock" && (writable || (task.comments ?? []).some(comment => comment.mentions.includes(account?.memberId ?? "")));
  const stage = workStage(task);
  const [nextStage, setNextStage] = useState<WorkStage>(stage);
  const selectedStage = nextStage === stage ? stage : nextStage;

  function comment(event: React.FormEvent) {
    event.preventDefault();
    if (!text.trim() || !canDiscuss) return;
    dispatch({ type: "comment", id: task.id, comment: { id: crypto.randomUUID(), author: actor, text: text.trim(), mentions, at: now } });
    setText(""); setMentions([]); setFeedback("Komentar dikirim.");
  }

  return <section className="card spaced">
    <h2>Progres pekerjaan</h2><p className="muted">{WORK_STAGES[stage]} · {task.proposal ? "Menunggu jawaban freelancer" : task.assignments.length ? "PIC ditetapkan" : "Belum ada PIC"}</p>
    {writable && task.status === "berjalan" && <form className="spaced" onSubmit={event => {
      event.preventDefault();
      if (selectedStage === "blocked" && reason.trim().length < 10) { setFeedback("Tulis alasan hambatan minimal 10 karakter."); return; }
      dispatch({ type: "workflow", id: task.id, stage: selectedStage, actor, at: now, reason });
      setFeedback("Progres diperbarui."); setReason("");
    }}><div className="toolbar"><label className="field">Status pekerjaan<select className="select" value={selectedStage} onChange={event => setNextStage(event.target.value as WorkStage)}>{Object.entries(WORK_STAGES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button type="submit" className="button primary">Simpan progres</button></div>
      {selectedStage === "blocked" && <label className="field">Alasan hambatan<textarea required minLength={10} value={reason} onChange={event => setReason(event.target.value)} /></label>}</form>}
    {writable && mine && canRequestExtraTime(task, now) && <button type="button" className="button secondary spaced" onClick={() => setExtra(true)}>Minta tambahan jam</button>}
    {extra && <ExtraTimeModal task={task} onClose={() => setExtra(false)} onSubmit={(hours, reason) => {
      if (!mine || !canRequestExtraTime(task, now) || !account?.memberId) return;
      dispatch({ type: "updateTask", id: task.id, patch: { extraTime: { memberId: account.memberId, hours, reason, requestedAt: now, status: "menunggu" } } });
      setExtra(false); setFeedback("Permintaan tambahan jam dikirim.");
    }} />}
    <h3 className="spaced">Komentar</h3>
    {(task.comments ?? []).map(item => <article className="workspace-comment" key={item.id}><strong>{item.author}</strong><small> · {new Date(item.at).toLocaleString("id-ID")}</small><p style={{ whiteSpace: "pre-wrap" }}>{item.text}</p>{item.mentions.length > 0 && <small>Ditandai · {item.mentions.map(id => members.find(member => member.id === id)?.name ?? id).join(", ")}</small>}</article>)}
    {!task.comments?.length && <p className="muted">Belum ada komentar.</p>}
    {canDiscuss && <form className="spaced" onSubmit={comment}><label className="field">Tulis komentar<textarea required maxLength={4000} value={text} onChange={event => setText(event.target.value)} placeholder="Tulis perkembangan atau pertanyaan tentang tugas ini" /></label>
      <div className="toolbar"><label className="field">@mention<select className="select" value={mention} onChange={event => {
        const id = event.target.value; setMention("");
        if (id && !mentions.includes(id)) { setMentions([...mentions, id]); setText(text + " @" + members.find(member => member.id === id)?.name); }
      }}><option value="">Tandai anggota</option>{members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label><button type="submit" className="button primary">Kirim komentar</button></div>
      {mentions.length > 0 && <button className="inline-link" type="button" onClick={() => setMentions([])}>Hapus penerima mention</button>}
    </form>}
    {DATA_MODE === "api" && <p className="muted">Progres workspace dan komentar tersedia pada mode demo.</p>}
    <p role="status">{feedback}</p>
    <details className="spaced"><summary>Aktivitas tugas</summary>{(task.activity ?? []).map(item => <p key={item.id}><strong>{item.actor}</strong> · {item.text} · {new Date(item.at).toLocaleString("id-ID")}</p>)}{!task.activity?.length && <p className="muted">Belum ada perubahan progres.</p>}</details>
  </section>;
}
