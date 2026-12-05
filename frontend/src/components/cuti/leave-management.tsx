"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { updateQuery } from "@/lib/hr/query";
import { useState } from "react";
import { ArrowRight, CalendarDays, CalendarOff, Check, ChevronDown, CircleAlert, ClipboardList, Clock3, ShieldCheck } from "lucide-react";
import { EmptyState, PageHeading, Person } from "@/components/app/parts";
import { HrSectionNav } from "@/components/hr/section-nav";
import { Badge, Modal } from "@/components/ui";
import { Paged } from "@/components/ui/pager";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { decideLeave, leaveStatus } from "@/lib/engine/leave";
import { workdays } from "@/lib/engine/capacity";
import { tasksDuringLeave, scheduledLeave } from "@/lib/workload";
import { date, shortDate } from "@/lib/format";
import styles from "./leave-management.module.css";

type Filter = "mine" | "all" | "approved" | "rejected";
export function LeaveManagement() {
  const { members, tasks, today, loading, error: loadError, reload, dispatch } = useDemo();
  const account = useSession();
  const requestedId = useSearchParams().get("request");
  const by = account?.role === "hr" ? "hr" : "manager";
  const allowed = account?.role === "hr" || account?.role === "manager";
  const [filter, setFilter] = useState<Filter>("mine");
  const [selected, setSelected] = useState<{ memberId: string; requestId: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const requests = members.flatMap(member => (member.leaveRequests ?? []).map(request => ({ member, request, status: leaveStatus(request) }))).toSorted((a, b) => b.request.requestedAt.localeCompare(a.request.requestedAt));
  const mine = requests.filter(item => item.status === "menunggu" && item.request[by] === "menunggu");
  const approved = requests.filter(item => item.status === "disetujui");
  const rejected = requests.filter(item => item.status === "ditolak");
  const visible = filter === "mine" ? mine : filter === "approved" ? approved : filter === "rejected" ? rejected : requests;
  const current = requests.find(item => selected ? item.member.id === selected.memberId && item.request.id === selected.requestId : item.request.id === requestedId);
  const impacted = current ? tasksDuringLeave(current.member.id, current.request.start, current.request.end, tasks, today) : [];
  const upcoming = scheduledLeave(members, today);
  async function decide(approve: boolean) {
    if (!allowed || !current || busy || current.status !== "menunggu" || current.request[by] !== "menunggu") return;
    setBusy(true); setError(""); setNotice("");
    try {
      const member = DATA_MODE === "api" ? (by === "hr" ? await api.hr.decideLeave(current.request.id, approve) : await api.members.decideLeave(current.member.id, current.request.id, approve)).member : decideLeave(current.member, current.request.id, by, approve);
      dispatch({ type: "upsertMember", member });
      const saved = member.leaveRequests?.find(request=>request.id === current.request.id);
      setNotice(!approve ? "Pengajuan cuti ditolak." : saved && leaveStatus(saved) === "disetujui" ? "Cuti disetujui oleh Manager dan HR. Kapasitas sudah diperbarui." : "Persetujuan Anda tersimpan. Menunggu persetujuan pihak lainnya.");
    } catch (err) { setError(err instanceof ApiError ? err.message : "Keputusan belum tersimpan. Coba lagi."); }
    finally { setBusy(false); }
  }
  if (!allowed) return null;
  if (loading) return <div className="answer-skeleton" role="status" aria-label="Memuat pengajuan cuti"><div /><div /><div /></div>;
  if (loadError) return <EmptyState icon={CircleAlert} title="Pengajuan cuti belum dapat dimuat" text="Data dari server belum tersedia. Muat ulang sebelum memberi keputusan." action={<button type="button" className="button secondary" onClick={() => void reload()}>Coba lagi</button>} />;
  return <div className="page-enter"><PageHeading title="Kelola cuti" subtitle="Tinjau pengajuan, periksa pekerjaan yang terdampak, lalu beri keputusan." actions={<Link className="button secondary" href={by === "hr" ? "/hr" : "/kapasitas"}>{by === "hr" ? "Dashboard HR" : "Lihat beban kerja"}<ArrowRight size={16} aria-hidden="true" /></Link>} />
    {by === "hr" && <HrSectionNav route="/cuti" />}
    <div className={styles.summary}><section className={`card ${styles.incoming}`}><Clock3 size={21} aria-hidden="true" /><div><strong>{mine.length}</strong><h2>Menunggu keputusan Anda</h2><p>Setiap pengajuan perlu persetujuan Manager dan HR.</p></div></section><section className="card"><CalendarOff size={21} aria-hidden="true" /><div><strong>{new Set(upcoming.map(item => item.member.id)).size}</strong><h2>Anggota dengan cuti terjadwal</h2><p>Termasuk cuti yang sudah tercatat pada profil anggota.</p></div></section></div>
    {error && !current && <p className="field-error spaced" role="alert">{error}</p>}
    {notice && <p className={styles.notice} role="status"><Check size={17} aria-hidden="true" />{notice}</p>}
    <section className={`card ${styles.requests}`} aria-labelledby="leave-requests-title"><h2 id="leave-requests-title">Pengajuan cuti</h2><div className={`toggle ${styles.filters}`} role="group" aria-label="Filter pengajuan cuti">{([["mine", "Perlu keputusan Anda", mine.length], ["all", "Semua", requests.length], ["approved", "Disetujui", approved.length], ["rejected", "Ditolak", rejected.length]] as const).map(([value, label, count]) => <button type="button" key={value} aria-pressed={filter === value} className={filter === value ? "selected" : ""} onClick={() => setFilter(value)}>{label} ({count})</button>)}</div>
      {visible.length ? <Paged items={visible} unit="pengajuan" compact>{items => <ul className={styles.requestList}>{items.map(({ member, request, status }) => <li key={`${member.id}:${request.id}`}><Person member={member} sub={`${shortDate(request.start)} – ${shortDate(request.end)} · ${workdays(request.start, request.end).length} hari kerja`} /><div className={styles.requestState}><Badge tone={status === "disetujui" ? "ok" : status === "ditolak" ? "crit" : "warn"}>{status === "menunggu" && request[by] !== "menunggu" ? `Menunggu ${by === "hr" ? "Manager" : "HR"}` : status === "menunggu" ? "Perlu keputusan" : status === "disetujui" ? "Disetujui" : "Ditolak"}</Badge><button className="button secondary" type="button" onClick={() => { setSelected({ memberId: member.id, requestId: request.id }); setError(""); setNotice(""); }} aria-label={`Tinjau cuti ${member.name}, ${shortDate(request.start)}`}>Tinjau<ArrowRight size={14} aria-hidden="true" /></button></div></li>)}</ul>}</Paged> : <EmptyState icon={CalendarOff} title={filter === "mine" ? "Tidak ada pengajuan yang perlu Anda putuskan" : "Belum ada pengajuan pada filter ini"} text="Pengajuan dari halaman Cuti karyawan akan tampil di sini." action={filter !== "all" ? <button className="button secondary" onClick={() => setFilter("all")}>Lihat semua pengajuan</button> : undefined} />}
    </section>
    <section className={`card ${styles.schedule}`} aria-labelledby="leave-schedule-title"><h2 id="leave-schedule-title">Jadwal cuti tim</h2><p>Siapa yang cuti, kapan, dan berapa lama.</p>{upcoming.length ? <Paged items={upcoming} size={6} unit="jadwal cuti" compact>{items => <><div className={styles.scheduleHeader} aria-hidden="true"><span>Anggota</span><span>Tanggal cuti</span><span>Durasi</span></div><ul className={styles.scheduleList}>{items.map(({ member, start, end, days }) => <li key={`${member.id}:${start}`}><Person member={member} sub="" /><div className={styles.scheduleDates}><CalendarOff size={16} aria-hidden="true" /><span>{start === end ? date(start) : `${start.slice(0, 4) === end.slice(0, 4) ? shortDate(start) : date(start)} – ${date(end)}`}</span></div><span className={styles.duration}>{days} hari kerja</span></li>)}</ul></>}</Paged> : <p className={styles.scheduleEmpty}>Belum ada cuti terjadwal mulai hari ini.</p>}</section>

    {current && <Modal title="Tinjau pengajuan cuti" onClose={() => { setSelected(null); if (requestedId) updateQuery({ request: "" }); }} className={styles.review} footer={current.status === "menunggu" && current.request[by] === "menunggu" ? <div className={styles.reviewFooter}>
          <p className={styles.decisionHint}>{current.request[by === "manager" ? "hr" : "manager"] === "disetujui" ? (by === "manager" ? "HR" : "Manager")+" sudah menyetujui. Jika Anda setuju, cuti berlaku dan kapasitas kerja diperbarui." : "Jika Anda setuju, pengajuan masih menunggu persetujuan "+(by === "manager" ? "HR" : "Manager")+". Kapasitas belum berubah."}</p>
          <div className={styles.actions}><button type="button" className="button secondary" disabled={busy} onClick={()=>void decide(false)}>Tolak pengajuan</button><button type="button" className="button primary" disabled={busy} onClick={()=>void decide(true)}><Check size={16} aria-hidden="true"/>{busy ? "Menyimpan..." : "Setujui cuti"}</button></div>
        </div> : undefined}>
      <div className={styles.reviewBody}>
        <header className={styles.reviewIdentity}>
          <Person member={current.member}/>
          <Badge tone={current.status === "disetujui" ? "ok" : current.status === "ditolak" ? "crit" : "neutral"}>{current.status === "disetujui" ? "Cuti disetujui" : current.status === "ditolak" ? "Pengajuan ditolak" : current.request[by] === "menunggu" ? "Perlu keputusan Anda" : "Menunggu persetujuan"}</Badge>
        </header>
        <dl className={styles.leaveFacts} aria-label="Ringkasan cuti">
          <div className={styles.dateFact}><dt><CalendarDays size={17} aria-hidden="true"/>Tanggal cuti</dt><dd>{current.request.start === current.request.end ? date(current.request.start) : (current.request.start.slice(0,4) === current.request.end.slice(0,4) ? shortDate(current.request.start) : date(current.request.start)) + " – " + date(current.request.end)}</dd></div>
          <div><dt><Clock3 size={16} aria-hidden="true"/>Durasi</dt><dd>{workdays(current.request.start,current.request.end).length} hari kerja</dd></div>
          <div><dt><CalendarOff size={16} aria-hidden="true"/>Jenis pengajuan</dt><dd>{current.request.type === "izin" ? "Izin" : current.request.type === "sakit" ? "Sakit" : "Cuti tahunan"}</dd></div>
        </dl>
        <section className={styles.reason}><h3>Alasan pengajuan</h3><p>{current.request.reason}</p></section>
        <section className={styles.workImpact} aria-label="Dampak pada tugas">
          <div className={styles.sectionHeading}><ClipboardList size={18} aria-hidden="true"/><h3>Tugas selama cuti</h3><Badge tone={impacted.length ? "warn" : "neutral"}>{impacted.length} tugas</Badge></div>
          {impacted.length ? <>
            <p className={styles.hint}>Periksa tugas berikut sebelum memberi keputusan. Tugas tetap pada penanggung jawabnya setelah cuti disetujui.</p>
            <ul className={styles.impacted}>{impacted.slice(0,2).map(task=><li key={task.id}><details className={styles.taskDetail}><summary><span><strong>{task.title}</strong><small>Tenggat {shortDate(task.dueDate)}</small></span><ChevronDown size={16} aria-hidden="true"/></summary><div><p>{task.description || "Deskripsi tugas belum ditambahkan."}</p>{by === "manager" && <Link className="text-link" href={"/tugas/"+task.id}>Buka tugas lengkap<ArrowRight size={14} aria-hidden="true"/></Link>}</div></details></li>)}</ul>
            {impacted.length > 2 && <details className={styles.moreTasks}><summary>Lihat {impacted.length-2} tugas lainnya<ChevronDown size={16} aria-hidden="true"/></summary><ul className={styles.impacted}>{impacted.slice(2).map(task=><li key={task.id}><details className={styles.taskDetail}><summary><span><strong>{task.title}</strong><small>Tenggat {shortDate(task.dueDate)}</small></span><ChevronDown size={16} aria-hidden="true"/></summary><div><p>{task.description || "Deskripsi tugas belum ditambahkan."}</p>{by === "manager" && <Link className="text-link" href={"/tugas/"+task.id}>Buka tugas lengkap<ArrowRight size={14} aria-hidden="true"/></Link>}</div></details></li>)}</ul></details>}
          </> : <p className={styles.emptyImpact}><Check size={16} aria-hidden="true"/>Tidak ada tugas aktif yang beririsan dengan tanggal cuti.</p>}
        </section>
        <section className={styles.approvalSection} aria-label="Status persetujuan">
          <div className={styles.sectionHeading}><ShieldCheck size={18} aria-hidden="true"/><h3>Persetujuan Manager dan HR</h3></div>
          <ol className={styles.approvals}>{([["manager","Manager"],["hr","HR"]] as const).map(([key,label])=><li key={key} data-own={key === by}><span>{label}{key === by && <small>Anda</small>}</span><Badge tone={current.request[key] === "disetujui" ? "ok" : current.request[key] === "ditolak" ? "crit" : "neutral"}>{current.request[key] === "disetujui" ? "Disetujui" : current.request[key] === "ditolak" ? "Ditolak" : "Belum diputuskan"}</Badge></li>)}</ol>
        </section>
        {error && <p className="field-error" role="alert">{error}</p>}
        {(current.status !== "menunggu" || current.request[by] !== "menunggu") && <p className={styles.notice} role="status"><CircleAlert size={16} aria-hidden="true"/>{current.status === "menunggu" ? "Keputusan Anda sudah tersimpan. Menunggu "+(by === "hr" ? "Manager" : "HR")+"." : current.status === "disetujui" ? "Cuti berlaku dan sudah masuk perhitungan kapasitas." : "Pengajuan ditolak. Kapasitas tidak dikurangi."}</p>}
      </div>
    </Modal>}

  </div>;
}
