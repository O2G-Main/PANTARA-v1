"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDemo } from "@/lib/demo/store";
import { Kanban } from "./kanban";
import type { Task } from "@/lib/demo/types";
import { MonthPicker } from "@/components/hr/month-picker";
import { monthGrid, WEEKDAYS } from "@/lib/calendar";
import { updateQuery } from "@/lib/hr/query";

export function TaskViews({ tasks, view }: { tasks: Task[]; view: string }) {
  const { today } = useDemo();
  const params = useSearchParams();
  const raw = params.get("month") ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(raw) ? raw : today.slice(0, 7);
  if (view === "board") return <Kanban tasks={tasks} />;
  return <><div className="spaced"><MonthPicker label="Bulan tenggat" value={month} onChange={month => updateQuery({ month })} /></div>
    <div className="workspace-calendar spaced">{WEEKDAYS.map(label => <strong key={label}>{label}</strong>)}{monthGrid(month + "-01").map(day => {
      const items = tasks.filter(task => task.dueDate.slice(0, 10) === day);
      return <section className={day.startsWith(month) ? "" : "muted"} key={day} aria-label={day}><time dateTime={day}>{Number(day.slice(-2))}</time>{items.map(task => <Link key={task.id} href={"/tugas/" + task.id + "?returnTo=" + encodeURIComponent("/tugas?" + params.toString())}><small>{task.dueTime ?? "17:00"} · {task.title}</small></Link>)}</section>;
    })}</div></>;
}
