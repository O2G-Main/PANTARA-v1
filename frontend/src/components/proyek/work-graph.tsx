"use client";

import styles from "./work-graph.module.css";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui";
import { WorkNetwork } from "./work-network";
import { useDemo } from "@/lib/demo/store";
import { workGraph } from "@/lib/engine/graph-status";
import { connections, type NodeKind } from "@/lib/engine/graph";
import { hours, shortDate } from "@/lib/format";
import type { Project } from "@/lib/demo/types";

const KINDS: Record<NodeKind, string> = { proyek: "Pekerjaan", tugas: "Tugas", karyawan: "Profil anggota", kompetensi: "Kompetensi" };

export function WorkGraph({ project }: { project: Project }) {
  const { tasks, members, competencies, now, settings } = useDemo();
  const [includeCompleted, setIncludeCompleted] = useState(false);
  const [picked, setPicked] = useState(`proyek:${project.id}`);
  const graph = useMemo(() => workGraph(project, members, tasks, now, settings.overloadAt, includeCompleted, competencies), [project, members, tasks, now, settings.overloadAt, includeCompleted, competencies]);
  const selected = graph.nodes.find(n => n.id === picked) ?? graph.nodes.find(n => n.kind === "proyek")!;
  const related = connections(graph, selected.id);
  const member = selected.kind === "karyawan" ? members.find(m => m.id === selected.ref) : undefined;
  const task = selected.kind === "tugas" ? tasks.find(t => t.id === selected.ref) : undefined;
  const own = tasks.filter(t => t.projectId === project.id);
  const fullName = (id: string, fallback: string) => id.startsWith("karyawan:") ? members.find(m => m.id === id.slice(9))?.name ?? fallback : fallback;

  return <section className={`card spaced work-graph ${styles.root}`} aria-label="Peta hubungan pekerjaan">
    <div className="work-graph-heading"><div><h2>Peta hubungan</h2><p className="muted small">Pilih pekerjaan, tugas, atau profil untuk melihat status dan hubungannya.</p></div><label className="check-row"><input type="checkbox" checked={includeCompleted} onChange={e => setIncludeCompleted(e.target.checked)} /><span>Tampilkan tugas selesai</span></label></div>
    <ul className="work-graph-legend" aria-label="Arti warna"><li><span className="work-health-dot warn" />Kuning: belum selesai / hampir penuh</li><li><span className="work-health-dot crit" />Merah: perlu perhatian / kapasitas penuh</li><li><span className="work-health-dot ok" />Hijau: selesai / kapasitas tersedia</li><li><span className="work-health-dot neutral" />Abu-abu: draf / data belum tersedia</li></ul>
    <div className="work-graph-layout">
      <div><WorkNetwork graph={graph} picked={selected.id} onPick={setPicked} />
        <p className="small muted work-graph-hint">Kotak = pekerjaan · titik = tugas · foto / lingkaran besar = anggota · wajik = kompetensi. Klik simpul untuk melihat rincian. Seret simpul atau latar untuk menjelajah.</p>
        {!own.length && <p className="small muted spaced">Belum ada tugas. Hubungan dan anggota muncul setelah tugas dibuat dan dibagikan.</p>}
        {own.length > 0 && graph.nodes.length === 1 && <p className="small muted spaced">Semua tugas sudah selesai. Aktifkan “Tampilkan tugas selesai” untuk melihat hubungannya.</p>}
      </div>
      <aside className="work-graph-detail" aria-label="Rincian simpul terpilih">
        <label className="field"><span className="field-label">Pilih dari daftar</span><select className="select" aria-label="Pilih dari daftar" value={selected.id} onChange={e => setPicked(e.target.value)}>{graph.nodes.map(n => <option key={n.id} value={n.id}>{KINDS[n.kind]}: {fullName(n.id, n.label)}{n.health ? ` · ${n.health.label}` : ""}</option>)}</select></label>
        <div className="work-graph-selection" aria-live="polite"><span className="small muted">{KINDS[selected.kind]}</span><h3>{member?.name ?? selected.label}</h3>{selected.health && <><Badge tone={selected.health.tone}>{selected.health.label}</Badge><p>{selected.health.detail}</p></>}</div>
        {member && <><p className="small muted">Beban dari seluruh pekerjaan pada periode yang dilihat, termasuk alokasi tugas selesai. Bukan penilaian kinerja.</p><Link className="button secondary" href={`/tim/${member.id}`}>Buka profil anggota</Link></>}
        {task && <><p className="small">Tenggat {shortDate(task.dueDate)} {task.dueTime ?? "17:00"} WIB · sisa {hours(task.remainingHours)}</p><Link className="button secondary" href={`/tugas/${task.id}`}>Buka detail tugas</Link>{!task.assignments.length && <Link className="text-link" href={`/tugas/${task.id}/${task.dna?.confirmed ? "kandidat" : "kebutuhan"}`}>Periksa dan bagikan tugas</Link>}</>}
        <div className="work-graph-connections"><h4>Terhubung dengan</h4>{related.length ? <ul>{related.map(({ node, kind }) => <li key={node.id + kind}><button type="button" onClick={() => setPicked(node.id)}><span className={`work-health-dot ${node.kind === "kompetensi" ? "competency" : node.health?.tone ?? "neutral"}`} /><span><strong>{fullName(node.id, node.label)}</strong><small>{KINDS[node.kind]}{node.health ? ` · ${node.health.label}` : ""}</small></span></button></li>)}</ul> : <p className="small muted">Belum ada hubungan yang ditampilkan.</p>}</div>
      </aside>
    </div>
  </section>;
}
