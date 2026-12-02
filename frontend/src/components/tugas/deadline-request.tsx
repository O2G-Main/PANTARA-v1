"use client";

import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { Badge, Modal } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { DATA_MODE } from "@/lib/api";
import { canRequestDeadline, requestDeadline, decideDeadline } from "@/lib/demo/deadline-request";
import { shortDate } from "@/lib/format";
import type { Task } from "@/lib/demo/types";

export function DeadlineRequest({ task }: { task: Task }) {
  const account = useSession();
  const { dispatch, now, memberById } = useDemo();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(task.dueDate);
  const [time, setTime] = useState(task.dueTime ?? "17:00");
  const [reason, setReason] = useState("");
  const [response, setResponse] = useState("");
  const [error, setError] = useState("");
  const requests = task.deadlineRequests ?? [];
  const pending = requests.find(r => r.status === "menunggu");
  const latest = pending ?? requests.at(-1);
  const manager = account?.role === "manager";
  const mine = task.assignments.some(a => a.memberId === account?.memberId);
  if (DATA_MODE !== "mock" || (!manager && !mine) || (!latest && !canRequestDeadline(task, account))) return null;

  function decide(approve: boolean) {
    if (!pending) return;
    try {
      dispatch({ type: "upsertTask", task: decideDeadline(task, account, pending.id, approve, response, now) });
      setResponse(""); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Permintaan belum dapat diputuskan."); }
  }

  return <section id="perpanjangan-tenggat" className="deadline-request" aria-label="Perpanjangan tenggat">
    <div className="deadline-request-heading"><div><h3>Perpanjangan tenggat</h3><p className="small muted">Tenggat berubah setelah manager menyetujui. Estimasi jam tetap.</p></div>
      {canRequestDeadline(task, account) && <button type="button" className="button secondary" onClick={() => { setDate(task.dueDate); setTime(task.dueTime ?? "17:00"); setReason(""); setError(""); setOpen(true); }}><CalendarClock size={16} />Ajukan perpanjangan</button>}
      {latest && <Badge tone={latest.status === "menunggu" ? "warn" : latest.status === "disetujui" ? "ok" : "neutral"}>{latest.status === "menunggu" ? "Menunggu persetujuan" : latest.status === "disetujui" ? "Disetujui" : "Ditolak"}</Badge>}
    </div>
    {latest && <div className="deadline-request-body">
      <p className="small muted">Diajukan oleh <strong>{memberById(latest.memberId)?.name ?? "Karyawan"}</strong></p>
      <dl className="deadline-comparison"><div><dt>Tenggat saat pengajuan</dt><dd><strong>{shortDate(latest.previousDate)}</strong><span>{latest.previousTime} WIB</span></dd></div><div><dt>Usulan baru</dt><dd><strong>{shortDate(latest.dueDate)}</strong><span>{latest.dueTime} WIB</span></dd></div></dl>
      <div className="deadline-reason"><h4>Alasan pengajuan</h4><p>{latest.reason}</p></div>
      {pending && <p className="small muted">Tenggat yang berlaku: {shortDate(task.dueDate)} {task.dueTime ?? "17:00"} WIB. Pengerjaan tetap dapat diperbarui selama menunggu.</p>}
      {latest.response && <p className="small">Catatan manager: {latest.response}</p>}
      {pending && manager && <><label className="field"><span className="field-label">Catatan keputusan (wajib jika ditolak)</span><textarea value={response} onChange={e => setResponse(e.target.value)} maxLength={1000} /></label>
        <p className="small muted">Periksa dampaknya pada pekerjaan lain dan jadwal tim sebelum menyetujui.</p>
        <div className="page-actions"><button type="button" className="button secondary" onClick={() => decide(false)}>Tolak perpanjangan</button><button type="button" className="button primary" onClick={() => decide(true)}>Setujui perpanjangan</button></div></>}
    </div>}
    {error && !open && <p role="alert" className="field-error">{error}</p>}
    {requests.length > 1 && <details className="disclosure"><summary>Riwayat pengajuan ({requests.length - 1})</summary><div className="deadline-request-body">{requests.filter(r => r.id !== latest?.id).map(r => <article key={r.id}><strong>{shortDate(r.dueDate)} {r.dueTime} WIB · {r.status}</strong><p className="small">{r.reason}</p>{r.response && <p className="small muted">Catatan manager: {r.response}</p>}</article>)}</div></details>}
    {open && <Modal title="Ajukan perpanjangan tenggat" onClose={() => setOpen(false)}><form className="work-form" noValidate onSubmit={e => {
      e.preventDefault();
      try {
        dispatch({ type: "upsertTask", task: requestDeadline(task, account, { id: crypto.randomUUID(), dueDate: date, dueTime: time, reason }, now) });
        setError(""); setOpen(false);
      } catch (e) { setError(e instanceof Error ? e.message : "Permintaan belum dapat dikirim."); }
    }}>
      <p className="dialog-summary">Tenggat saat ini {shortDate(task.dueDate)} {task.dueTime ?? "17:00"} WIB tetap berlaku sampai pengajuan disetujui manager.</p>
      <label className="field"><span className="field-label">Usulan tanggal baru</span><input className="input" type="date" data-autofocus value={date} onChange={e => setDate(e.target.value)} /></label>
      <label className="field"><span className="field-label">Usulan jam baru (WIB)</span><input className="input" type="time" value={time} onChange={e => setTime(e.target.value)} /></label>
      <label className="field"><span className="field-label">Alasan perpanjangan</span><textarea value={reason} maxLength={1000} onChange={e => setReason(e.target.value)} placeholder="Jelaskan kendala dan rencana agar pekerjaan selesai pada tenggat baru." /></label>
      {error && <p role="alert" className="field-error">{error}</p>}
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setOpen(false)}>Batal</button><button className="button primary" type="submit">Kirim pengajuan</button></div>
    </form></Modal>}
  </section>;
}
