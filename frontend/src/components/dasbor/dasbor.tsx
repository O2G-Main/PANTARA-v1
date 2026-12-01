"use client";

import Link from "next/link";
import { DailyWork } from "@/components/tugas/daily-work";
import { useEffect, useState } from "react";
import { AlertTriangle, ClipboardList, Inbox, Plus, X } from "lucide-react";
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

const INTRO_KEY = "pantara.manager.intro.dismissed";

function ManagerIntro() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    try { if (sessionStorage.getItem(INTRO_KEY)) queueMicrotask(() => setHidden(true)); } catch { /* Panduan tetap tersedia bila penyimpanan dibatasi. */ }
  }, []);
  if (hidden) return null;
  return <section className="manager-intro" aria-labelledby="manager-intro-title">
    <div><h2 id="manager-intro-title">Mulai membagikan tugas</h2><p>Tulis pekerjaan, periksa kebutuhan, lalu pilih penerima. Cek dampaknya sebelum menetapkan.</p><p className="small muted">Tugas belum dikirim dan beban kerja belum berubah sampai kamu memilih Tetapkan.</p></div>
    <button className="icon-button" aria-label="Tutup panduan awal" onClick={() => { setHidden(true); try { sessionStorage.setItem(INTRO_KEY, "true"); } catch { /* Penutupan tetap berlaku di halaman ini. */ } }}><Icon icon={X} /></button>
  </section>;
}

export function Dasbor() {
  const { tasks, members, period, today, now } = useDemo();
  const open = tasks.filter(t => t.status === "belum").sort((a, b) => (a.priority === "tinggi" ? -1 : 0) - (b.priority === "tinggi" ? -1 : 0) || a.dueDate.localeCompare(b.dueDate));
  const complete = members.filter(m => m.availableHours !== null);
  const notes = [
    ...replanRisks(tasks, members, today).map(r => ({ id: `ulang-${r.task.id}-${r.member.id}`, name: `Perlu jadwal ulang: ${r.task.title}`, text: replanMessage(r), href: `/tugas/${r.task.id}` })),
    ...members.filter(m => m.availableHours === null).map(m => ({ id: m.id, name: `Lengkapi ketersediaan ${m.name}`, text: "Minta HR melengkapi jam tersedia agar anggota ini bisa direkomendasikan.", href: `/tim/${m.id}` })),
    ...complete.flatMap(m => { const near = clashingDeadline(m.id, tasks); return near ? [{ id: `${m.id}-clash`, name: `Periksa tenggat ${m.name}`, text: `Dua tugas bertenggat berdekatan sekitar ${shortDate(near)}.`, href: `/tim/${m.id}` }] : []; }),
  ];
  const waiting = tasks.filter(t => t.status === "menunggu").length;
  const teamCapacity = complete.reduce((sum, m) => sum + (m.availableHours ?? 0), 0);
  const teamAllocated = complete.reduce((sum, m) => sum + allocatedHours(m.id, tasks), 0);
  const attention = complete.filter(m => m.availableHours! > 0 && allocatedHours(m.id, tasks) / m.availableHours! >= .85);
  const periodLabel = period?.label ?? (DATA_MODE === "api" ? "aktif" : PERIOD.label);

  return <div className="page-enter">
    <PageHeading title="Beranda" subtitle={`${dayDate(now)} · Tentukan pekerjaan yang perlu dibagikan dan tangani hambatan tim.`} actions={<Link className="button primary" href="/tugas/baru"><Icon icon={Plus} />Buat tugas</Link>} />
    <ManagerIntro />
    <DailyWork />
    <div className="split-main">
      <section className="card" aria-labelledby="assignment-queue-title">
        <h2 id="assignment-queue-title">Tugas yang perlu dibagikan</h2>
        <p className="muted small">Prioritas tinggi dan tenggat terdekat ditampilkan lebih dahulu.</p>
        {open.length ? <Paged items={open} unit="tugas" size={5}>{paged => <div className="side-list spaced">{paged.map(t => <div key={t.id} className="dna-row">
          <div><h3><Link href={`/tugas/${t.id}`}>{t.title}</Link></h3><p>Tenggat {shortDate(t.dueDate)} · {t.dna ? hours(t.dna.effortHours) : "Estimasi belum diperiksa"}</p><PriorityBadge priority={t.priority} /></div>
          <Link className="button secondary" href={`/tugas/${t.id}/${t.dna?.confirmed ? "kandidat" : "kebutuhan"}`}>{t.dna?.confirmed ? "Pilih penerima" : "Periksa kebutuhan"}</Link>
        </div>)}</div>}</Paged> : <div className="empty-state"><h3>Semua tugas sudah dibagikan</h3><p>Buat tugas baru atau pantau pekerjaan yang sedang berjalan.</p><Link className="button secondary" href="/tugas">Lihat tugas</Link></div>}
      </section>
      <div className="stack">
        <section className="card" id="catatan"><SectionTitle title="Yang perlu kamu tangani" />
          {notes.length ? <><div className="side-list">{notes.slice(0, 3).map(n => <div className="dna-row" key={n.id}><div><h3>{n.name}</h3><p>{n.text}</p><Link className="row-link accent" href={n.href}>Periksa dan tindak lanjuti</Link></div></div>)}</div>{notes.length > 3 && <details className="disclosure spaced"><summary>Lihat {notes.length - 3} catatan lainnya</summary><div className="side-list">{notes.slice(3).map(n => <div className="dna-row" key={n.id}><div><h3>{n.name}</h3><p>{n.text}</p><Link className="row-link accent" href={n.href}>Periksa dan tindak lanjuti</Link></div></div>)}</div></details>}</> : <p className="muted">Tidak ada hambatan yang perlu ditangani.</p>}
        </section>
        <section className="card"><SectionTitle title="Beban kerja mendekati penuh" />
          {attention.length ? <div className="side-list">{attention.slice(0, 3).map(m => <div className="dna-row" key={m.id}><div><Link href={`/tim/${m.id}`}><Person member={m} /></Link><CapacityBar allocated={allocatedHours(m.id, tasks)} available={m.availableHours} /></div></div>)}</div> : <p className="muted">Tidak ada anggota dengan beban 85% atau lebih.</p>}
          <Link className="row-link accent spaced" href="/kapasitas">Lihat beban seluruh tim</Link>
        </section>
      </div>
    </div>
    <div className="metrics-grid three spaced">
      <MetricCard icon={ClipboardList} label="Belum dibagikan" value={String(open.length)} unit="tugas" note="Pilih penerima untuk tugas berikutnya" href="/tugas?status=belum" />
      <MetricCard icon={AlertTriangle} label="Perlu keputusanmu" value={String(notes.length)} unit="catatan" note="Tenggat bentrok atau data belum lengkap" href="#catatan" />
      <MetricCard icon={Inbox} label="Menunggu jawaban anggota" value={String(waiting)} unit="tugas" note="Sudah ditetapkan, menunggu tanggapan" href="/tugas?status=menunggu" />
    </div>
    <details className="card disclosure spaced" id="team-capacity"><summary>Ringkasan dan beban seluruh tim</summary>
      <p className="muted spaced">Periode {periodLabel}. Data tersedia untuk {complete.length} dari {members.length} anggota. Jam kerja bukan ukuran produktivitas.</p>
      <div className="team-total"><div><strong>{number(teamAllocated)} dari {number(teamCapacity)} jam teralokasi</strong></div><CapacityBar allocated={teamAllocated} available={teamCapacity} /></div>
      <Paged items={members} unit="anggota">{paged => <div className="table-scroll stack-table"><table><thead><tr><th>Anggota</th><th>Beban kerja</th><th>Data</th></tr></thead><tbody>{paged.map(m => <tr key={m.id}><td><Link href={`/tim/${m.id}`}><Person member={m} /></Link></td><td data-label="Beban kerja"><CapacityBar allocated={allocatedHours(m.id, tasks)} available={m.availableHours} /></td><td data-label="Data"><DataBadge complete={m.availableHours !== null} /></td></tr>)}</tbody></table></div>}</Paged>
    </details>
  </div>;
}
