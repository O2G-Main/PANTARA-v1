"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { Kanban } from "./kanban";
import { TaskCalendar } from "./task-calendar";
import type { Task } from "@/lib/demo/types";
import { calendarTaskScope, initialCalendarDay, validCalendarMonth, visibleMonthDays } from "@/lib/task-calendar";
import { updateQuery } from "@/lib/hr/query";

export function TaskViews({ tasks, view }: { tasks: Task[]; view: string }) {
  const { today, now, members } = useDemo();
  const account = useSession();
  const params = useSearchParams();
  const path = usePathname();
  const scoped = calendarTaskScope(tasks, account);
  const raw = params.get("month") ?? "";
  const firstDue = scoped.map(task => task.dueDate).filter(day => day >= today).sort()[0];
  const month = validCalendarMonth(raw) ? raw : (firstDue ?? today).slice(0, 7);
  const requested = params.get("day") ?? "";
  const selectedDay = requested.startsWith(month) && visibleMonthDays(month).includes(requested) ? requested : initialCalendarDay(month, today, scoped);
  if (view === "board") return <Kanban tasks={scoped} />;
  const returnTo = path + "?" + new URLSearchParams({ ...Object.fromEntries(params), view: "calendar", month, day: selectedDay }).toString();
  return <TaskCalendar tasks={scoped} month={month} selectedDay={selectedDay} today={today} now={now}
    people={members}
    names={Object.fromEntries(members.map(member => [member.id, member.name]))}
    onMonthChange={change => {
      // Native history changes before React renders; rapid clicks must use the latest URL.
      const latest = new URLSearchParams(window.location.search).get("month") ?? month;
      const next = typeof change === "function" ? change(validCalendarMonth(latest) ? latest : month) : change;
      if (validCalendarMonth(next)) updateQuery({ month: next, day: "" });
    }}
    onSelectDay={day => { if (validCalendarMonth(day.slice(0, 7))) updateQuery({ month: day.slice(0, 7), day }); }}
    taskHref={task => `${account?.role === "manager" ? "/tugas/" : "/saya/tugas/"}${task.id}?returnTo=${encodeURIComponent(returnTo)}`} />;
}
