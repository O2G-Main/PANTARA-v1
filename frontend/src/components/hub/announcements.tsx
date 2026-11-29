"use client";

import { useState } from "react";
import { Modal } from "@/components/ui";
import { DATA_MODE } from "@/lib/api";
import type { Account } from "@/lib/session";
import type { Announcement } from "@/lib/demo/hub";
import { useDemo } from "@/lib/demo/store";

export function Announcements({ account }: { account: Account }) {
  const { announcements = [], dispatch } = useDemo();
  const [draft, setDraft] = useState<Announcement | null>(null);
  const canPublish = DATA_MODE === "mock" && ["admin", "hr", "manajer"].includes(account.role);
  return <section className="card spaced">
    <div className="toolbar"><h2>Pengumuman organisasi</h2>
      {canPublish && <button className="button secondary" onClick={() => setDraft({ id: crypto.randomUUID(), author: account.name, email: account.email, at: new Date().toISOString(), title: "", body: "" })}>Buat pengumuman</button>}
    </div>
    {!announcements.length && <p className="muted">Belum ada pengumuman.</p>}
    {announcements.map(post => <article key={post.id} className="workspace-comment">
      <h3>{post.title}</h3><small>{post.author} · {new Date(post.at).toLocaleString("id-ID")}</small>
      <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{post.body}</p>
      <div className="toolbar">{canPublish && post.email === account.email && <button className="button" onClick={() => setDraft(post)}>Ubah</button>}
      {canPublish && (post.email === account.email || account.role === "admin") && <button className="button" onClick={() => {
        if (window.confirm("Tarik pengumuman ini dari Hub?")) dispatch({ type: "withdrawAnnouncement", id: post.id });
      }}>Tarik</button>}</div>
    </article>)}
    {draft && <Modal title="Pengumuman organisasi" onClose={() => setDraft(null)}><form onSubmit={event => {
      event.preventDefault();
      if (!draft.title.trim() || !draft.body.trim()) return;
      dispatch({ type: "saveAnnouncement", post: { ...draft, title: draft.title.trim(), body: draft.body.trim() } });
      setDraft(null);
    }}>
      <p>Semua anggota, termasuk freelancer, dapat membaca pengumuman ini.</p>
      <label className="field">Judul<input required maxLength={160} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} /></label>
      <label className="field">Isi pengumuman<textarea required maxLength={4000} value={draft.body} onChange={e => setDraft({ ...draft, body: e.target.value })} /></label>
      <button className="button primary spaced" disabled={!draft.title.trim() || !draft.body.trim()}>Simpan pengumuman</button>
    </form></Modal>}
  </section>;
}
