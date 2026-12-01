"use client";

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
  return <section className="card spaced">
    <div className="toolbar"><h2>Pengumuman organisasi</h2>
      {canPublish && <button className="button secondary" onClick={() => { setError(""); setDraft({ id: crypto.randomUUID(), author: account.name, email: myEmail, at: new Date().toISOString(), title: "", body: "", isNew: true }); }}>Buat pengumuman</button>}
    </div>
    {error && <p className="field-error" role="alert">{error}</p>}
    {!announcements.length && <p className="muted">Belum ada pengumuman.</p>}
    {announcements.map(post => <article key={post.id} className="workspace-comment">
      <h3>{post.title}</h3><small>{post.author} · {new Date(post.at).toLocaleString("id-ID")}</small>
      <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{post.body}</p>
      <div className="toolbar">{canPublish && hubEmail(post.email) === myEmail && <button type="button" className="button secondary" onClick={() => { setError(""); setDraft(post); }}>Ubah</button>}
      {canPublish && (hubEmail(post.email) === myEmail || account.role === "manager") && <button type="button" className="button secondary destructive" onClick={() => { setError(""); setWithdrawing(post); }}>Tarik pengumuman</button>}</div>
    </article>)}
    {draft && <Modal title="Pengumuman organisasi" onClose={() => setDraft(null)}><form onSubmit={async event => {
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
      <p>Semua anggota, termasuk freelancer, dapat membaca pengumuman ini.</p>
      {error && <p className="field-error" role="alert">{error}</p>}
      <label className="field"><span className="field-label">Judul</span><input className="input" required maxLength={160} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
      <label className="field"><span className="field-label">Isi pengumuman</span><textarea required maxLength={4000} value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} /></label>
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setDraft(null)}>Batal</button><button className="button primary" disabled={busy || !draft.title.trim() || !draft.body.trim()}>{busy ? "Menyimpan..." : "Simpan pengumuman"}</button></div>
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
