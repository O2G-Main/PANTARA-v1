"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ClipboardCheck, Inbox, UserRoundCheck, Users } from "lucide-react";
import { MetricCard, PageHeading, SectionTitle } from "@/components/app/parts";
import { MonthPicker } from "@/components/hr/month-picker";
import { ReviewDonut } from "@/components/hr/division-charts";
import { PERIOD } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { gaps, missing, monthlyResults, monthName } from "@/lib/hr/overview";
import { contractFilters, contractQueue } from "@/lib/hr/contract-queue";
import { emptyFollowUps } from "@/lib/hr/follow-up";
import { DATA_MODE } from "@/lib/api";
import { developmentRelation, developmentStatus, developmentStatuses, emptyDevelopmentCycles } from "@/lib/hr/development-cycle";
import { developmentSchedule } from "@/lib/hr/development-queue";
import { date } from "@/lib/format";
import { hrQueue } from "@/lib/hr/queue";
import { DivisionComposition, ReviewCoverageHistory } from "./dashboard-insights";
import styles from "./dashboard.module.css";

export default function HrPage() {
  const { members, hrRequests = [], performanceReviews = [], period, loading, error, today, hrFollowUps = emptyFollowUps, hrDevelopment = emptyDevelopmentCycles } = useDemo();
  const [selectedMonth, setSelectedMonth] = useState("");
  const [historyEnd, setHistoryEnd] = useState("");
  const defaultMonth = (period?.start || PERIOD.start).slice(0, 7);
  const month = selectedMonth || defaultMonth;
  const queue = hrQueue(members, hrRequests);
  const contracts = contractQueue(members.map(member => ({ member })), hrFollowUps.contracts, today);
  const scheduled = developmentSchedule(members, hrFollowUps.development);
  const dueReviews = scheduled.flatMap(item => {
    const progress = hrDevelopment.plans[item.key];
    const status = developmentStatus(progress);
    const member = item.scope === "individual" ? members.find(person => person.id === item.id) : undefined;
    const stale = member && developmentRelation(member, item.month, progress, hrDevelopment, hrFollowUps.development) === "stale";
    const needsResponse = stale || status === "review" || status === "returned";
    if (!needsResponse && (item.reviewDate > today || status === "validated")) return [];
    const label = stale ? "Tautan target perlu ditinjau" : needsResponse ? developmentStatuses[status] :
      item.reviewDate === today ? "Jatuh tempo hari ini" : "Tanggal tinjauan lewat";
    const href = item.scope === "team" || DATA_MODE !== "mock" ? item.href :
      "/hr/pengembangan?" + new URLSearchParams(item.scope === "individual"
        ? { view: "individual", member: item.id, month: item.month }
        : { view: "division", division: item.label, month: item.month });
    return [{ ...item, statusLabel: label, needsResponse, href }];
  }).sort((a, b) => Number(b.needsResponse) - Number(a.needsResponse));
  const results = monthlyResults(members, performanceReviews, month);
  const reviewed = results.filter(result => result.status === "complete").length;
  const gapEntries = Object.entries(gaps);
  const incomplete = members.filter(member => missing(member, "any")).length;
  const profileGaps = gapEntries.map(([key, label]) => ({
    key, label, count: members.filter(member => missing(member, key)).length,
  })).sort((a, b) => b.count - a.count);
  const gapScale = Math.max(1, ...profileGaps.map(gap => gap.count));
  const freelancers = members.filter(member => member.employmentType === "freelancer").length;
  const history = "/hr/riwayat?month=" + month;

  return <div className="page-enter">
    <PageHeading title="Dashboard HR" subtitle="Pantau pengajuan, kelengkapan profil, dan progres penilaian anggota."
      actions={<Link className="button secondary" href={"/hr/pengembangan?month=" + month}>Buka pengembangan</Link>} />
    {error && <p role="alert" className="decision-banner warn">{error}</p>}
    {loading && !members.length ? <p className="card" role="status">Memuat data Dashboard HR…</p> : <>
      <div className="metrics-grid" aria-label="Ringkasan HR">
        <MetricCard icon={Inbox} label="Pengajuan menunggu" value={String(queue.length)} note={queue.length ? "Perlu ditinjau HR" : "Antrean kosong"} href="/hr/inbox?filter=pending" tone={queue.length ? "warn" : undefined} />
        <MetricCard icon={UserRoundCheck} label="Profil belum lengkap" value={String(incomplete)} note="Cek divisi, ketersediaan, dan kompetensi" href="/hr/anggota?gap=any" tone={incomplete ? "warn" : undefined} />
        <MetricCard icon={ClipboardCheck} label="Penilaian lengkap" value={`${reviewed}/${members.length}`} note={monthName(month)} href={history + "&status=complete"} />
        <MetricCard icon={Users} label="Anggota" value={String(members.length)} note={`${members.length - freelancers} karyawan · ${freelancers} freelancer`} href="/hr/anggota" />
      </div>

      <section className="card spaced" aria-labelledby="hr-queue-title">
        <div className={styles.queueHeading}>
          <h2 id="hr-queue-title">Perlu tindakan</h2>
          <Link className="button secondary" href="/hr/inbox?filter=pending">Buka inbox <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <ul className={styles.queue}>
          {(["overdue", "soon", "undated"] as const).map(key => {
            const count = contracts.filter(item => item.deadline === key).length;
            return <li key={key}><span>{contractFilters[key]} · {count} kontrak</span>
              <Link className="text-link" href={history + "&contracts=1&contractDeadline=" + key} aria-label={`Tinjau kontrak: ${contractFilters[key]}`}>Tinjau</Link></li>;
          })}
          {dueReviews.map(item => <li key={item.key}>
            <div><strong>Tinjauan pengembangan · {item.label}</strong>
              <p className="small muted">{item.statusLabel} · {date(item.reviewDate)}</p></div>
            <Link className="text-link" href={item.href} aria-label={`Tinjau rencana pengembangan ${item.label}`}>Tinjau</Link>
          </li>)}
          {queue.slice(0, 3).map(request => <li key={request.id}>
            <div><strong>{request.title}</strong><p className="small muted">{request.sender} · {"start" in request && typeof request.start === "string" ? "Mulai " : ""}{new Date("start" in request && typeof request.start === "string" ? request.start : request.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" })}</p></div>
            <Link className="text-link" href={request.href} aria-label={`Tinjau ${request.title} dari ${request.sender}`}>Tinjau <ArrowRight size={14} aria-hidden="true" /></Link>
          </li>)}
        </ul>
      </section>

      <div className={`hr-overview-grid spaced ${styles.panels}`}>
        <section id="kelengkapan-profil" className={`card ${styles.profile}`}>
          <SectionTitle title="Data profil yang perlu dilengkapi" subtitle="Jumlah anggota per kategori. Satu anggota bisa muncul di beberapa kategori." action={<Link className="text-link" href="/hr/tim">Lihat tim &amp; divisi</Link>} />
          {incomplete ? <>
            <ul className={styles.bars}>{profileGaps.map(({ key, label, count }) => {
              const summary = <><span>{label}</span><strong>{count} orang</strong></>;
              return <li key={key}>
                {count > 0 ? <Link className={styles.barLabel} href={`/hr/anggota?gap=${key}`}>{summary}<ArrowRight size={14} aria-hidden="true" /></Link> : <div className={styles.barLabel}>{summary}</div>}
                <div className={styles.track} aria-hidden="true"><span style={{ width: `${count / gapScale * 100}%` }} /></div>
              </li>;
            })}</ul>
            <div className={`small muted ${styles.scale}`} aria-hidden="true"><span>0</span><span>{gapScale} orang</span></div>
          </> : <p className="muted">{members.length ? "Semua profil anggota sudah lengkap." : "Data profil muncul setelah anggota ditambahkan."}</p>}
        </section>
        <div className={styles.monthlySummary}><ReviewDonut rows={results} href={status => `${history}&status=${status}`} action={<MonthPicker value={month} onChange={value => {
          setSelectedMonth(value);
          setHistoryEnd(value);
        }} />} /></div>
        <ReviewCoverageHistory members={members} reviews={performanceReviews} month={month} endMonth={historyEnd || defaultMonth} onMonthChange={setSelectedMonth} />
        <DivisionComposition members={members} />
      </div>
    </>}
  </div>;
}
