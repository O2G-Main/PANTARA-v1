"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Badge, Icon, Modal } from "@/components/ui";
import { Paged } from "@/components/ui/pager";
import { Person, StatusBadge } from "@/components/app/parts";
import { EDGE_LABEL, GraphCanvas } from "@/components/tim/relation-graph";
import { useDemo } from "@/lib/demo/store";
import type { Member, Task } from "@/lib/demo/types";
import { graphStatus } from "@/lib/engine/graph-status";
import { candidateGraph, candidateHistory } from "@/lib/engine/candidate-context";
import { connections, type EdgeKind, type NodeKind } from "@/lib/engine/graph";
import { allocatedHours, LEVEL_LABEL } from "@/lib/engine/score";
import { capacityBreakdown } from "@/lib/engine/work-capacity";
import { hours, shortDate } from "@/lib/format";
import styles from "./candidate-context.module.css";

const KINDS: Record<NodeKind, string> = { karyawan: "Profil", kompetensi: "Kompetensi", tugas: "Tugas", proyek: "Pekerjaan" };
const NO_HIDDEN = new Set<NodeKind>();

function relationLabel(kind: EdgeKind, selected: NodeKind) {
  if (selected === "karyawan" && (kind === "dikerjakan" || kind === "tercatat")) return "Penugasan tercatat";
  if (selected === "proyek" && kind === "milik") return "Tugas dalam proyek";
  if (selected === "kompetensi" && kind === "menguasai") return "Dikuasai oleh";
  if (selected === "kompetensi" && (kind === "membutuhkan" || kind === "menggunakan")) return "Tercatat pada tugas";
  return EDGE_LABEL[kind];
}

function ContextSlice({ member, visible }: { member: Member; visible: Task[] }) {
  const selectLabel = useId();
  const graphArea = useRef<HTMLDivElement>(null);
  const { projects, competencies, members, tasks, now, settings } = useDemo();
  const graph = useMemo(() => graphStatus(candidateGraph(member, visible, competencies, projects), members, tasks, now, settings.overloadAt), [member, visible, competencies, projects, members, tasks, now, settings.overloadAt]);
  const [picked, setPicked] = useState(`karyawan:${member.id}`);
  const [mobileView, setMobileView] = useState<"detail" | "graph">("detail");
  const selected = graph.nodes.find(node => node.id === picked) ?? graph.nodes.find(node => node.kind === "karyawan")!;
  const related = connections(graph, selected.id);
  const task = selected.kind === "tugas" ? visible.find(task => task.id === selected.ref) : undefined;
  const skill = selected.kind === "kompetensi" ? member.competencies.find(skill => skill.id === selected.ref) : undefined;
  const project = selected.kind === "proyek" ? projects.find(project => project.id === selected.ref) : undefined;
  const href = task ? `/tugas/${task.id}` : project ? `/proyek/${project.id}` : selected.kind === "karyawan" ? `/tim/${member.id}` : null;
  useLayoutEffect(() => {
    const frame = graphArea.current?.querySelector<HTMLDivElement>(".kg-scroll");
    if (!frame) return;
    const center = () => { frame.scrollLeft = Math.max(0, (frame.scrollWidth - frame.clientWidth) / 2); };
    const observer = new ResizeObserver(center);
    observer.observe(frame);
    center();
    return () => observer.disconnect();
  }, [graph]);
  return <>
    <div className={`toggle ${styles.mobileView}`} role="group" aria-label="Tampilan konteks"><button type="button" aria-pressed={mobileView === "detail"} className={mobileView === "detail" ? "selected" : ""} onClick={() => setMobileView("detail")}>Rincian profil</button><button type="button" aria-pressed={mobileView === "graph"} className={mobileView === "graph" ? "selected" : ""} onClick={() => setMobileView("graph")}>Graf hubungan</button></div>
    <div className={styles.legend} data-mobile-active={mobileView === "graph"}>{Object.entries(KINDS).map(([kind, label]) => <span key={kind}><span className={`kg-key kg-${kind}`} aria-hidden="true" />{label}</span>)}</div>
    <div className={styles.layout}>
      <div className={styles.graph} data-mobile-active={mobileView === "graph"} ref={graphArea}><GraphCanvas graph={graph} hidden={NO_HIDDEN} picked={selected.id} onPick={id => { setPicked(id); setMobileView("detail"); }} /><p className={`muted small ${styles.panHint}`}>Geser graf ke samping bila diperlukan. Pilih simpul untuk membuka rinciannya.</p></div>
      <aside className={styles.evidence} data-mobile-active={mobileView === "detail"} aria-label="Bukti simpul terpilih">
        <label className="field"><span id={selectLabel} className="field-label">Pilih simpul</span><select className="select" aria-labelledby={selectLabel} value={selected.id} onChange={event => setPicked(event.target.value)}>{graph.nodes.map(node => <option key={node.id} value={node.id}>{KINDS[node.kind]}: {node.kind === "karyawan" ? member.name : node.label}</option>)}</select></label>
        <div className="spaced"><p className="muted small">{KINDS[selected.kind]}</p><h3>{selected.kind === "karyawan" ? member.name : selected.label}</h3></div>
        {selected.health && <div className="spaced"><Badge tone={selected.health.tone}>{selected.health.label}</Badge><p className="small muted spaced">{selected.health.detail}</p></div>}
        {selected.kind === "karyawan" && <p className="muted small">{member.role} · {member.division ?? member.team ?? "Anggota ruang kerja"}</p>}
        {skill && <p className="small spaced">Level {LEVEL_LABEL[skill.level]} · sumber {skill.source === "verifikasi" ? "verifikasi" : skill.source === "riwayat" ? "riwayat pekerjaan" : "klaim profil"}</p>}
        {selected.kind === "kompetensi" && !skill && <p className="muted small spaced">Tercatat pada kebutuhan/riwayat tugas; belum tercatat sebagai kompetensi profil ini.</p>}
        {project && <p className="small spaced">{project.client} · {project.dueDate ? `tenggat ${shortDate(project.dueDate)}` : "Operasional berkelanjutan"}</p>}
        {task && <div className={styles.taskEvidence}>
          <StatusBadge status={task.status} /><p>Tenggat {shortDate(task.dueDate)}{task.completedAt ? ` · selesai ${shortDate(task.completedAt)}` : ""}</p>
          <p>{task.assignments.some(assignment => assignment.memberId === member.id) ? task.proposal ? "Tawaran masih menunggu penerimaan." : "Nama anggota tercatat sebagai penerima tugas." : "Keterlibatan terdahulu tercatat pada riwayat keputusan."}</p>
          {task.actualHours !== undefined && <p>Jam aktual tercatat: {hours(task.actualHours)}{task.dna ? ` · estimasi ${hours(task.dna.effortHours)}` : ""}</p>}
          <div><strong>Catatan hasil</strong><p>{task.resultNote || "Belum ada catatan hasil untuk tugas ini."}</p></div>
        </div>}
        <h4 className="spaced">Hubungan yang tercatat</h4>
        <ul className={styles.connections}>{related.map(connection => <li key={`${connection.node.id}-${connection.kind}`}><button type="button" onClick={() => setPicked(connection.node.id)}><span className="muted small">{relationLabel(connection.kind, selected.kind)}{connection.level !== undefined ? ` · ${LEVEL_LABEL[connection.level]}` : ""}</span><strong>{connection.node.kind === "karyawan" ? member.name : connection.node.label}</strong></button></li>)}</ul>
        {href && <Link className="text-link spaced" href={href} target="_blank" rel="noopener noreferrer">Buka detail di tab baru<Icon icon={ExternalLink} size={14} /></Link>}
      </aside>
    </div>
  </>;
}

export function CandidateContext({ member, current, onClose }: { member: Member; current: Task; onClose: () => void }) {
  const { tasks, decisions, settings } = useDemo();
  const [all, setAll] = useState(false);
  const history = candidateHistory(member, current, tasks, decisions, !all);
  const total = candidateHistory(member, current, tasks, decisions, false).length;
  const capacity = capacityBreakdown(member, allocatedHours(member.id, tasks), settings.reserveRatio);
  return <Modal className={styles.panel} title={`Konteks profil: ${member.name}`} onClose={onClose}>
    <Person member={member} />
    <p className="muted small spaced">Untuk tugas: {current.title}. Pilih simpul untuk memeriksa hubungan dan bukti pekerjaan.</p>
    <div className={styles.capacity} aria-label="Ketersediaan kandidat">
      {member.availableHours === null ? <p>Jam tersedia belum diisi.</p> : <><span><strong>{hours(capacity.allocated)}</strong> teralokasi dari {hours(capacity.available)}</span><span><strong>{hours(capacity.reserve)}</strong> cadangan</span><span><strong>{hours(capacity.ordinary)}</strong> tersisa untuk tugas biasa</span></>}
      <span>Cuti tercatat: {member.leaveDates.length ? member.leaveDates.map(shortDate).join(", ") : "tidak ada"}</span>
    </div>
    <div className={styles.toolbar}><p className="small muted">{all ? "Seluruh riwayat yang tersedia" : "Beban aktif dan riwayat dengan kompetensi relevan"} · {history.length} tugas</p><button type="button" className="button secondary" aria-pressed={all} onClick={() => setAll(value => !value)}>{all ? "Kembali ke konteks relevan" : `Lihat riwayat lainnya (${total})`}</button></div>
    {!history.length && <p className="muted spaced">Belum ada riwayat tugas pada pilihan ini. Kompetensi profil tetap dapat diperiksa.</p>}
    <Paged key={all ? "all" : "related"} items={history} size={6} unit="tugas konteks">{(visible, page) => <ContextSlice key={`${all}-${page}`} member={member} visible={visible} />}</Paged>
  </Modal>;
}
