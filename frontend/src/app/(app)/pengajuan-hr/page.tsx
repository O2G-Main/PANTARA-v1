"use client";

import { useState } from "react";
import { Choice } from "@/components/hr/filter-combobox";
import { RequestThread } from "@/components/hr/request-thread";
import { ownHrRequest, requestCategories, requestStatus, requestStatusLabels } from "@/lib/hr/request-flow";
import type { HrRequestCategory } from "@/lib/demo/types";
import { PageHeading, SectionTitle } from "@/components/app/parts";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useDemo } from "@/lib/demo/store";

export default function SubmitHrRequest() {
  const account = useSession();
  const { dispatch, hrRequests = [], now } = useDemo();
  const [category, setCategory] = useState<HrRequestCategory>("other");
  const own = DATA_MODE === "mock" ? hrRequests.filter(request => ownHrRequest(request, account?.email)) : [];
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!account || !title.trim() || !description.trim()) {
      setMessage("Isi judul dan rincian pengajuan.");
      return;
    }
    if (DATA_MODE === "api") {
      setBusy(true);
      setMessage("");
      try {
        const res = await api.hr.createRequest({ title: title.trim(), description: description.trim() });
        dispatch({ type: "sendHrRequest", request: res.request });
        setTitle("");
        setDescription("");
        setMessage("Pengajuan berhasil dikirim ke inbox HR.");
      } catch (err) {
        setMessage(err instanceof ApiError ? err.message : "Gagal mengirim pengajuan ke HR.");
      } finally {
        setBusy(false);
      }
      return;
    }
    dispatch({ type: "sendHrRequest", request: { id: crypto.randomUUID(), sender: account.name, senderRole: account.title, category, title: title.trim(), description: description.trim(), createdAt: new Date().toISOString(), read: false } });
    setTitle("");
    setDescription("");
    setMessage("Pengajuan berhasil dikirim ke inbox HR.");
  }

  return <div className="page-enter"><PageHeading title="Pengajuan ke HR" subtitle="Kirim kebutuhan atau pertanyaan kepada HR." />
    <section className="card"><SectionTitle title="Buat pengajuan" />
      <form className="form-grid" onSubmit={(e) => void submit(e)}>
        <label className="field full"><span className="field-label">Judul</span><input className="input" required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        {DATA_MODE === "mock" && <div className="full"><Choice label="Kategori" choices={requestCategories} value={category}
          onChange={value => { if (Object.hasOwn(requestCategories, value)) setCategory(value as HrRequestCategory); }} /></div>}
        <label className="field full"><span className="field-label">Rincian</span><textarea placeholder={DATA_MODE === "mock" ? {
          profile: "Tulis data profil atau penempatan yang perlu diperbarui.",
          contract: "Sebutkan kontrak dan hal yang perlu diklarifikasi.",
          development: "Tulis sasaran atau kegiatan pengembangan yang dibutuhkan.",
          other: "Jelaskan kebutuhan atau pertanyaanmu.",
        }[category] : undefined} required rows={5} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        {message && <p className="full" role="status">{message}</p>}
        <div className="form-actions full"><button className="button primary" type="submit" disabled={busy}>{busy ? "Mengirim..." : "Kirim pengajuan"}</button></div>
      </form>
    </section>
    {DATA_MODE === "mock" && <section className="card spaced"><SectionTitle title="Pengajuan saya" />
      <p className="small muted">Pengajuan demo tersimpan di sesi tab ini.</p>
      {own.length ? own.map(request => <details className="spaced" key={request.id}>
        <summary>{request.title} · {requestStatusLabels[requestStatus(request)]}</summary>
        <p className="spaced" style={{ whiteSpace: "pre-wrap" }}>{request.description}</p>
        <RequestThread role="sender" request={request} send={text => dispatch({
          type: "postHrMessage", id: request.id, message: { kind: "answer", text, at: now },
        })} />
      </details>) : <p className="spaced">Belum ada pengajuan dari akun ini.</p>}
    </section>}
  </div>;
}
