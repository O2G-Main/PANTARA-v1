"use client";

import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal, X } from "lucide-react";
import { Kanban } from "@/components/tugas/kanban";
import { sortBoard } from "@/lib/demo/departments";
import type { Task, Member } from "@/lib/demo/types";
import { workStage } from "@/lib/demo/workflow";
import { deadlineAt } from "@/lib/engine/capacity";
import { updateQuery } from "@/lib/hr/query";
import type { Account } from "@/lib/session";
import styles from "./department-hub.module.css";

const defaults = {pic: "", priority: "", sort: "", hide: ""};

export function HubBoard({ tasks, members, departmentId, account, now, fill = false }: {
  tasks: Task[]; members: Member[]; departmentId: string; account: Account; now: string; fill?: boolean;
}) {
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const active = {pic: params.get("pic") ?? "", priority: params.get("priority") ?? "", sort: params.get("sort") === "priority" ? "priority" : "", hide: params.get("hide") ?? ""};
  const [draft, setDraft] = useState(active);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef(0);
  const shortcuts = [
    {key: "blocked", label: "Terhambat", matches: (t: Task) => workStage(t) === "blocked"},
    {key: "late", label: "Terlambat", matches: (t: Task) => t.status !== "selesai" && Date.parse(now) > deadlineAt(t)},
    ...(account.role === "manager" ? [{key: "review", label: "Menunggu tinjauan", matches: (t: Task) => workStage(t) === "review"}] : []),
    ...(account.memberId && account.role !== "hr" && account.role !== "manager" ? [{key: "mine", label: "Tugas saya", matches: (t: Task) => t.assignments.some(a => a.memberId === account.memberId)}] : []),
  ];
  const quick = shortcuts.find(item => item.key === params.get("quick"));
  function filter(filters: typeof defaults) {
    return tasks.filter(task => task.title.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!filters.pic || task.assignments.some(a => a.memberId === filters.pic)) && (!filters.priority || task.priority === filters.priority));
  }
  const base = filter(active);
  const cards = sortBoard(quick ? base.filter(quick.matches) : base, active.sort);
  const resultCount = filter(draft).filter(t => !quick || quick.matches(t)).length;
  const count = [active.pic, active.priority, active.hide, active.sort === "priority"].filter(Boolean).length;
  function reset() { updateQuery({...defaults, q: "", quick: "", stage: ""}); dialog.current?.close(); }

  return <>
    <div className={styles.tools}>
      <input className="input" aria-label="Cari tugas" placeholder="Cari judul tugas" value={query} onChange={e => updateQuery({q:e.target.value})}/>
      <button className="button secondary" aria-haspopup="dialog" onClick={e => {
        setDraft(active);
        const panel = dialog.current;
        if (!panel) return;
        const rect = e.currentTarget.getBoundingClientRect();
        panel.style.setProperty("--panel-left", Math.max(8, Math.min(innerWidth - 336, rect.right - 328)) + "px");
        panel.style.setProperty("--panel-top", Math.max(8, Math.min(rect.bottom + 6, innerHeight - 460)) + "px");
        panel.showModal();
      }}><SlidersHorizontal size={16}/> Filter &amp; tampilan{count > 0 && ' · ' + count}</button>
    </div>
    <div className={styles.chips} aria-label="Filter cepat">{shortcuts.map(item =>
      <button key={item.key} aria-pressed={quick === item} onClick={() => updateQuery({quick: quick === item ? "" : item.key})}>{item.label} <strong>{base.filter(item.matches).length}</strong></button>
    )}</div>
    {cards.length ? <Kanban tasks={cards} departmentId={departmentId} compactHub hideEmptyStages={active.hide === "1"} fill={fill}/> :
      <div className="card"><h2>{tasks.length ? "Tidak ada tugas yang cocok" : "Belum ada tugas di departemen ini"}</h2>
      {tasks.length ? <button className="button secondary" onClick={reset}>Hapus filter</button> : account.role === "manager" && <Link className="button primary" href={"/tugas/baru?dept=" + encodeURIComponent(departmentId)}>Buat tugas</Link>}</div>}

    {/* Filter popover Origin UI dan bottom sheet Wensity (21st.dev), memakai token PANTARA. */}
    <dialog ref={dialog} aria-label="Filter & tampilan" className={styles.filters} onClick={e => { const box = e.currentTarget.getBoundingClientRect();
        if (e.target === e.currentTarget && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dialog.current?.close(); }}>
      <div className={styles.handle} onTouchStart={e => {touchStart.current = e.touches[0].clientY;}} onTouchEnd={e => {if (e.changedTouches[0].clientY - touchStart.current > 48) dialog.current?.close();}}/>
      <header><h2>Filter &amp; tampilan</h2><button className="icon-button" aria-label="Tutup filter" onClick={() => dialog.current?.close()}><X size={18}/></button></header>
      <label className="field">Penanggung jawab<select className="select" value={draft.pic} onChange={e => setDraft({...draft, pic:e.target.value})}><option value="">Semua anggota</option>{members.filter(m => tasks.some(t => t.assignments.some(a => a.memberId === m.id))).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
      <label className="field">Prioritas<select className="select" value={draft.priority} onChange={e => setDraft({...draft, priority:e.target.value})}><option value="">Semua prioritas</option><option value="tinggi">Tinggi</option><option value="normal">Normal</option><option value="rendah">Rendah</option></select></label>
      <label className="field">Urutan<select className="select" value={draft.sort} onChange={e => setDraft({...draft, sort:e.target.value})}><option value="">Tenggat terdekat</option><option value="priority">Prioritas tertinggi</option></select></label>
      <label><input type="checkbox" checked={draft.hide === "1"} onChange={e => setDraft({...draft, hide:e.target.checked ? "1" : ""})}/> Sembunyikan kolom kosong</label>
      <footer><button className="button secondary" onClick={reset}>Hapus filter</button><button className="button primary" onClick={() => {updateQuery(draft); dialog.current?.close();}}>Tampilkan {resultCount} tugas</button></footer>
    </dialog>
  </>;
}
