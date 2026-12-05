"use client";
import { canExecuteTask } from "@/lib/task-permissions";
import { updateQuery } from "@/lib/hr/query";
import Link from "next/link";
import Image from "next/image";
import { CalendarDays, CheckSquare2, CircleAlert, CircleDashed, Flag, GripVertical, MessageSquare, Plus } from "lucide-react";
import styles from "./kanban.module.css";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Modal } from "@/components/ui";
import { TaskDiscussion, canWriteDiscussion } from "./task-discussion";
import { HubTaskSummary } from "@/components/hub/hub-task-summary";
import { PriorityBadge } from "@/components/app/parts";
import { useDemo } from "@/lib/demo/store";
import type { Task } from "@/lib/demo/types";
import { canReadMemberTask, validActualHours, workStage, WORK_STAGES, type WorkStage } from "@/lib/demo/workflow";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useSession } from "@/lib/session";
import { shortDate } from "@/lib/format";
import { deadlineAt } from "@/lib/engine/capacity";

export function Kanban({ tasks, departmentId, compactHub = false, hideEmptyStages, fill = false }: { tasks: Task[]; departmentId?: string; compactHub?: boolean; hideEmptyStages?: boolean; fill?: boolean }) {
  const account = useSession();
  const { memberById, now, dispatch, departments = [] } = useDemo();
  const path = usePathname();
  const params = useSearchParams();
  const [showDiscussion, setDiscussion] = useState(false);
  const [opened, open] = useState("");
  const [target, setTarget] = useState<WorkStage | "">("");
  const [input, setInput] = useState("");
  const [dragged, drag] = useState("");
  const [feedback, report] = useState("");
  const board = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [hideEmpty, setHideEmpty] = useState(false);
  const [dropStage, setDropStage] = useState<WorkStage | null>(null);
  const task = tasks.find(item => item.id === opened);
  const manager = account?.role === "manager";
  const back = path + "?" + params.toString();
  function taskHref(item: Task) {
    const returnParams = new URLSearchParams(params.toString());
    if (compactHub) returnParams.set("stage", workStage(item));
    const destination = compactHub ? path + "?" + returnParams + "#kartu-" + encodeURIComponent(item.id) : back;
    return (manager ? "/tugas/" : "/saya/tugas/") + item.id + "?returnTo=" + encodeURIComponent(destination);
  }
  useEffect(() => {
    if (compactHub && window.location.hash.startsWith("#kartu-")) {
      document.getElementById(window.location.hash.slice(1))?.focus();
    }
  }, [compactHub]);
  const people = (item: Task) => item.assignments.map(a => memberById(a.memberId)?.name ?? a.memberId).join(", ") || "Belum ada penanggung jawab";
  const movable = (item: Task) => canExecuteTask(item, account);
  function choose(item: Task, next: WorkStage) {
    if (!movable(item) || next === workStage(item)) return;
    if (next === "review") next = "done";
    open(item.id); setInput(""); setTarget(next); setError("");
  }
  function close() { setDiscussion(false); open(""); setTarget(""); setInput(""); setError(""); }
  const stages = Object.entries(WORK_STAGES).map(([key, label]) => ({ stage: key as WorkStage, label, cards: tasks.filter(item => workStage(item) === key) }));
  const visibleStages = stages.filter(column => !(hideEmptyStages ?? hideEmpty) || column.cards.length > 0);
  const mobileStage = visibleStages.find(column => column.stage === params.get("stage"))?.stage ??
    visibleStages.find(column => column.cards.length)?.stage;
  const projectId = params.get("proyek") ?? (path.startsWith("/proyek/") ? path.split("/")[2] : "");
  const createHref = "/tugas/baru" + (projectId ? "?proyek=" + encodeURIComponent(projectId) : departmentId ? "?dept=" + encodeURIComponent(departmentId) : "");
  return <div className={styles.root} data-hub={compactHub || undefined}>
    {!compactHub && <div className={styles.toolbar}>
      <p><strong>{tasks.length} tugas</strong><span>{manager || account?.role === "hr" ? "Buka kartu untuk melihat rincian dan hasil." : "Buka kartu untuk memperbarui progres tugasmu."}</span></p>
      <label className={styles.hideEmpty}><input type="checkbox" checked={hideEmpty} onChange={event => setHideEmpty(event.target.checked)} />Sembunyikan kolom kosong</label>
    </div>}
    {compactHub && <label className={styles.mobileStage}>Tahap tugas<select className="select" value={mobileStage} onChange={e => updateQuery({stage:e.target.value})}>{visibleStages.map(column => <option key={column.stage} value={column.stage}>{column.label} · {column.cards.length}</option>)}</select></label>}
    <nav className={styles.jumps} aria-label="Lompat ke status tugas">{visibleStages.map(({ stage, label, cards }) => <button type="button" key={stage} onClick={() => {
      const column = board.current?.querySelector<HTMLElement>(`[data-stage="${stage}"]`);
      if (column && board.current) { board.current.scrollTo({ left: column.offsetLeft - board.current.offsetLeft, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); column.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true }); }
    }}>{label}<span>{cards.length}</span></button>)}</nav>
    {visibleStages.length ? <div ref={board} className={styles.board} style={{ gridTemplateColumns: `repeat(${visibleStages.length}, minmax(16rem, ${fill ? "1fr" : "19rem"}))` }} tabIndex={0} role="region" aria-label="Papan tugas lima tahap">{visibleStages.map(({ stage, label, cards }) => <section key={stage} className={styles.column} data-board-column data-stage={stage} data-mobile-active={stage === mobileStage || undefined} data-drop-target={dropStage === stage || undefined} aria-label={`${label}, ${cards.length} tugas`}
      onDragOver={event => { const item = tasks.find(task => task.id === dragged); if (item && movable(item) && workStage(item) !== stage) { event.preventDefault(); setDropStage(stage); } }}
      onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropStage(null); }}
      onDrop={event => { event.preventDefault(); const item = tasks.find(t => t.id === dragged); drag(""); setDropStage(null); if (item) choose(item, stage); }}>
      <header className={styles.columnHeader}><h3 tabIndex={-1}><span className={styles.statusDot} aria-hidden="true" />{label}<span className={styles.columnCount}>{cards.length}</span></h3>{manager && stage === "todo" && <Link href={createHref} className={styles.addIcon} aria-label="Tambah tugas baru"><Plus size={16} aria-hidden="true" /></Link>}</header>
      <div className={styles.cards}>
      {cards.map(item => {
        const assigned = item.assignments.map(assignment => memberById(assignment.memberId)).filter(member => member !== undefined);
        const late = item.status !== "selesai" && Date.parse(now) > deadlineAt(item);
        const completed = item.checklist?.filter(step => step.done).length ?? 0;
        const discussion = compactHub && (manager ? !item.isContainer || item.workStage === "review" : account?.role !== "hr" && canReadMemberTask(item, account?.memberId ?? ""));
        return <div key={item.id} className={styles.cardWrap}><button type="button" id={compactHub ? "kartu-" + item.id : undefined} className={styles.task} data-board-task={item.id} draggable={movable(item)} title={`Buka rincian ${item.title}`} onDragStart={event => {
          if (!movable(item)) { event.preventDefault(); return; }
          event.dataTransfer.setData("text/plain", item.id); event.dataTransfer.effectAllowed = "move"; drag(item.id);
        }} onDragEnd={() => { drag(""); setDropStage(null); }} onClick={() => { setTarget(""); open(item.id); }}>
          <span className={styles.cardHeading}><strong>{item.title}</strong>{movable(item) && <GripVertical className={styles.grip} size={15} aria-hidden="true" />}</span>
          {item.blockedReason && <span className={styles.blocker}><CircleAlert size={14} aria-hidden="true" /><span>{item.blockedReason}</span></span>}
          {(item.proposal || item.requiresReview && item.workStage === "review") && <span className={styles.notice}>{item.proposal ? "Menunggu jawaban freelancer" : "Menunggu persetujuan manager"}</span>}
          <span className={styles.metadata}><span className={styles.due} data-late={late || undefined}><CalendarDays size={14} aria-hidden="true" /><span>{shortDate(item.dueDate)}<span className={styles.dueTime}> · {item.dueTime ?? "17:00"} WIB</span>{late && <span> · Terlambat</span>}</span></span><span className={styles.priority} data-priority={item.priority}><Flag size={13} aria-hidden="true" />{({ rendah: "Rendah", normal: "Normal", tinggi: "Tinggi" })[item.priority]}</span></span>
          <span className={styles.cardFooter}>
            <span className={styles.assignee} title={people(item)}><span className={styles.avatars} aria-hidden="true">{assigned.slice(0, 2).map(member => <span className={styles.avatar} key={member.id}>{member.photo ? <Image src={member.photo} alt="" width={24} height={24} /> : member.initials}</span>)}</span><span>{assigned.length ? assigned.length === 1 ? assigned[0].name : `${assigned[0].name.split(" ")[0]} +${assigned.length - 1}` : "Belum dibagikan"}</span></span>
            <span className={styles.indicators}>{!!item.checklist?.length && <span title={`${completed} dari ${item.checklist.length} langkah selesai`}><CheckSquare2 size={13} aria-hidden="true" />{completed}/{item.checklist.length}<span className="sr-only"> langkah selesai</span></span>}{!compactHub && !!item.comments?.length && <span title={`${item.comments.length} komentar`}><MessageSquare size={13} aria-hidden="true" />{item.comments.length}<span className="sr-only"> komentar</span></span>}</span>
          </span>
        </button>{discussion && <button type="button" className={styles.discussLink} onClick={() => {setTarget(""); setDiscussion(true); open(item.id);}}><MessageSquare size={14}/>{item.comments?.length ? "Diskusi · " + item.comments.length : canWriteDiscussion(item, account) ? "Mulai diskusi" : "Diskusi"}</button>}</div>;
      })}
      {!cards.length && <p className={styles.empty}><CircleDashed size={18} aria-hidden="true" />Tidak ada tugas</p>}
      </div>
      {manager && stage === "todo" && <Link href={createHref} className={styles.addTask}><Plus size={15} aria-hidden="true" />Tambah tugas</Link>}
    </section>)}</div> : <div className={styles.emptyBoard}><CircleDashed size={24} aria-hidden="true" /><p>Belum ada tugas di papan ini.</p>{manager && <Link className="button secondary" href={createHref}><Plus size={16} aria-hidden="true" />Buat tugas</Link>}</div>}
    {feedback && <p className={styles.feedback} role="status">{feedback}</p>}
  {task && <Modal title={task.title} onClose={close}>
    {compactHub && (manager ? !task.isContainer || task.workStage === "review" : account?.role !== "hr" && canReadMemberTask(task, account?.memberId ?? "")) && <div className="toggle" role="group" aria-label="Isi kartu">
      <button aria-pressed={!showDiscussion} className={!showDiscussion ? "selected" : ""} onClick={() => setDiscussion(false)}>Ringkasan</button>
      <button aria-pressed={showDiscussion} className={showDiscussion ? "selected" : ""} onClick={() => setDiscussion(true)}>Diskusi · {task.comments?.length ?? 0}</button>
    </div>}
    {showDiscussion && (manager || (account?.role !== "hr" && canReadMemberTask(task, account?.memberId ?? ""))) ? <TaskDiscussion task={task} newestFirst/> : <>
    {compactHub ? <HubTaskSummary task={task} detailed={manager || (account?.role !== "hr" && canReadMemberTask(task, account?.memberId ?? ""))}/> : <><p>{WORK_STAGES[workStage(task)]} · {people(task)}</p><p>Tenggat {shortDate(task.dueDate)} · {task.dueTime ?? "17:00"} WIB</p>
    <PriorityBadge priority={task.priority} /></>}
    {task.blockedReason && <p className="work-note spaced"><strong>Hambatan</strong>{task.blockedReason}{task.blockerMemberId && <span>Menunggu {memberById(task.blockerMemberId)?.name ?? "anggota terkait"}</span>}</p>}
    {manager && path === "/tugas" && <label className="field spaced"><span className="field-label">Departemen pemilik</span><select className="select" disabled={busy} value={task.departmentId ?? ""} onChange={async event => {
      const nextDept = event.target.value;
      if (DATA_MODE === "api") {
        setBusy(true); setError("");
        try {
          const res = await api.tasks.update(task.id, { departmentId: nextDept });
          dispatch({ type: "upsertTask", task: res.task });
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Gagal memperbarui departemen tugas.");
        } finally {
          setBusy(false);
        }
        return;
      }
      dispatch({ type: "updateTask", id: task.id, patch: { departmentId: nextDept || undefined } });
    }}><option value="">Belum ditempatkan</option>{departments.map(h => <option value={h.id} key={h.id}>{h.name}</option>)}</select></label>}
    {error && <p className="field-error spaced" role="alert">{error}</p>}
    {movable(task) && <form className="spaced" onSubmit={async event => {
      event.preventDefault();
      if (busy || !movable(task) || !target || (target === "blocked" && input.trim().length < 10) || (target === "done" && (!validActualHours(Number(input)) || task.checklist?.some(item => !item.done)))) return;
      if (DATA_MODE === "api") {
        setBusy(true); setError("");
        try {
          const res = await api.tasks.workflow(task.id, { stage: target, reason: target === "blocked" ? input.trim() : "", actualHours: target === "done" ? Number(input) : undefined });
          dispatch({ type: "upsertTask", task: res.task });
          report(task.title + " · " + WORK_STAGES[target]); close();
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Gagal menyimpan progres tugas.");
        } finally {
          setBusy(false);
        }
        return;
      }
      dispatch({ type: "workflow", id: task.id, actor: account!.name, at: now, stage: target, reason: target === "blocked" ? input.trim() : "", actualHours: target === "done" ? Number(input) : undefined });
      report(task.title + " · " + WORK_STAGES[target]); close();
    }}>
      <label className="field">Pindah ke<select className="select" aria-label="Pindah ke" value={target} onChange={event => { setTarget(event.target.value as WorkStage); setInput(""); }}><option value="">Pilih status</option>{Object.entries(WORK_STAGES).filter(([k]) => k !== workStage(task) && k !== "review").map(([k,l]) => <option key={k} value={k}>{k === "done" && task.requiresReview ? "Ajukan hasil untuk ditinjau" : l}</option>)}</select></label>
      {target === "blocked" && <label className="field">Alasan hambatan (minimal 10 karakter)<textarea required value={input} onChange={e => setInput(e.target.value)} /></label>}
      {target === "done" && <label className="field">Jam aktual<input required type="number" step="any" min="0" value={input} onChange={e => setInput(e.target.value)} /></label>}
      {target === "done" && task.checklist?.some(item => !item.done) && <p className="warn-text">Selesaikan checklist di detail tugas terlebih dahulu.</p>}
      {target && <button className="button primary" disabled={busy || (target === "blocked" && input.trim().length < 10) || (target === "done" && (!validActualHours(Number(input)) || task.checklist?.some(item => !item.done)))}>{busy ? "Menyimpan..." : "Simpan progres"}</button>}
    </form>}
    </>}
    {(manager || (account?.role !== "hr" && canReadMemberTask(task, account?.memberId ?? ""))) && <Link className="button secondary spaced" href={taskHref(task)}>Buka tugas lengkap</Link>}
  </Modal>}</div>;
}
