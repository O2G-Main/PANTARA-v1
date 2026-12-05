"use client";
import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";
import { Choice } from "@/components/hr/filter-combobox";
import { useDemo } from "@/lib/demo/store";
import { useSession, type Account } from "@/lib/session";
import type { Task } from "@/lib/demo/types";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import styles from "./task-workspace.module.css";

export function canWriteDiscussion(task: Task, account: Account | null) {
  if (account?.role === "manager") return true;
  if (!account?.memberId || (account.role !== "karyawan" && account.role !== "freelance")) return false;
  const id = account.memberId;
  return task.assignments.some(a => a.memberId === id) || !!task.comments?.some(c => c.mentions.includes(id));
}

export function TaskDiscussion({ task, newestFirst = false }: { task: Task; newestFirst?: boolean }) {
  const { members, dispatch, now } = useDemo();
  const account = useSession();
  const actor = account?.name ?? "Anggota";
  const canDiscuss = canWriteDiscussion(task, account);
  useEffect(() => {
    const id = "discussion-" + task.id;
    if (window.location.hash === "#" + id) document.getElementById(id)?.focus();
  }, [task.id]);
  const [text, setText] = useState("");
  const [mention, setMention] = useState("");
  const [mentions, setMentions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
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

  return <section className={styles.discussion} aria-labelledby={`discussion-${task.id}`}><h2 className={styles.sectionTitle} tabIndex={-1} id={`discussion-${task.id}`}><MessageSquare size={18} aria-hidden="true" />Diskusi tugas</h2>
    <div className={styles.comments}>
    {(newestFirst ? [...(task.comments ?? [])].reverse() : task.comments ?? []).map(item => <article className="workspace-comment" key={item.id}><strong>{item.author}</strong><small> · {new Date(item.at).toLocaleString("id-ID")}</small><p style={{ whiteSpace: "pre-wrap" }}>{item.text}</p>{item.mentions.length > 0 && <small>Ditandai · {item.mentions.map(id => members.find(member => member.id === id)?.name ?? id).join(", ")}</small>}</article>)}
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
    </section>;
}
