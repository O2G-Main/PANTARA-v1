"use client";

import styles from "./work-graph.module.css";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { GraphCanvas } from "@/components/tim/relation-graph";
import { useDemo } from "@/lib/demo/store";
import { workGraph } from "@/lib/engine/graph-status";
import { connections, type NodeKind } from "@/lib/engine/graph";
import { hours, shortDate } from "@/lib/format";
import type { Project } from "@/lib/demo/types";

const NO_HIDDEN = new Set<NodeKind>();
const KINDS: Record<NodeKind, string> = { proyek: "Pekerjaan", tugas: "Tugas", karyawan: "Profil anggota", kompetensi: "Kompetensi" };

export function WorkGraph({ project }: { project: Project }) {
  const canvas = useRef<HTMLDivElement>(null);
  const { tasks, members, now, settings } = useDemo();
  const [includeCompleted, setIncludeCompleted] = useState(false);
  const [picked, setPicked] = useState(`proyek:${project.id}`);
  const graph = useMemo(() => workGraph(project, members, tasks, now, settings.overloadAt, includeCompleted), [project, members, tasks, now, settings.overloadAt, includeCompleted]);
  const selected = graph.nodes.find(n => n.id === picked) ?? graph.nodes.find(n => n.kind === "proyek")!;
  useLayoutEffect(() => {
    const frame = canvas.current?.querySelector<HTMLDivElement>(".kg-scroll");
    if (!frame) return;
    const center = () => {
      const node = frame.querySelector<SVGGElement>('[aria-pressed="true"]');
      if (!node) return;
      const target = node.getBoundingClientRect(), box = frame.getBoundingClientRect();
      frame.scrollLeft += target.left - box.left + target.width / 2 - frame.clientWidth / 2;
      frame.scrollTop += target.top - box.top + target.height / 2 - frame.clientHeight / 2;
    };
    const observer = new ResizeObserver(center);
    observer.observe(frame);
    center();
    return () => observer.disconnect();
  }, [selected.id, graph]);
  const related = connections(graph, selected.id);
  const member = selected.kind === "karyawan" ? members.find(m => m.id === selected.ref) : undefined;
  const task = selected.kind === "tugas" ? tasks.find(t => t.id === selected.ref) : undefined;
  const own = tasks.filter(t => t.projectId === project.id);
  const fullName = (id: string, fallback: string) => id.startsWith("karyawan:") ? members.find(m => m.id === id.slice(9))?.name ?? fallback : fallback;

  return <section className={`card spaced work-graph ${styles.root}`} aria-label="Peta hubungan pekerjaan">
    <div className="work-graph-heading"><div><h2>Peta hubungan</h2><p className="muted small">Pilih pekerjaan, tugas, atau profil untuk melihat status dan hubungannya.</p></div><label className="check-row"><input type="checkbox" checked={includeCompleted} onChange={e => setIncludeCompleted(e.target.checked)} /><span>Tampilkan tugas selesai</span></label></div>
    <ul className="work-graph-legend" aria-label="Arti warna"><li><span className="work-health-dot warn" />Kuning: belum selesai / hampir penuh</li><li><span className="work-health-dot crit" />Merah: perlu perhatian / kapasitas penuh</li><li><span className="work-health-dot ok" />Hijau: selesai / kapasitas tersedia</li><li><span className="work-health-dot neutral" />Abu-abu: draf / data belum tersedia</li></ul>
    <div className="work-graph-layout">
      <div ref={canvas}><GraphCanvas graph={graph} hidden={NO_HIDDEN} picked={selected.id} onPick={setPicked} workLayout />
        <p className="small muted work-graph-hint">Kotak = pekerjaan · titik kecil = tugas · lingkaran profil = anggota. Geser peta ke samping di layar kecil.</p>
        {!own.length && <p className="small muted spaced">Belum ada tugas. Hubungan dan anggota muncul setelah tugas dibuat dan dibagikan.</p>}
        {own.length > 0 && graph.nodes.length === 1 && <p className="small muted spaced">Semua tugas sudah selesai. Aktifkan “Tampilkan tugas selesai” untuk melihat hubungannya.</p>}
      </div>
      <aside className="work-graph-detail" aria-label="Rincian simpul terpilih">
        <label className="field"><span className="field-label">Pilih dari daftar</span><select className="select" aria-label="Pilih dari daftar" value={selected.id} onChange={e => setPicked(e.target.value)}>{graph.nodes.map(n => <option key={n.id} value={n.id}>{KINDS[n.kind]}: {fullName(n.id, n.label)} · {n.health?.label}</option>)}</select></label>
        <div className="work-graph-selection" aria-live="polite"><span className="small muted">{KINDS[selected.kind]}</span><h3>{member?.name ?? selected.label}</h3>{selected.health && <><Badge tone={selected.health.tone}>{selected.health.label}</Badge><p>{selected.health.detail}</p></>}</div>
        {member && <><p className="small muted">Beban dari seluruh pekerjaan pada periode yang dilihat, termasuk alokasi tugas selesai. Bukan penilaian kinerja.</p><Link className="button secondary" href={`/tim/${member.id}`}>Buka profil anggota</Link></>}
        {task && <><p className="small">Tenggat {shortDate(task.dueDate)} {task.dueTime ?? "17:00"} WIB · sisa {hours(task.remainingHours)}</p><Link className="button secondary" href={`/tugas/${task.id}`}>Buka detail tugas</Link>{!task.assignments.length && <Link className="text-link" href={`/tugas/${task.id}/${task.dna?.confirmed ? "kandidat" : "kebutuhan"}`}>Periksa dan bagikan tugas</Link>}</>}
        <div className="work-graph-connections"><h4>{selected.kind === "karyawan" ? "Tugas di pekerjaan ini" : "Terhubung dengan"}</h4>{related.length ? <ul>{related.map(({ node, kind }) => <li key={node.id + kind}><button type="button" onClick={() => setPicked(node.id)}><span className={`work-health-dot ${node.health?.tone ?? "neutral"}`} /><span><strong>{fullName(node.id, node.label)}</strong><small>{KINDS[node.kind]} · {node.health?.label}</small></span></button></li>)}</ul> : <p className="small muted">Belum ada hubungan yang ditampilkan.</p>}</div>
      </aside>
    </div>
  </section>;
}
