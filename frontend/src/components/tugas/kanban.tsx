"use client";
import { canExecuteTask } from "@/lib/task-permissions";
import Link from "next/link";
import { useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Modal } from "@/components/ui";
import { PriorityBadge } from "@/components/app/parts";
import { useDemo } from "@/lib/demo/store";
import type { Task } from "@/lib/demo/types";
import { canReadMemberTask, validActualHours, workStage, WORK_STAGES, type WorkStage } from "@/lib/demo/workflow";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useSession } from "@/lib/session";
import { shortDate } from "@/lib/format";
import { deadlineAt } from "@/lib/engine/capacity";

export function Kanban({ tasks }: { tasks: Task[] }) {
  const account = useSession();
  const { memberById, now, dispatch, departments = [] } = useDemo();
  const path = usePathname();
  const params = useSearchParams();
  const [opened, open] = useState("");
  const [target, setTarget] = useState<WorkStage | "">("");
  const [input, setInput] = useState("");
  const [dragged, drag] = useState("");
  const [feedback, report] = useState("");
  const board = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const task = tasks.find(item => item.id === opened);
  const manager = account?.role === "manager";
  const back = path + "?" + params.toString();
  const people = (item: Task) => item.assignments.map(a => memberById(a.memberId)?.name ?? a.memberId).join(", ") || "Belum ada penanggung jawab";
  const movable = (item: Task) => canExecuteTask(item, account);
  function choose(item: Task, next: WorkStage) {
    if (!movable(item) || next === workStage(item)) return;
    if (next === "review") next = "done";
    open(item.id); setInput(""); setTarget(next); setError("");
  }
  function close() { open(""); setTarget(""); setInput(""); setError(""); }
  return <><nav className="work-board-jumps spaced" aria-label="Lompat ke status tugas">{Object.entries(WORK_STAGES).map(([key, label]) => <button type="button" className="button secondary" key={key} onClick={() => board.current?.querySelector(`[data-stage="${key}"]`)?.scrollIntoView({ block: "nearest", inline: "start", behavior: "instant" })}>{label} <strong>{tasks.filter(task => workStage(task) === key).length}</strong></button>)}</nav><p className="small muted spaced">{manager ? "Pantau progres tim. Buka kartu untuk melihat rincian dan meninjau hasil." : "Buka kartu tugasmu untuk memperbarui progres atau geser ke status berikutnya."}</p><div ref={board} className="workspace-board spaced" tabIndex={0} role="region" aria-label="Papan tugas lima tahap">{Object.entries(WORK_STAGES).map(([key, label]) => {
    const stage = key as WorkStage;
    const cards = tasks.filter(item => workStage(item) === stage);
    return <section key={stage} className="workspace-column" data-stage={stage}
      onDragOver={event => { if (dragged) event.preventDefault(); }}
      onDrop={event => { event.preventDefault(); const item = tasks.find(t => t.id === dragged); drag(""); if (item) choose(item, stage); }}>
      <h3><span>{label}</span><small>{cards.length}</small></h3>
      {cards.map(item => <button key={item.id} className="workspace-task" draggable={movable(item)} onDragStart={event => {
        event.dataTransfer.setData("text/plain", item.id); drag(item.id);
      }} onDragEnd={() => drag("")} onClick={() => { setTarget(""); open(item.id); }}>
        <strong>{item.title}</strong><span>{people(item)}</span>
        <span className="work-avatars" aria-hidden="true">{item.assignments.map(assignment => <span className="avatar-chip" key={assignment.memberId}>{memberById(assignment.memberId)?.initials ?? "?"}</span>)}</span>
        <small>{shortDate(item.dueDate)} · {item.dueTime ?? "17:00"} WIB</small>
        <span><PriorityBadge priority={item.priority} /></span>
        {item.proposal && <small>Menunggu jawaban freelancer</small>}
        {item.blockedReason && <small className="warn-text">{item.blockedReason}</small>}
        {item.blockerMemberId && <small>Menunggu {memberById(item.blockerMemberId)?.name}</small>}
        {!!item.checklist?.length && <small>{item.checklist.filter(step => step.done).length}/{item.checklist.length} checklist</small>}
        {item.requiresReview && item.workStage === "review" && <small>Menunggu persetujuan manager</small>}
        {item.status !== "selesai" && Date.parse(now) > deadlineAt(item) && <small>Terlambat</small>}
      </button>)}
      {!cards.length && <p className="muted">Belum ada tugas.</p>}
    </section>;
  })}</div><span role="status">{feedback}</span>
  {task && <Modal title={task.title} onClose={close}>
    <p>{WORK_STAGES[workStage(task)]} · {people(task)}</p><p>Tenggat {shortDate(task.dueDate)} · {task.dueTime ?? "17:00"} WIB</p>
    <PriorityBadge priority={task.priority} />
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
    {(manager || (account?.role !== "hr" && canReadMemberTask(task, account?.memberId ?? ""))) && <Link className="button secondary spaced" href={(manager ? "/tugas/" : "/saya/tugas/") + task.id + "?returnTo=" + encodeURIComponent(back)}>Buka tugas lengkap</Link>}
  </Modal>}</>;
}
