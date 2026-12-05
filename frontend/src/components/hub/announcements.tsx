"use client";

import { Megaphone, Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { date, time } from "@/lib/format";
import styles from "./hub-feed.module.css";
import { useState } from "react";
import { ConfirmRemoval, Modal } from "@/components/ui";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { hubEmail } from "@/lib/demo/departments";
import type { Account } from "@/lib/session";
import type { Announcement } from "@/lib/demo/hub";
import { useDemo } from "@/lib/demo/store";

export function Announcements({ account }: { account: Account }) {
  const { announcements = [], dispatch } = useDemo();
  const [draft, setDraft] = useState<(Announcement & { isNew?: boolean }) | null>(null);
  const [withdrawing, setWithdrawing] = useState<Announcement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canPublish = ["manager", "hr"].includes(account.role);
  const myEmail = hubEmail(account.email);
  const posts = announcements.toSorted((a, b) => Date.parse(b.at) - Date.parse(a.at) || a.id.localeCompare(b.id));
  return <section className={`card ${styles.feed}`} aria-labelledby="hub-news-title">
    <header className={styles.heading}><div><h2 id="hub-news-title">Pengumuman organisasi</h2><p>Informasi untuk seluruh anggota, termasuk freelance.</p></div>
      {canPublish && <button type="button" className="button primary" onClick={() => { setError(""); setDraft({ id: crypto.randomUUID(), author: account.name, email: myEmail, at: new Date().toISOString(), title: "", body: "", isNew: true }); }}><Plus size={16} aria-hidden="true" />Buat pengumuman</button>}
    </header>
    {error && <p className="field-error" role="alert">{error}</p>}
    {!posts.length && <div className={styles.empty}><Megaphone size={26} aria-hidden="true" /><h3>Belum ada pengumuman</h3><p>{canPublish ? "Bagikan informasi yang perlu diketahui seluruh organisasi." : "Pengumuman dari Manager atau HR akan tampil di sini."}</p></div>}
    {posts.length > 0 && <div className={styles.posts}>{posts.map(post => <article key={post.id} className={styles.post}>
      <header className={styles.postHeading}><div><h3>{post.title}</h3><p className={styles.byline}><span><UserRound size={14} aria-hidden="true" />{post.author}</span><time dateTime={post.at}>{date(post.at)} · {time(post.at)} WIB</time></p></div>
        {canPublish && (hubEmail(post.email) === myEmail || account.role === "manager") && <div className={styles.actions}>
          {hubEmail(post.email) === myEmail && <button type="button" className={styles.action} aria-label={`Ubah pengumuman ${post.title}`} onClick={() => { setError(""); setDraft(post); }}><Pencil size={14} aria-hidden="true" />Ubah</button>}
          <button type="button" className={styles.action} aria-label={`Tarik pengumuman ${post.title}`} onClick={() => { setError(""); setWithdrawing(post); }}><Trash2 size={14} aria-hidden="true" />Tarik</button>
        </div>}
      </header>
      <p className={styles.postBody}>{post.body}</p>
    </article>)}</div>}
    {draft && <Modal title={draft.isNew ? "Buat pengumuman" : "Ubah pengumuman"} onClose={() => setDraft(null)}><form className={styles.editor} onSubmit={async event => {
      event.preventDefault();
      if (busy || !draft.title.trim() || !draft.body.trim()) return;
      const payload = { title: draft.title.trim(), body: draft.body.trim() };
      if (DATA_MODE === "api") {
        setBusy(true); setError("");
        try {
          const res = draft.isNew
            ? await api.hub.createAnnouncement(payload)
            : await api.hub.updateAnnouncement(draft.id, payload);
          dispatch({ type: "saveAnnouncement", post: res.announcement });
          setDraft(null);
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Gagal menyimpan pengumuman.");
        } finally {
          setBusy(false);
        }
        return;
      }
      dispatch({ type: "saveAnnouncement", post: { id: draft.id, author: draft.author, email: draft.email, at: draft.at, ...payload } });
      setDraft(null);
    }}>
      <p className="small muted">Pengumuman ini dapat dibaca seluruh organisasi.</p>
      {error && <p className="field-error" role="alert">{error}</p>}
      <label className="field"><span className="field-label">Judul</span><input className="input" aria-label="Judul" required maxLength={160} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
      <label className="field"><span className="field-label">Isi pengumuman</span><textarea aria-label="Isi pengumuman" required maxLength={4000} value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} /></label>
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setDraft(null)}>Batal</button><button className="button primary" disabled={busy || !draft.title.trim() || !draft.body.trim()}>{busy ? "Menyimpan..." : draft.isNew ? "Terbitkan pengumuman" : "Simpan perubahan"}</button></div>
    </form></Modal>}
    {withdrawing && <ConfirmRemoval title="Tarik pengumuman?" label="Tarik pengumuman" busy={busy} onClose={() => setWithdrawing(null)} onConfirm={async () => {
      if (DATA_MODE === "api") {
        setBusy(true); setError("");
        try {
          await api.hub.deleteAnnouncement(withdrawing.id);
          dispatch({ type: "withdrawAnnouncement", id: withdrawing.id });
          setWithdrawing(null);
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Gagal menarik pengumuman.");
        } finally {
          setBusy(false);
        }
        return;
      }
      dispatch({ type: "withdrawAnnouncement", id: withdrawing.id }); setWithdrawing(null);
    }}><p><strong>{withdrawing.title}</strong> tidak akan ditampilkan lagi di Hub.</p></ConfirmRemoval>}
  </section>;
}
