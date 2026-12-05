"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Inbox } from "lucide-react";
import { PageHeading, EmptyState, PriorityBadge } from "@/components/app/parts";
import { HrSectionNav } from "@/components/hr/section-nav";
import { Badge, Modal } from "@/components/ui";
import { DatePicker } from "@/components/ui/date-picker";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { DATA_MODE } from "@/lib/api";
import { nextTaskId } from "@/lib/demo/work-management";
import type { Priority, WorkRequest } from "@/lib/demo/types";
import { shortDate } from "@/lib/format";

const labels = { pending: "Menunggu tinjauan", accepted: "Diterima menjadi tugas", rejected: "Tidak dilanjutkan" };

export function WorkRequests() {
  const { workRequests = [], projects, tasks, dispatch, today, now } = useDemo();
  const account = useSession();
  const router = useRouter();
  const manager = account?.role === "manager";
  const hr = account?.role === "hr";
  const [adding, setAdding] = useState(false);
  const [opened, setOpened] = useState<WorkRequest | null>(null);
  const [filter, setFilter] = useState("pending");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(today);
  const [projectId, setProjectId] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const visible = workRequests.filter(request => manager || request.requesterEmail === account?.email);
  const shown = visible.filter(request => filter === "all" || request.status === filter);
  function close() { setOpened(null); setAdding(false); setError(""); setResponse(""); }
  function decide(accept: boolean) {
    if (!opened || !manager || DATA_MODE !== "mock") return;
    if (!accept && response.trim().length < 10) return setError("Jelaskan alasan minimal 10 karakter agar pengaju tahu tindak lanjutnya.");
    const taskId = nextTaskId(tasks);
    dispatch({ type: "decideWorkRequest", id: opened.id, accept, response, at: now }); close();
    if (accept) router.push(`/tugas/${taskId}/kebutuhan`);
  }
  return <div className="page-enter">
    <PageHeading title="Permintaan pekerjaan" subtitle={manager ? "Tinjau kebutuhan yang masuk sebelum memilih orang dan membagikan beban." : "Ajukan kebutuhan pekerjaan dan pantau tanggapan manager."} actions={<button type="button" className="button primary" disabled={DATA_MODE !== "mock"} onClick={() => { setTitle(""); setDescription(""); setDueDate(today); setProjectId(""); setPriority("normal"); setAdding(true); }}><Plus size={18} />Ajukan pekerjaan</button>} />
    {hr && <HrSectionNav route="/permintaan" />}
    {DATA_MODE !== "mock" && <p className="decision-banner warn">Antrean permintaan tersedia dalam preview frontend. Integrasi server belum tersedia.</p>}
    <div className="toggle spaced" aria-label="Status permintaan">{[["pending", "Masuk"], ["accepted", "Diterima"], ["rejected", "Tidak dilanjutkan"], ["all", "Semua"]].map(([key, label]) => <button type="button" key={key} className={filter === key ? "active" : ""} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} <span className="mono">{key === "all" ? visible.length : visible.filter(request => request.status === key).length}</span></button>)}</div>
    <section className="card spaced"><div className="work-request-list">{shown.map(request => <article className="work-request" key={request.id}><div><Badge tone={request.status === "pending" ? "warn" : request.status === "accepted" ? "ok" : "neutral"}>{labels[request.status]}</Badge><h2>{request.title}</h2><p className="muted small">{request.requestedBy} · dibutuhkan {shortDate(request.dueDate)}{request.projectId ? ` · ${projects.find(project => project.id === request.projectId)?.name ?? "Pekerjaan"}` : " · Tugas mandiri"}</p><p>{request.description}</p>{request.response && <p className="work-note">Tanggapan: {request.response}</p>}</div><div className="page-actions"><PriorityBadge priority={request.priority} />{manager && request.status === "pending" && <button type="button" className="button secondary" onClick={() => { setOpened(request); setResponse(""); }}>Tinjau permintaan</button>}{manager && request.taskId && <Link className="button secondary" href={`/tugas/${request.taskId}`}>Buka tugas</Link>}</div></article>)}</div>{!shown.length && <EmptyState icon={Inbox} title="Tidak ada permintaan pada status ini" text={manager ? "Permintaan baru dari tim akan muncul di sini untuk ditinjau." : "Ajukan pekerjaan saat membutuhkan bantuan tim."} />}</section>
    {adding && <Modal title="Ajukan pekerjaan" onClose={close}><form className="work-form" onSubmit={event => { event.preventDefault(); if (!account || DATA_MODE !== "mock") return; if (title.trim().length < 3 || description.trim().length < 20 || !dueDate || dueDate < today) return setError("Isi judul minimal 3 karakter, kebutuhan minimal 20 karakter, dan tanggal mulai hari ini."); dispatch({ type: "workRequest", request: { id: crypto.randomUUID(), title: title.trim(), description: description.trim(), projectId: projectId || undefined, dueDate, priority, requestedBy: account.name, requesterEmail: account.email, createdAt: now, status: "pending" } }); close(); setFilter("pending"); }}>
      <label className="field"><span className="field-label">Judul permintaan</span><input data-autofocus className="input" required value={title} onChange={event => setTitle(event.target.value)} placeholder="Contoh: Kebutuhan materi promosi Jumat" /></label>
      <label className="field"><span className="field-label">Kebutuhan dan hasil yang diharapkan</span><textarea required minLength={20} value={description} onChange={event => setDescription(event.target.value)} /></label>
      <label className="field"><span className="field-label">Dibutuhkan pada</span><DatePicker min={today} value={dueDate} onChange={setDueDate} /></label>
      <label className="field"><span className="field-label">Pekerjaan (opsional)</span><select className="select" aria-label="Pekerjaan (opsional)" value={projectId} onChange={event => setProjectId(event.target.value)}><option value="">Tugas mandiri</option>{projects.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
      <label className="field"><span className="field-label">Prioritas</span><select className="select" aria-label="Prioritas" value={priority} onChange={event => setPriority(event.target.value as Priority)}><option value="rendah">Rendah</option><option value="normal">Normal</option><option value="tinggi">Tinggi</option></select></label>
      {error && <p className="field-error" role="alert">{error}</p>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={close}>Batal</button><button className="button primary">Kirim permintaan</button></div>
    </form></Modal>}
    {opened && <Modal title="Tinjau permintaan" onClose={close}><div className="work-form"><h3>{opened.title}</h3><p>{opened.description}</p><p className="muted">{opened.requestedBy} · dibutuhkan {shortDate(opened.dueDate)}</p><p>Terima untuk memeriksa kebutuhan dan memilih penerima. Belum ada orang yang langsung ditugaskan.</p><label className="field"><span className="field-label">Alasan jika tidak dilanjutkan</span><textarea value={response} onChange={event => setResponse(event.target.value)} /></label>{error && <p role="alert" className="field-error">{error}</p>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={close}>Batal</button><button type="button" className="button secondary" onClick={() => decide(false)}>Tidak dilanjutkan</button><button type="button" className="button primary" onClick={() => decide(true)}>Terima dan periksa kebutuhan</button></div></div></Modal>}
  </div>;
}
