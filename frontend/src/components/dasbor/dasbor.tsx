"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardList, FolderKanban, FolderPlus, ListChecks, TriangleAlert, X } from "lucide-react";
import { CapacityBar, DataBadge, MetricCard, PageHeading, Person, PriorityBadge, SectionTitle } from "@/components/app/parts";
import { Icon } from "@/components/ui";
import { Paged } from "@/components/ui/pager";
import { DATA_MODE } from "@/lib/api";
import { PERIOD } from "@/lib/demo/seed";
import { replanMessage } from "@/lib/demo/notifications";
import { useDemo } from "@/lib/demo/store";
import { replanRisks } from "@/lib/engine/capacity";
import { allocatedHours, clashingDeadline } from "@/lib/engine/score";
import { dayDate, hours, number, shortDate } from "@/lib/format";
import { projectSummary } from "@/lib/project-summary";
import { taskDistribution } from "@/lib/dashboard-summary";
import styles from "./dashboard.module.css";
import { WorkTriage } from "@/components/pekerjaan/work-triage";

const INTRO_KEY = "pantara.manager.intro.dismissed";

function TaskDonut({ distribution }: { distribution: ReturnType<typeof taskDistribution> }) {
  return <div className={styles.donutChart}>
    <svg viewBox="0 0 120 120" className={styles.donut} aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="none" stroke="var(--color-surface-muted)" strokeWidth="16" />
      {distribution.rows.map((row, index) => {
        const share = distribution.total ? row.count / distribution.total * 100 : 0;
        const start = distribution.total ? distribution.rows.slice(0, index).reduce((sum, item) => sum + item.count, 0) / distribution.total * 100 : 0;
        return share > 0 ? <circle key={row.id} className={`${styles.slice} ${styles[row.id]}`} cx="60" cy="60" r="44" fill="none" strokeWidth="16" pathLength="100" strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={-start} transform="rotate(-90 60 60)" /> : null;
      })}
      <text x="60" y="59" textAnchor="middle" className={styles.donutValue}>{distribution.total}</text>
      <text x="60" y="74" textAnchor="middle" className={styles.donutLabel}>tugas aktif</text>
    </svg>
    <ul className={styles.legend}>{distribution.rows.map(row => <li key={row.id} className={styles[row.id]}><span className={styles.swatch} aria-hidden="true" /><span>{row.label}</span><strong>{row.count}</strong></li>)}</ul>
  </div>;
}

function TeamGauge({ allocated, capacity }: { allocated: number; capacity: number }) {
  const percent = Math.round(allocated / capacity * 100);
  const remaining = capacity - allocated;
  return <figure className={styles.gauge}>
    <svg viewBox="0 0 200 120" aria-hidden="true">
      <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="var(--color-surface-muted)" strokeWidth="20" />
      <path className={allocated > capacity ? styles.gaugeOver : styles.gaugeFill} d="M20 100 A80 80 0 0 1 180 100" fill="none" strokeWidth="20" pathLength="100" strokeDasharray={`${Math.min(allocated / capacity * 100, 100)} 100`} />
      <text x="100" y="82" textAnchor="middle" className={styles.gaugeValue}>{percent}%</text>
      <text x="100" y="103" textAnchor="middle" className={styles.gaugeLabel}>teralokasi</text>
    </svg>
    <figcaption className={styles.gaugeNumbers}><span><strong>{number(allocated)}</strong> / {number(capacity)} jam teralokasi</span><span className={remaining < 0 ? "crit-text" : "muted"}>{remaining < 0 ? `Lebih ${number(-remaining)} jam` : `${number(remaining)} jam tersisa`}</span></figcaption>
  </figure>;
}

function ManagerIntro() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem(INTRO_KEY)) queueMicrotask(() => setHidden(true)); } catch { /* Panduan tetap tersedia bila penyimpanan dibatasi. */ }
  }, []);
  if (hidden) return null;
  return <details className={`disclosure ${styles.guide}`}><summary>Panduan mulai pekerjaan</summary><section className="manager-intro spaced" aria-labelledby="manager-intro-title">
    <div><h2 id="manager-intro-title">Mulai dari kebutuhan tim</h2><p>Buat tugas langsung atau kelompokkan dalam proyek, kegiatan, dan operasional rutin. Periksa kebutuhan, penerima, dan dampak ke tim sebelum menetapkan.</p></div>
    <button className="icon-button" aria-label="Tutup panduan awal" onClick={() => { setHidden(true); try { sessionStorage.setItem(INTRO_KEY, "true"); } catch { /* Penutupan tetap berlaku di halaman ini. */ } }}><Icon icon={X} /></button>
  </section></details>;
}

export function Dasbor() {
  const { tasks, members, projects, period, today, now } = useDemo();
  const activeProjects = projects.filter(project => {
    const summary = projectSummary(tasks.filter(task => task.projectId === project.id), today);
    return summary.total === 0 || summary.completed < summary.total;
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const open = tasks.filter(t => t.status === "belum").sort((a, b) => (a.priority === "tinggi" ? -1 : 0) - (b.priority === "tinggi" ? -1 : 0) || a.dueDate.localeCompare(b.dueDate));
  const complete = members.filter(m => m.availableHours !== null);
  const notes = [
    ...tasks.filter(t => t.status !== "selesai" && t.extraTime?.status === "menunggu").map(t => ({ id: `extra-${t.id}`, name: `Tinjau tambahan jam: ${t.title}`, text: `${t.extraTime!.hours} jam diminta. ${t.extraTime!.reason}`, href: `/tugas/${t.id}` })),
    ...tasks.filter(t => t.status === "belum" && t.responseReason).map(t => ({ id: `rejected-${t.id}`, name: `Pilih penerima baru: ${t.title}`, text: `Penugasan ditolak. ${t.responseReason}`, href: `/tugas/${t.id}` })),
    ...tasks.filter(t => t.status !== "selesai" && t.status !== "draf" && t.workStage === "blocked").map(t => ({ id: `blocked-${t.id}`, name: `Pekerjaan terhambat: ${t.title}`, text: "Periksa hambatan bersama penerima tugas sebelum melanjutkan pekerjaan.", href: `/tugas/${t.id}` })),
    ...replanRisks(tasks, members, today).map(r => ({ id: `ulang-${r.task.id}-${r.member.id}`, name: `Perlu jadwal ulang: ${r.task.title}`, text: replanMessage(r), href: `/tugas/${r.task.id}` })),
    ...members.filter(m => m.availableHours === null).map(m => ({ id: m.id, name: `Lengkapi ketersediaan ${m.name}`, text: "Minta HR melengkapi jam tersedia agar anggota ini bisa direkomendasikan.", href: `/tim/${m.id}` })),
    ...complete.flatMap(m => { const near = clashingDeadline(m.id, tasks); return near ? [{ id: `${m.id}-clash`, name: `Periksa tenggat ${m.name}`, text: `Dua tugas bertenggat berdekatan sekitar ${shortDate(near)}.`, href: `/tim/${m.id}` }] : []; }),
  ];
  const waiting = tasks.filter(t => t.status === "menunggu").length;
  const distribution = taskDistribution(tasks);
  const teamCapacity = complete.reduce((sum, m) => sum + (m.availableHours ?? 0), 0);
  const teamAllocated = complete.reduce((sum, m) => sum + allocatedHours(m.id, tasks), 0);
  const attention = complete.filter(m => m.availableHours! > 0 ? allocatedHours(m.id, tasks) / m.availableHours! >= .85 : allocatedHours(m.id, tasks) > 0);
  const periodLabel = period?.label ?? (DATA_MODE === "api" ? "aktif" : PERIOD.label);

  return <div className="page-enter">
    <PageHeading title="Dashboard" subtitle={`${dayDate(now)} · Pantau pekerjaan dan tentukan langkah berikutnya.`} actions={<Link className="button primary" href="/proyek?buat=1"><Icon icon={FolderPlus} />Buat pekerjaan</Link>} />
    <div className="metrics-grid">
      <MetricCard icon={FolderKanban} label="Pekerjaan aktif" value={String(activeProjects.length)} unit="pekerjaan" note="Buka progres dan tenggat" href="/proyek" />
      <MetricCard icon={ClipboardList} label="Belum dibagikan" value={String(open.length)} unit="tugas" note="Tentukan penerima tugas" href="/tugas?status=belum" />
      <MetricCard icon={TriangleAlert} label="Terhambat" value={String(distribution.rows.find(row => row.id === "blocked")!.count)} unit="tugas" note="Periksa hambatan pekerjaan" href="/tugas?stage=blocked" />
      <MetricCard icon={ListChecks} label="Perlu tindakanmu" value={String(notes.length)} unit="catatan" note="Tinjau permintaan dan risiko" href="#catatan" />
    </div>
    <WorkTriage />
    <div className={styles.overview}>
      <section className={`card ${styles.taskCard}`} aria-labelledby="task-distribution-title">
        <div className={styles.chartHeading}><h2 id="task-distribution-title">Status tugas aktif</h2><p>{distribution.total} tugas · di luar selesai dan draf</p></div>
        <TaskDonut distribution={distribution} />
        {open.length > 0 ? <Link className="button secondary" href="/tugas?status=belum">Bagikan {open.length} tugas</Link> : <Link className="text-link" href="/tugas">Lihat semua tugas</Link>}
      </section>
      <section className="card" aria-labelledby="team-load-title">
        <div className={styles.chartHeading}><h2 id="team-load-title">Beban tim</h2><Link className="text-link" href="/kapasitas">Lihat beban kerja</Link></div>
        {teamCapacity > 0 ? <TeamGauge allocated={teamAllocated} capacity={teamCapacity} /> : <p className="muted">{complete.length ? "Belum ada jam tersedia pada periode ini." : "Jam tersedia tim belum diisi."}{teamAllocated > 0 && ` ${number(teamAllocated)} jam sudah teralokasi.`}</p>}
        <div className={styles.capacityNote}><span>{periodLabel}</span><span>Data {complete.length} dari {members.length} anggota</span></div>
        <div className={styles.attention}>
          {attention.length ? <>
            <div className={styles.attentionHeading}><h3>Beban tinggi <span>{attention.length} anggota</span></h3><Link href="/kapasitas">Lihat semua</Link></div>
            <div className={styles.attentionPeople}>{attention.slice(0, 3).map(member => <Link className={styles.attentionPerson} key={member.id} href={`/tim/${member.id}`} title={`${member.name}: ${number(allocatedHours(member.id, tasks))} dari ${number(member.availableHours ?? 0)} jam teralokasi`}><span className={styles.personInitials} aria-hidden="true">{member.initials}</span><span>{member.name}</span></Link>)}</div>
          </> : <p className="muted">Belum ada anggota dengan beban 85% atau lebih.</p>}
          {complete.length < members.length && <p className={styles.capacityGap}><span className={styles.gapDot} aria-hidden="true" />{members.length - complete.length} anggota tanpa data jam tersedia</p>}
        </div>
      </section>
    </div>
    <div className={styles.overview}>
    <section className="card" aria-labelledby="active-projects-title">
      <div className="section-heading"><h2 id="active-projects-title">Kemajuan pekerjaan</h2><Link className="text-link" href="/proyek">Lihat semua pekerjaan</Link></div>
      <p className="muted small">Tugas selesai per pekerjaan · urut tenggat terdekat.</p>
      {activeProjects.length ? <Paged items={activeProjects} unit="pekerjaan" size={3}>{paged => <div className={styles.projectList}>{paged.map(project => {
        const summary = projectSummary(tasks.filter(task => task.projectId === project.id), today);
        const percent = summary.total ? Math.round(summary.completed / summary.total * 100) : null;
        return <div className={styles.projectRow} key={project.id}>
          <div className={styles.projectHeading}><h3><Link href={`/proyek/${project.id}`}>{project.name}</Link></h3>{percent !== null && <strong>{percent}%</strong>}</div>
          {summary.total > 0 ? <progress className={styles.progress} max={summary.total} value={summary.completed} aria-label={`${project.name}: ${summary.completed} dari ${summary.total} tugas selesai`} /> : null}
          <div className={styles.projectMeta}><span>{summary.total ? `${summary.completed}/${summary.total} tugas selesai` : "Belum ada tugas"}</span>{project.dueDate ? <time dateTime={project.dueDate}>Tenggat {shortDate(project.dueDate)}</time> : <span>Operasional berkelanjutan</span>}</div>
          <div className={styles.projectActions}>
            {summary.unassigned > 0 && <Link href={`/tugas?proyek=${encodeURIComponent(project.id)}&status=belum`}>{summary.unassigned} perlu dibagikan</Link>}
            {summary.blocked > 0 && <Link className="warn-text" href={`/tugas?proyek=${encodeURIComponent(project.id)}&stage=blocked`}>{summary.blocked} terhambat</Link>}
            {summary.overdue > 0 && <span className="crit-text">{summary.overdue} lewat tenggat</span>}
          </div>
        </div>;
      })}</div>}</Paged> : <p className="muted spaced">Belum ada pekerjaan aktif. Buat pekerjaan atau tambahkan tugas mandiri.</p>}
    </section>
    <section className="card" id="catatan"><SectionTitle title={`Perlu tindakanmu (${notes.length})`} />
      {notes.length ? <><div>{notes.slice(0, 2).map(n => <div className={styles.note} key={n.id}><h3>{n.name}</h3><details className="disclosure"><summary>Lihat alasan</summary><p>{n.text}</p></details><Link className="row-link accent" href={n.href}>Tinjau</Link></div>)}</div>{notes.length > 2 && <details className="disclosure spaced"><summary>{notes.length - 2} catatan lainnya</summary>{notes.slice(2).map(n => <div className={styles.note} key={n.id}><h3>{n.name}</h3><p className="muted small">{n.text}</p><Link className="row-link accent" href={n.href}>Tinjau</Link></div>)}</details>}</> : <p className="muted">Tidak ada hambatan yang perlu ditangani.</p>}
    </section>
    </div>
      <details className="card disclosure spaced" aria-labelledby="assignment-queue-title">
        <summary id="assignment-queue-title">Tugas yang perlu dibagikan ({open.length})</summary>
        <p className="muted small">Prioritas tinggi dan tenggat terdekat ditampilkan lebih dahulu.</p>
        {waiting > 0 && <Link className="text-link" href="/tugas?status=menunggu">{waiting} tugas menunggu jawaban anggota</Link>}
        {open.length ? <Paged items={open} unit="tugas" size={5}>{paged => <div className="side-list spaced">{paged.map(t => <div key={t.id} className="dna-row">
          <div><h3><Link href={`/tugas/${t.id}`}>{t.title}</Link></h3><p>{projects.find(project => project.id === t.projectId)?.name ?? "Proyek"} · tenggat {shortDate(t.dueDate)} · {t.dna ? hours(t.dna.effortHours) : "Estimasi belum diperiksa"}</p><PriorityBadge priority={t.priority} /></div>
          <Link className="button secondary" href={`/tugas/${t.id}/${t.dna?.confirmed ? "kandidat" : "kebutuhan"}`}>{t.dna?.confirmed ? "Pilih penerima" : "Periksa kebutuhan"}</Link>
        </div>)}</div>}</Paged> : <div className="empty-state"><h3>Semua tugas sudah dibagikan</h3><p>Buat tugas baru atau pantau pekerjaan yang sedang berjalan.</p><Link className="button secondary" href="/tugas">Lihat tugas</Link></div>}
      </details>
    <details className="card disclosure spaced" id="team-capacity"><summary>Ringkasan dan beban seluruh tim</summary>
      <p className="muted spaced">Periode {periodLabel}. Data tersedia untuk {complete.length} dari {members.length} anggota. Jam kerja bukan ukuran produktivitas.</p>
      <Paged items={members} unit="anggota">{paged => <div className="table-scroll stack-table"><table><thead><tr><th>Anggota</th><th>Beban kerja</th><th>Data</th></tr></thead><tbody>{paged.map(m => <tr key={m.id}><td><Link href={`/tim/${m.id}`}><Person member={m} /></Link></td><td data-label="Beban kerja">{m.availableHours !== null && m.availableHours > 0 ? <CapacityBar allocated={allocatedHours(m.id, tasks)} available={m.availableHours} /> : <span>{number(allocatedHours(m.id, tasks))} jam teralokasi · {m.availableHours === null ? "jam tersedia belum diisi" : "0 jam tersedia"}</span>}</td><td data-label="Data"><DataBadge complete={m.availableHours !== null} /></td></tr>)}</tbody></table></div>}</Paged>
    </details>
    <ManagerIntro />
  </div>;
}
