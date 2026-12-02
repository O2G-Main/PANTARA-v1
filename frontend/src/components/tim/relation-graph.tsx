"use client";

import Link from "next/link";
import graphStyles from "./relation-graph.module.css";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, FolderKanban, Pin } from "lucide-react";
import { PageHeading } from "@/components/app/parts";
import { Badge, Icon } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";
import { graphStatus } from "@/lib/engine/graph-status";
import { LEVEL_LABEL } from "@/lib/engine/score";
import { buildGraph, connections, layoutStep, settle, type EdgeKind, type Graph, type GraphNode, type NodeKind } from "@/lib/engine/graph";

const SIZE = { w: 900, h: 560 };
const KINDS: { kind: NodeKind; label: string }[] = [
  { kind: "karyawan", label: "Karyawan" }, { kind: "kompetensi", label: "Kompetensi" }, { kind: "tugas", label: "Tugas" }, { kind: "proyek", label: "Proyek" },
];
export const EDGE_LABEL: Record<EdgeKind, string> = { menguasai: "menguasai", membutuhkan: "membutuhkan", dikerjakan: "dikerjakan oleh", milik: "bagian dari", tercatat: "penugasan tercatat", menggunakan: "kompetensi pekerjaan" };

const hrefOf = (n: GraphNode) => n.kind === "karyawan" ? `/tim/${n.ref}` : n.kind === "tugas" ? `/tugas/${n.ref}` : n.kind === "proyek" ? `/proyek/${n.ref}` : "/tim/kompetensi";

/** Bentuk node berbeda per jenis (bukan hanya warna): karyawan lingkaran, kompetensi belah ketupat, tugas lingkaran kecil, proyek kotak. */
function Shape({ node }: { node: GraphNode }) {
  const r = node.r;
  if (node.kind === "kompetensi") return <rect className="kg-shape" x={-r} y={-r} width={r * 2} height={r * 2} rx={2} transform="rotate(45)" />;
  if (node.kind === "proyek") return <rect className="kg-shape" x={-r} y={-r} width={r * 2} height={r * 2} rx={8} />;
  if (!node.photo) return <circle className="kg-shape" r={r} />;
  const clip = `kg-clip-${node.ref}`;
  return <g className="kg-shape">
    <clipPath id={clip}><circle r={r} /></clipPath>
    <circle r={r} />
    <image href={node.photo} x={-r} y={-r} width={r * 2} height={r * 2} clipPath={`url(#${clip})`} preserveAspectRatio="xMidYMid slice" />
  </g>;
}

function useRelationGraph(): Graph {
  const { members, competencies, tasks, projects, now, settings } = useDemo();
  return useMemo(() => graphStatus(buildGraph(members, competencies, tasks, projects), members, tasks, now, settings.overloadAt), [members, competencies, tasks, projects, now, settings.overloadAt]);
}

/** Pemanasan: penataan dihitung sebelum frame pertama sampai `alpha` ini; sisanya jadi animasi singkat. */
const WARM_ALPHA = 0.18;
const px = (v: number) => v.toFixed(2);

/**
 * Kanvas graf: simulasi fisika hidup (node meredam menuju mapan, bisa diseret) + SVG.
 * Performa: sebagian besar penataan dihitung sekali sebelum frame pertama (±10 ms), dan tiap frame animasi menggeser
 * elemen SVG langsung lewat atribut (tanpa render ulang React); state React disinkronkan sekali saat gerak selesai.
 * `onPick` dipanggil saat node diklik/Enter (bukan setelah diseret). Reduced-motion: layout statis hasil `settle`.
 */
export function GraphCanvas({ graph, hidden, picked, onPick, workLayout = false }: { workLayout?: boolean; graph: Graph; hidden: Set<NodeKind>; picked: string | null; onPick: (id: string) => void }) {
  const sim = useRef<GraphNode[]>([]);
  const [view, setView] = useState<GraphNode[]>(() => graph.nodes);
  const [hover, setHover] = useState<string | null>(null);
  const arranged = useMemo(() => graph.nodes.map(n => {
    const kinds: NodeKind[] = ["proyek", "tugas", "karyawan"];
    const group = graph.nodes.filter(item => item.kind === n.kind);
    return { ...n, x: (kinds.indexOf(n.kind) - 1) * 280, y: (group.findIndex(item => item.id === n.id) - (group.length - 1) / 2) * 100 };
  }), [graph]);
  const visibleNodes = workLayout ? arranged : view;
  const drag = useRef<{ id: string; moved: boolean } | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const alpha = useRef(1);
  const raf = useRef(0);
  const tick = useRef<() => void>(() => {});
  const nodeEls = useRef(new Map<string, SVGGElement>());
  const edgeEls = useRef(new Map<number, SVGLineElement>());

  useLayoutEffect(() => {
    if (workLayout) return;
    sim.current = graph.nodes.map(n => ({ ...n }));
    // Gerak ditulis langsung ke atribut elemen; props React yang usang tidak menimpanya (nilainya tidak berubah antar render).
    const paint = () => {
      const byId = new Map(sim.current.map(n => [n.id, n]));
      for (const n of sim.current) nodeEls.current.get(n.id)?.setAttribute("transform", `translate(${px(n.x)} ${px(n.y)})`);
      graph.edges.forEach((e, i) => {
        const el = edgeEls.current.get(i), a = byId.get(e.source), b = byId.get(e.target);
        if (!el || !a || !b) return;
        el.setAttribute("x1", px(a.x)); el.setAttribute("y1", px(a.y)); el.setAttribute("x2", px(b.x)); el.setAttribute("y2", px(b.y));
      });
    };
    const finish = () => { raf.current = 0; setView(sim.current.map(n => ({ ...n }))); };
    tick.current = () => {
      alpha.current = Math.max(0.02, alpha.current * 0.985);
      const energy = layoutStep(sim.current, graph.edges, SIZE, alpha.current);
      paint();
      if (energy > 0.05 || drag.current || alpha.current > 0.05) raf.current = requestAnimationFrame(() => tick.current());
      else finish();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      settle(sim.current, graph.edges, SIZE);
      paint();
      raf.current = requestAnimationFrame(finish);
    } else {
      let a = 1;
      while (a > WARM_ALPHA) { a *= 0.985; layoutStep(sim.current, graph.edges, SIZE, a); }
      alpha.current = a;
      paint();
      raf.current = requestAnimationFrame(() => tick.current());
    }
    return () => cancelAnimationFrame(raf.current);
  }, [graph, workLayout]);

  const wake = () => {
    alpha.current = Math.max(alpha.current, 0.5);
    if (!raf.current) raf.current = requestAnimationFrame(() => tick.current());
  };
  const point = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width - 0.5) * SIZE.w, y: ((e.clientY - box.top) / box.height - 0.5) * SIZE.h };
  };
  const start = (e: React.PointerEvent, id: string) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    drag.current = { id, moved: false };
    const n = sim.current.find(x => x.id === id);
    if (n) n.pinned = true;
    wake();
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const n = sim.current.find(x => x.id === d.id);
    if (!n) return;
    const p = point(e);
    n.x = Math.max(-SIZE.w / 2 + n.r, Math.min(SIZE.w / 2 - n.r, p.x));
    n.y = Math.max(-SIZE.h / 2 + n.r, Math.min(SIZE.h / 2 - n.r, p.y));
    d.moved = true;
    wake();
  };
  const end = (id: string) => {
    const d = drag.current;
    drag.current = null;
    const n = sim.current.find(x => x.id === id);
    if (n) n.pinned = false;
    if (d && !d.moved) onPick(id);
    wake();
  };

  const focus = hover ?? picked;
  const near = new Set(focus ? [focus, ...connections(graph, focus).map(c => c.node.id)] : []);
  if (workLayout && focus) { for (const id of [...near]) for (const c of connections(graph, id)) near.add(c.node.id); }
  const shown = (n: GraphNode) => !hidden.has(n.kind);
  const live = new Map(visibleNodes.map(n => [n.id, n]));

  const height = workLayout ? Math.max(280, Math.max(...["tugas", "karyawan"].map(kind => visibleNodes.filter(n => n.kind === kind).length)) * 100 + 100) : SIZE.h;
  return <div className={`kg-scroll ${graphStyles.canvas}`}><svg ref={svg} className="kg" style={workLayout ? { aspectRatio: `${SIZE.w} / ${height}` } : undefined} viewBox={`${-SIZE.w / 2} ${-height / 2} ${SIZE.w} ${height}`} role="group" aria-label="Graf relasi. Daftar hubungan setara tersedia lewat pilihan node." onPointerMove={workLayout ? undefined : move}>
    <g className="kg-edges">{graph.edges.map((e, i) => {
      const a = live.get(e.source), b = live.get(e.target);
      if (!a || !b || !shown(a) || !shown(b)) return null;
      const on = focus && (e.source === focus || e.target === focus);
      return <line key={i} ref={el => { if (el) edgeEls.current.set(i, el); else edgeEls.current.delete(i); }} className={`kg-edge kg-e-${e.kind} ${on ? "on" : focus && !workLayout ? "dim" : ""}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={e.level ? 0.8 + e.level * 0.5 : 1} />;
    })}</g>
    <g>{visibleNodes.filter(shown).map(n => {
      const dim = focus && !near.has(n.id);
      const labelled = workLayout || n.kind === "karyawan" || n.kind === "proyek" || (!!focus && near.has(n.id)) || picked === n.id;
      const rows: string[] = [];
      for (const word of n.label.split(" ")) {
        if (!rows.length || rows[rows.length - 1].length + word.length > 23) rows.push(word);
        else rows[rows.length - 1] += " " + word;
      }
      const labels = workLayout ? rows.slice(0, 2).map((row, index) => index === 1 && rows.length > 2 ? row + "…" : row) : [n.label.length > 26 ? `${n.label.slice(0, 25)}…` : n.label];
      return <g key={n.id} ref={el => { if (el) nodeEls.current.set(n.id, el); else nodeEls.current.delete(n.id); }} className={`kg-node kg-${n.kind} ${n.health ? `kg-health-${n.health.tone}` : ""} ${dim ? "dim" : ""} ${picked === n.id ? "picked" : ""}`} transform={`translate(${n.x} ${n.y})`}
        tabIndex={0} role="button" aria-pressed={picked === n.id} aria-label={`${n.label}, ${n.kind}${n.health ? `, ${n.health.label}: ${n.health.detail}` : ""}`}
        onPointerDown={workLayout ? undefined : e => start(e, n.id)} onPointerUp={() => workLayout ? onPick(n.id) : end(n.id)} onPointerCancel={workLayout ? undefined : () => end(n.id)}
        onPointerEnter={() => setHover(n.id)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(n.id)} onBlur={() => setHover(null)}
        onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(n.id); } }}>
        <circle className="kg-hit" r={Math.max(n.r + 6, workLayout ? 30 : 16)} />
        <title>{n.label}{n.health ? ` · ${n.health.label}. ${n.health.detail}` : ""}</title>
        <Shape node={n} />
        {workLayout && n.kind === "proyek" && <FolderKanban className={graphStyles.projectIcon} x={-12} y={-12} width={24} height={24} aria-hidden="true" />}
        {workLayout && n.kind === "karyawan" && !n.photo && <text className={graphStyles.initials} textAnchor="middle" dominantBaseline="central" aria-hidden="true">{n.label.split(" ").slice(0, 2).map(word => word[0]).join("").toUpperCase()}</text>}
        {n.health && (n.kind === "proyek" ? <rect className="kg-status-ring" x={-n.r - 4} y={-n.r - 4} width={(n.r + 4) * 2} height={(n.r + 4) * 2} rx={10} /> : <circle className="kg-status-ring" r={n.r + 4} />)}
        {labelled && <text className="kg-label" y={n.r + (workLayout ? 22 : 13)} textAnchor="middle">{labels.map((label, index) => <tspan key={index} x={0} dy={index ? 20 : 0}>{label}</tspan>)}</text>}
      </g>;
    })}</g>
  </svg></div>;
}

/** P41: graf relasi gaya Obsidian: node karyawan, kompetensi, tugas, proyek yang saling terhubung. */
export function RelationGraph() {
  const graph = useRelationGraph();
  const [hidden, setHidden] = useState<Set<NodeKind>>(new Set());
  const [picked, setPicked] = useState<string | null>(null);
  const sel = picked ? graph.nodes.find(n => n.id === picked) : undefined;
  const list = picked ? connections(graph, picked) : [];

  return <div className="page-enter">
    <PageHeading title="Graf relasi" subtitle="Karyawan, kompetensi, tugas, dan proyek yang saling terhubung. Seret node untuk menggeser, klik untuk melihat hubungannya. Menunjukkan struktur keahlian dan penugasan, bukan kinerja." />
    <section className="card">
      <div className="kg-toolbar">
        <div className="toggle" role="group" aria-label="Tampilkan jenis node">
          {KINDS.map(k => <button key={k.kind} type="button" aria-pressed={!hidden.has(k.kind)} className={hidden.has(k.kind) ? "" : "selected"} onClick={() => setHidden(h => { const next = new Set(h); if (next.has(k.kind)) next.delete(k.kind); else next.add(k.kind); return next; })}>
            <span className={`kg-key kg-${k.kind}`} aria-hidden="true" />{k.label} ({graph.nodes.filter(n => n.kind === k.kind).length})
          </button>)}
        </div>
        <span className="small muted">{graph.nodes.length} node · {graph.edges.length} hubungan</span>
      </div>
      <p className="small muted spaced">Cincin merah: tugas perlu perhatian atau kapasitas penuh. Kuning: belum selesai atau hampir penuh. Hijau: selesai atau kapasitas tersedia. Pilih simpul untuk melihat alasannya.</p>
      <div className="kg-layout">
        <GraphCanvas graph={graph} hidden={hidden} picked={picked} onPick={id => setPicked(p => (p === id ? null : id))} />
        <aside className="kg-detail" aria-live="polite">
          {sel ? <>
            <div className="kg-detail-top"><Badge>{KINDS.find(k => k.kind === sel.kind)?.label}</Badge><Link className="text-link" href={hrefOf(sel)}>Buka<Icon icon={ArrowUpRight} size={14} /></Link></div>
            <h2>{sel.label}</h2>
            {sel.health && <><Badge tone={sel.health.tone}>{sel.health.label}</Badge><p className="small muted">{sel.health.detail}</p></>}
            <p className="small muted">{list.length} hubungan</p>
            <ul className="kg-list">{list.map(c => <li key={`${c.node.id}-${c.kind}`}>
              <button type="button" onClick={() => setPicked(c.node.id)}>
                <span className={`kg-key kg-${c.node.kind}`} aria-hidden="true" /><span><strong>{c.node.label}</strong><small>{EDGE_LABEL[c.kind]}{c.level ? ` · ${LEVEL_LABEL[c.level]}` : ""}</small></span>
              </button>
            </li>)}</ul>
          </> : <>
            <p className="small with-icon"><Icon icon={Pin} size={14} />Pilih node untuk melihat hubungannya.</p>
            <ul className="kg-legend">{KINDS.map(k => <li key={k.kind}><span className={`kg-key kg-${k.kind}`} aria-hidden="true" />{k.label}</li>)}</ul>
            <p className="small muted">Garis tebal = level kompetensi lebih tinggi. Node yang hanya terhubung ke satu karyawan adalah titik rawan konsentrasi pengetahuan.</p>
          </>}
        </aside>
      </div>
    </section>
  </div>;
}
