"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, CalendarOff, CircleAlert, Search, SlidersHorizontal, Users } from "lucide-react";
import { EmptyState, PageHeading, Person } from "@/components/app/parts";
import { Badge } from "@/components/ui";
import { Paged } from "@/components/ui/pager";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { PERIOD } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { leaveStatus } from "@/lib/engine/leave";
import { number, percent, shortDate } from "@/lib/format";
import { workloadRows, workloadForecast, teamWorkloadTotals, type LoadState } from "@/lib/workload";
import styles from "./capacity.module.css";

type Filter = "all" | "available" | "attention" | "unknown";
const states: Record<LoadState, { label: string; tone: "ok" | "warn" | "crit" | "neutral" }> = {
  available: { label: "Masih tersedia", tone: "ok" }, near: { label: "Hampir penuh", tone: "warn" }, over: { label: "Melebihi kapasitas", tone: "crit" }, unavailable: { label: "Tidak tersedia", tone: "neutral" }, unknown: { label: "Data belum diisi", tone: "neutral" },
};
const h = (value: number) => `${number(value, 1)} jam`;

export function Capacity() {
  const { members, tasks, period, today, settings, loading, error: loadError, reload, dispatch } = useDemo();
  const currentPeriod = period ?? PERIOD;
  const ratio = settings.reserveRatio ?? 0;
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [draftReserve, setDraftReserve] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const listHeading = useRef<HTMLHeadingElement>(null);
  const rows = workloadRows(members, tasks, currentPeriod, today, ratio);
  const totals = teamWorkloadTotals(rows);
  const available = rows.filter(row => row.state === "available");
  const attention = rows.filter(row => row.state === "over" || row.state === "near" || row.state === "unavailable");
  const unknown = rows.filter(row => row.state === "unknown");
  const onLeave = rows.filter(row => row.leaveDays.length > 0);
  const pendingLeave = members.flatMap(member => member.leaveRequests ?? []).filter(request => leaveStatus(request) === "menunggu" && request.manager === "menunggu").length;
  const forecast = workloadForecast(members, tasks, today);
  const chartMax = Math.max(1, ...forecast.flatMap(week => [week.planned, week.capacity]));
  const shown = rows.filter(row => (filter === "all" || filter === "available" && row.state === "available" || filter === "attention" && (row.state === "over" || row.state === "near" || row.state === "unavailable") || filter === "unknown" && row.state === "unknown") && `${row.member.name} ${row.member.team ?? ""} ${row.member.division ?? ""}`.toLocaleLowerCase("id").includes(query.toLocaleLowerCase("id")));
  function inspect(next: Filter) { setFilter(next); setQuery(""); listHeading.current?.focus({ preventScroll: true }); listHeading.current?.scrollIntoView({ block: "start", behavior: "instant" }); }
  async function saveReserve() {
    if (busy) return;
    setBusy(true); setError(""); setMessage("");
    const next = { ...settings, reserveRatio: (draftReserve ?? ratio * 100) / 100 };
    try {
      const saved = DATA_MODE === "api" ? (await api.workspace.updateSettings(next)).settings : next;
      dispatch({ type: "settings", settings: saved }); setDraftReserve(null); setMessage("Cadangan kapasitas diperbarui.");
    } catch (err) { setError(err instanceof ApiError ? err.message : "Cadangan belum tersimpan. Coba lagi."); }
    finally { setBusy(false); }
  }

  if (loading) return <div className="answer-skeleton" role="status" aria-label="Memuat beban kerja"><div /><div /><div /></div>;
  if (loadError) return <EmptyState icon={CircleAlert} title="Beban kerja belum dapat dimuat" text="Data dari server belum tersedia. Muat ulang sebelum mengambil keputusan." action={<button type="button" className="button secondary" onClick={() => void reload()}>Coba lagi</button>} />;
  return <div className="page-enter">
    <PageHeading title="Beban kerja" subtitle={`Rencanakan pembagian tugas untuk sisa periode ${currentPeriod.label}.`} actions={<Link className="button secondary" href="/cuti"><CalendarOff size={17} aria-hidden="true" />Kelola cuti</Link>} />
    <div className={styles.bento}>
      <section className={`card ${styles.overview}`} aria-labelledby="team-capacity-title">
        <div className={styles.sectionHead}><h2 id="team-capacity-title">Kapasitas tim</h2><span>{h(totals.capacity)} dari {totals.known} anggota</span></div>
        <div className={styles.headline}><strong>{number(totals.remaining, 1)}<span> jam</span></strong><div><span>Sisa waktu tim</span><p>Setelah dikurangi rencana tugas dan cadangan.</p></div></div>
        <div className={styles.teamBar} role="img" aria-label={`Dari ${h(totals.capacity)}: ${h(totals.planned)} untuk tugas, ${h(totals.reserve)} cadangan, ${h(totals.remaining)} belum terpakai`}><span style={{ width: `${totals.capacity ? Math.min(100, totals.planned / totals.capacity * 100) : 0}%` }} /><span style={{ width: `${totals.capacity ? Math.max(0, Math.min(totals.reserve, totals.capacity - totals.planned) / totals.capacity * 100) : 0}%` }} /></div>
        <dl className={styles.breakdown}><div><dt><i />Untuk tugas</dt><dd>{h(totals.planned)}</dd></div><div><dt><i />Untuk mendadak</dt><dd>{h(totals.reserve)}</dd></div><div><dt><i />Belum terpakai</dt><dd>{h(totals.remaining)}</dd></div></dl>
        {totals.shortfall > 0 && <p className={styles.summaryWarning}>Kebutuhan waktu tim melebihi kapasitas sebesar {h(totals.shortfall)}.</p>}
        <div className={styles.quickFilters}><button type="button" onClick={() => inspect("available")}><Users size={16} aria-hidden="true" /><strong>{available.length}</strong> anggota masih tersedia<ArrowRight size={14} aria-hidden="true" /></button><button type="button" onClick={() => inspect("unknown")}><strong>{unknown.length}</strong> data belum diisi<ArrowRight size={14} aria-hidden="true" /></button></div>

      </section>
      <section className={`card ${styles.attention}`} aria-labelledby="attention-title"><div className={styles.sectionHead}><h2 id="attention-title">Perlu perhatian</h2><Badge tone={attention.length ? "warn" : "ok"}>{attention.length} anggota</Badge></div>
        {attention.length ? <ul className={styles.attentionList}>{attention.slice(0, 3).map(row => <li key={row.member.id}><Person member={row.member} sub={row.excess > 0 ? `Lebih ${h(row.excess)}` : row.state === "unavailable" ? "Tidak ada jam tersedia" : "Mendekati batas kapasitas"} /></li>)}</ul> : <div className={styles.calm}><Users size={28} aria-hidden="true" /><p>Tidak ada anggota yang mendekati atau melebihi kapasitas.</p></div>}
        {attention.length > 0 && <button type="button" className="button secondary" onClick={() => inspect("attention")}>Periksa beban anggota<ArrowRight size={15} aria-hidden="true" /></button>}
      </section>
      <section className={`card ${styles.forecast}`} aria-labelledby="forecast-title"><div className={styles.sectionHead}><h2 id="forecast-title">Pandangan 4 minggu</h2><span>Estimasi, bukan jam aktual</span></div>
        <div className={styles.chartLegend}><span><i />Rencana tugas</span><span><i />Kapasitas</span></div>
        <div className={styles.weekChart}>{forecast.map(week => <div key={week.start} className={styles.week}><div className={styles.weekBars} role="img" aria-label={`Minggu ${shortDate(week.start)}: ${h(week.planned)} rencana, ${h(week.capacity)} kapasitas`}><span style={{ height: `${week.planned / chartMax * 100}%` }} /><span style={{ height: `${week.capacity / chartMax * 100}%` }} /></div><strong>{shortDate(week.start)}</strong><span>{number(week.planned)} / {number(week.capacity)} jam</span></div>)}</div>
        <p className={styles.hint}>Sisa estimasi tugas dibagi rata hingga tenggat. Kapasitas minggu berikutnya mengikuti jam dasar, dikurangi cuti.</p>
      </section>
      <section className={`card ${styles.leave}`} aria-labelledby="leave-title"><div className={styles.sectionHead}><h2 id="leave-title">Ketersediaan & cuti</h2><CalendarOff size={19} aria-hidden="true" /></div><p className={styles.leaveCount}><strong>{onLeave.length}</strong> anggota memiliki cuti pada sisa periode ini</p><p className={styles.hint}>{pendingLeave ? `${pendingLeave} pengajuan menunggu keputusan Anda.` : "Tidak ada pengajuan menunggu keputusan Anda."}</p><Link className="button secondary" href="/cuti">Tinjau pengajuan cuti<ArrowRight size={15} aria-hidden="true" /></Link><p className={styles.hint}>Cuti mengurangi kapasitas setelah Manager dan HR menyetujui.</p></section>
    </div>
    <section className={`card ${styles.memberSection}`} aria-labelledby="load-members-title"><div className={styles.sectionHead}><h2 id="load-members-title" tabIndex={-1} ref={listHeading}>Beban per anggota</h2><label className={styles.search}><Search size={16} aria-hidden="true" /><input className="input" aria-label="Cari anggota atau tim" placeholder="Cari anggota atau tim" value={query} onChange={event => setQuery(event.target.value)} /></label></div>
      <div className={`toggle ${styles.filters}`} role="group" aria-label="Filter beban anggota">{([["all", "Semua", rows.length], ["available", "Masih tersedia", available.length], ["attention", "Perlu perhatian", attention.length], ["unknown", "Data belum diisi", unknown.length]] as const).map(([value, label, count]) => <button type="button" key={value} aria-pressed={filter === value} className={filter === value ? "selected" : ""} onClick={() => setFilter(value)}>{label} <span>{count}</span></button>)}</div>
      {shown.length ? <Paged items={shown} size={6} unit="anggota" compact>{page => <div className={styles.tableScroll} role="region" aria-label="Beban per anggota" tabIndex={0}><table className={styles.table}><thead><tr><th scope="col">Anggota</th><th scope="col">Rencana / kapasitas efektif</th><th scope="col">Kondisi</th><th scope="col"><span className="sr-only">Aksi</span></th></tr></thead><tbody>{page.map(row => <tr key={row.member.id}><td><Person member={row.member} sub={row.member.team ?? row.member.role} /></td><td>{row.capacity === null ? <span className={styles.hint}>Jam dasar belum diisi HR</span> : <div className={styles.memberLoad}><div><strong>{h(row.planned)} / {h(row.capacity)}</strong><span>{row.excess ? `Lebih ${h(row.excess)}` : `Sisa ${h(row.free)}`}</span></div><div className={styles.memberBar} data-tone={row.state} role="img" aria-label={row.capacity ? `Terisi ${percent(row.planned / row.capacity)}` : "Tidak ada kapasitas tersedia"}><span style={{ width: `${row.capacity ? Math.min(100, row.planned / row.capacity * 100) : 0}%` }} /></div></div>}</td><td><Badge tone={states[row.state].tone}>{states[row.state].label}</Badge>{row.leaveDays.length > 0 && <span className={styles.leaveNote}><CalendarOff size={12} aria-hidden="true" />{row.leaveDays.length} hari cuti</span>}</td><td><Link className="button secondary" href={`/tim/${row.member.id}`} aria-label={`Lihat alokasi ${row.member.name}`}>Rincian<ArrowRight size={14} aria-hidden="true" /></Link></td></tr>)}</tbody></table></div>}</Paged> : <EmptyState icon={Search} title={rows.length ? "Tidak ada anggota yang cocok" : "Belum ada anggota di ruang kerja"} text={rows.length ? "Ubah pencarian atau pilih filter Semua." : "Tambahkan anggota dan lengkapi jam dasar agar kapasitas dapat dihitung."} action={rows.length ? <button className="button secondary" onClick={() => { setFilter("all"); setQuery(""); }}>Reset pencarian</button> : <Link className="button secondary" href="/tim">Buka anggota tim</Link>} />}
      <p className={styles.method}><CircleAlert size={15} aria-hidden="true" />Kapasitas efektif = jam dasar HR ÷ 5 × sisa hari kerja tanpa cuti. Angka tugas adalah estimasi, bukan penilaian kinerja.</p>
    </section>
    <details className={`card ${styles.settings}`}><summary><SlidersHorizontal size={17} aria-hidden="true" /><span>Atur cadangan untuk tugas mendadak</span><span>{percent(ratio)}</span></summary><form onSubmit={event => { event.preventDefault(); void saveReserve(); }}><p className={styles.hint}>Cadangan disisihkan dari kapasitas tiap anggota. Tugas prioritas tinggi tetap dapat memakainya. Cadangan minimum dari HR tetap berlaku.</p><label className="field"><span className="field-label">Cadangan {draftReserve ?? Math.round(ratio * 100)}%</span><input type="range" min={0} max={30} step={5} disabled={busy} value={draftReserve ?? Math.round(ratio * 100)} onChange={event => setDraftReserve(Number(event.target.value))} /></label><button className="button secondary" disabled={busy || draftReserve === null}>{busy ? "Menyimpan..." : "Simpan cadangan"}</button>{error && <p role="alert" className="field-error">{error}</p>}{message && <p role="status">{message}</p>}</form></details>
  </div>;
}
