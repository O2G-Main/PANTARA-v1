"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDemo } from "@/lib/demo/store";
import { WORK_STAGES, workStage } from "@/lib/demo/workflow";
import type { Task } from "@/lib/demo/types";
import { PriorityBadge } from "@/components/app/parts";
import { MonthPicker } from "@/components/hr/month-picker";
import { monthGrid, WEEKDAYS } from "@/lib/calendar";
import { updateQuery } from "@/lib/hr/query";

function TaskCard({ task }: { task: Task }) {
  const { memberById } = useDemo();
  const params = useSearchParams();
  const back = "/tugas?" + params.toString();
  return <Link className="workspace-task" href={"/tugas/" + task.id + "?returnTo=" + encodeURIComponent(back)}>
    <strong>{task.title}</strong><span>{task.assignments.map(a => memberById(a.memberId)?.name ?? a.memberId).join(", ") || "Belum ada PIC"}</span>
    {task.proposal && <small>Menunggu jawaban freelancer · {task.assignments.reduce((sum, a) => sum + a.hours, 0)} jam usulan</small>}
    <small>{task.dueDate} · {task.dueTime ?? "17:00"} WIB</small><PriorityBadge priority={task.priority} />
    {task.externalSource && <small>Dikelola di {task.externalSource}</small>}
  </Link>;
}

export function TaskViews({ tasks, view }: { tasks: Task[]; view: string }) {
  const { today } = useDemo();
  const params = useSearchParams();
  const raw = params.get("month") ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(raw) ? raw : today.slice(0, 7);
  if (view === "board") return <div className="workspace-board spaced">{Object.entries(WORK_STAGES).map(([stage, label]) => {
    const items = tasks.filter(task => workStage(task) === stage);
    return <section className="workspace-column" key={stage}><h3>{label} <span className="muted">{items.length}</span></h3>
      {items.map(task => <TaskCard task={task} key={task.id} />)}{!items.length && <p className="muted">Belum ada tugas.</p>}</section>;
  })}</div>;
  return <><div className="spaced"><MonthPicker label="Bulan tenggat" value={month} onChange={month => updateQuery({ month })} /></div>
    <div className="workspace-calendar spaced">{WEEKDAYS.map(label => <strong key={label}>{label}</strong>)}{monthGrid(month + "-01").map(day => {
      const items = tasks.filter(task => task.dueDate.slice(0, 10) === day);
      return <section className={day.startsWith(month) ? "" : "muted"} key={day} aria-label={day}><time dateTime={day}>{Number(day.slice(-2))}</time>{items.map(task => <Link key={task.id} href={"/tugas/" + task.id + "?returnTo=" + encodeURIComponent("/tugas?" + params.toString())}><small>{task.dueTime ?? "17:00"} · {task.title}</small></Link>)}</section>;
    })}</div></>;
}
