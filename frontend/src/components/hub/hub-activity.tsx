"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, ChevronRight, FileText } from "lucide-react";
import { groupHubActivity } from "@/lib/hub-presentation";
import { Choice } from "@/components/hr/filter-combobox";
import type { hubActivity } from "@/lib/demo/hub";
import { date, time } from "@/lib/format";
import styles from "./hub-feed.module.css";

type Events = ReturnType<typeof hubActivity>;
export function HubActivity({ events, kind, onKindChange }: { events: Events; kind: string; onKindChange: (kind: string) => void }) {
  const [limit, setLimit] = useState(10);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const detail = useRef<HTMLElement>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  useEffect(() => {
    if (pickedKey && window.matchMedia("(max-width: 800px)").matches) {
      detailHeading.current?.focus({ preventScroll: true });
      detail.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  }, [pickedKey]);
  const tasks = groupHubActivity(events);
  const selected = tasks.find(task => task.key === pickedKey) ?? tasks[0];
  const groups = new Map<string, typeof tasks>();
  for (const task of tasks.slice(0, limit)) groups.set(task.day, [...(groups.get(task.day) ?? []), task]);
  return <section className={`card ${styles.feed}`} aria-labelledby="hub-activity-title">
    <header className={styles.heading}>
      <div><h2 id="hub-activity-title">Aktivitas tugas</h2><p>Pilih tugas untuk melihat riwayat perubahannya.</p></div>
      <div className={styles.filter}><Choice label="Jenis aktivitas" choices={{ "": "Semua aktivitas", baru: "Tugas baru", penugasan: "Penugasan", progres: "Progres", komentar: "Komentar" }} value={kind} onChange={onKindChange} /></div>
    </header>
    {tasks.length ? <div className={styles.activitySplit}>
      <div className={styles.activityList} aria-label="Daftar aktivitas per tugas">{[...groups].map(([day, entries]) => <section key={day} className={styles.day}>
        <h3>{date(day)}</h3><div className={styles.taskRows}>{entries.map(task => <button type="button" key={task.key} className={styles.taskTrigger} aria-pressed={selected.key === task.key} aria-controls={`${id}-history`} onClick={() => setPickedKey(task.key)}>
          <FileText size={17} aria-hidden="true" />
          <span className={styles.taskSummary}><strong>{task.title}</strong><span><time dateTime={task.events[0].at}>{time(task.events[0].at)} WIB</time><span>{task.events.length} aktivitas</span></span></span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>)}</div>
      </section>)}</div>
      <section ref={detail} id={`${id}-history`} className={styles.history} aria-label="Riwayat tugas terpilih">
        <header className={styles.historyHeading}><h3 ref={detailHeading} tabIndex={-1}>{selected.title}</h3><p>{date(selected.day)} · {selected.events.length} aktivitas</p></header>
        <ol className={styles.historyChanges}>{selected.events.map(event => <li key={event.id}><time dateTime={event.at}>{time(event.at)} WIB</time><p>{event.label}</p></li>)}</ol>
        <footer className={styles.historyAction}><Link href={selected.href} className="button primary">Buka tugas<ArrowUpRight size={15} aria-hidden="true" /></Link></footer>
      </section>
    </div> : <div className={styles.empty}><Activity size={24} aria-hidden="true" /><h3>{kind ? "Belum ada aktivitas untuk jenis ini" : "Belum ada aktivitas tugas"}</h3><p>Aktivitas akan muncul saat tugas dibuat, dibagikan, atau diperbarui sesuai akses Anda.</p>{kind && <button type="button" className="button secondary" onClick={() => onKindChange("")}>Lihat semua aktivitas</button>}</div>}
    {events.length > 0 && <footer className={styles.pagination}><span>Menampilkan {Math.min(limit, tasks.length)} dari {tasks.length} ringkasan tugas</span>{tasks.length > limit && <button type="button" className="button secondary" onClick={() => setLimit(value => value + 10)}>Tampilkan {Math.min(10, tasks.length - limit)} tugas lagi</button>}</footer>}
  </section>;
}
