"use client";
import Link from "next/link";
import { useState } from "react";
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
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const task = tasks.find(item => item.id === opened);
  const manager = account?.role === "manager";
  const back = path + "?" + params.toString();
  const people = (item: Task) => item.assignments.map(a => memberById(a.memberId)?.name ?? a.memberId).join(", ") || "Belum ada penanggung jawab";
  const movable = (item: Task) => item.status === "berjalan" && !item.proposal && item.assignments.length > 0 &&
    (manager || item.assignments.some(a => a.memberId === account?.memberId));
  function choose(item: Task, next: WorkStage) {
    if (!movable(item) || next === workStage(item)) return;
    open(item.id); setInput(""); setTarget(next); setError("");
  }
  function close() { open(""); setTarget(""); setInput(""); setError(""); }
  return <><div className="workspace-board spaced">{Object.entries(WORK_STAGES).map(([key, label]) => {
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
        <small>{shortDate(item.dueDate)} · {item.dueTime ?? "17:00"} WIB</small>
        <span><PriorityBadge priority={item.priority} /></span>
        {item.proposal && <small>Menunggu jawaban freelancer</small>}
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
      if (busy || !target || (target === "blocked" && input.trim().length < 10) || (target === "done" && !validActualHours(Number(input)))) return;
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
      <label className="field"><span className="field-label">Pindah ke</span><select className="select" value={target} onChange={event => { setTarget(event.target.value as WorkStage); setInput(""); }}><option value="">Pilih status</option>{Object.entries(WORK_STAGES).filter(([k]) => k !== workStage(task)).map(([k,l]) => <option key={k} value={k}>{l}</option>)}</select></label>
      {target === "blocked" && <label className="field"><span className="field-label">Alasan hambatan (minimal 10 karakter)</span><textarea required value={input} onChange={e => setInput(e.target.value)} /></label>}
      {target === "done" && <label className="field"><span className="field-label">Jam aktual</span><input className="input" required type="number" step="any" min="0" value={input} onChange={e => setInput(e.target.value)} /></label>}
      {target && <div className="dialog-actions"><button className="button primary" disabled={busy || (target === "blocked" && input.trim().length < 10) || (target === "done" && !validActualHours(Number(input)))}>{busy ? "Menyimpan..." : "Simpan progres"}</button></div>}
    </form>}
    {(manager || (account?.role !== "hr" && canReadMemberTask(task, account?.memberId ?? ""))) && <Link className="button secondary spaced" href={(manager ? "/tugas/" : "/saya/tugas/") + task.id + "?returnTo=" + encodeURIComponent(back)}>Buka tugas lengkap</Link>}
  </Modal>}</>;
}
