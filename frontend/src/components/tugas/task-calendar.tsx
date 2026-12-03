"use client";

import Link from "next/link";
import { Fragment, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CalendarCheck2, ChevronLeft, ChevronRight, Clock3, ArrowUpRight, ArrowLeft, CalendarDays, Check, Circle, CircleDashed, CircleAlert } from "lucide-react";
import { Person } from "@/components/app/parts";
import { Badge } from "@/components/ui";
import { MonthPicker } from "@/components/hr/month-picker";
import { addDays, addMonths, dayLabel, monthLabel, WEEKDAYS } from "@/lib/calendar";
import { calendarDayTasks, calendarTaskStatus, calendarWeekSegments, groupCalendarTasks, visibleMonthDays } from "@/lib/task-calendar";
import { date as formatDate } from "@/lib/format";
import { taskProgress } from "@/lib/task-presentation";
import { deadlineAt } from "@/lib/engine/capacity";
import type { Member, Task } from "@/lib/demo/types";
import styles from "./task-calendar.module.css";

const WEEKDAY_NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

export function TaskCalendar({ tasks, month, selectedDay, today, now, names, people, onMonthChange, onSelectDay, taskHref }: {
  tasks: Task[]; month: string; selectedDay: string; today: string; now: string; names: Record<string, string>; people: Member[];
  onMonthChange: (month: string | ((current: string) => string)) => void; onSelectDay: (day: string) => void; taskHref: (task: Task) => string;
}) {
  const id = useId();
  const focusDay = useRef<string | null>(null);
  const [selection, setSelection] = useState<{ month: string; kind: "task" | "day"; value: string; returnDay?: string } | null>(null);
  const panel = useRef<HTMLElement>(null);
  const panelHeading = useRef<HTMLHeadingElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const selected = selection?.month === month ? selection : null;
  const selectedTask = selected?.kind === "task" ? tasks.find(task => task.id === selected.value) : undefined;
  const dayTasks = selected?.kind === "day" ? calendarDayTasks(tasks, selected.value) : [];
  useEffect(() => {
    if (!selection || selection.month !== month) return;
    panelHeading.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 1100px)").matches) panel.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [selection, month]);
  const selectTask = (task: Task, button: HTMLButtonElement) => { trigger.current = button; setSelection({ month, kind: "task", value: task.id, returnDay: selected?.kind === "day" ? selected.value : undefined }); };
  const selectDay = (day: string, button: HTMLButtonElement) => { trigger.current = button; setSelection({ month: day.slice(0, 7), kind: "day", value: day }); onSelectDay(day); };
  const closeDetail = () => { if (selected?.returnDay) setSelection({ month, kind: "day", value: selected.returnDay }); else { setSelection(null); if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true }); } };
  const groups = useMemo(() => groupCalendarTasks(tasks), [tasks]);
  const days = visibleMonthDays(month);
  const monthAgenda = [...groups.entries()].filter(([day]) => day.startsWith(month)).sort(([a], [b]) => a.localeCompare(b));
  const monthCount = monthAgenda.reduce((count, [, entries]) => count + entries.length, 0);
  const nearest = [...groups.keys()].filter(day => day >= today).sort()[0] ?? [...groups.keys()].sort()[0];
  const isLate = (task: Task) => task.status !== "selesai" && deadlineAt(task) < Date.parse(now);
  function move(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    const weekday = (new Date(day + "T00:00:00Z").getUTCDay() + 6) % 7;
    const target = ({ ArrowLeft: () => addDays(day, -1), ArrowRight: () => addDays(day, 1), ArrowUp: () => addDays(day, -7), ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -weekday), End: () => addDays(day, 6 - weekday), PageUp: () => addMonths(day, -1), PageDown: () => addMonths(day, 1) } as Record<string, () => string>)[event.key]?.();
    if (!target) return;
    event.preventDefault(); focusDay.current = target; onSelectDay(target);
  }

  return <section className={styles.root} aria-label="Kalender tenggat tugas">
    <header className={styles.toolbar}>
      <div className={styles.month}><MonthPicker label="Bulan tenggat" value={month} onChange={month => onMonthChange(month)} /></div>
      <div className={styles.navigation} role="group" aria-label="Navigasi bulan kalender">
        <button type="button" className="icon-button" aria-label="Bulan sebelumnya" onClick={() => onMonthChange(current => addMonths(current + "-01", -1).slice(0, 7))}><ChevronLeft size={18} aria-hidden="true" /></button>
        <button type="button" className="button secondary" onClick={() => onSelectDay(today)}><CalendarCheck2 size={16} aria-hidden="true" />Hari ini</button>
        <button type="button" className="icon-button" aria-label="Bulan berikutnya" onClick={() => onMonthChange(current => addMonths(current + "-01", 1).slice(0, 7))}><ChevronRight size={18} aria-hidden="true" /></button>
      </div>
      <p className={styles.monthSummary} aria-live="polite"><strong>{monthCount}</strong> tugas memiliki tenggat bulan ini</p>
    </header>
    <p id={`${id}-help`} className={styles.hint}>Klik tugas untuk melihat rinciannya. Klik tanggal untuk melihat semua tugas pada hari itu.</p>
    <ul className={styles.legend} aria-label="Status tugas di kalender">
      <li data-status="done"><Check size={14} aria-hidden="true" />Selesai</li>
      <li data-status="active"><Circle size={12} aria-hidden="true" />Dikerjakan</li>
      <li data-status="waiting"><Clock3 size={14} aria-hidden="true" />Menunggu jawaban / tinjauan</li>
      <li data-status="attention"><CircleAlert size={14} aria-hidden="true" />Terhambat / lewat tenggat</li>
      <li data-status="neutral"><CircleDashed size={14} aria-hidden="true" />Draf / belum dimulai</li>
    </ul>
    <div className={styles.layout}>
      <div className={styles.monthGrid}>
        <table aria-describedby={`${id}-help`}>
          <caption className="sr-only">Kalender tenggat {monthLabel(month + "-01")}</caption>
          <thead><tr>{WEEKDAYS.map((day, index) => <th key={day} scope="col"><abbr title={WEEKDAY_NAMES[index]}>{day}</abbr></th>)}</tr></thead>
          <tbody>{Array.from({ length: days.length / 7 }, (_, row) => {
            const week = days.slice(row * 7, row * 7 + 7);
            const segments = calendarWeekSegments(tasks, week);
            const shown = segments.filter(segment => segment.lane < 3);
            return <Fragment key={week[0]}><tr>{week.map((day, column) => {
            const entries = calendarDayTasks(tasks, day);
            return <td key={day} data-outside={!day.startsWith(month) || undefined} data-weekend={column >= 5 || undefined}>
              <button type="button" className={styles.day} data-calendar-day={day} aria-pressed={selectedDay === day} aria-current={day === today ? "date" : undefined}
                aria-label={`${dayLabel(day)}, ${entries.length} tugas`} tabIndex={day === selectedDay ? 0 : -1}
                ref={element => { if (element && focusDay.current === day) { focusDay.current = null; element.focus({ preventScroll: true }); } }}
                onKeyDown={event => move(event, day)} onClick={event => selectDay(day, event.currentTarget)}>
                <span className={styles.dayHeading}><time dateTime={day}>{Number(day.slice(-2))}</time>{entries.length > 0 && <span className={styles.count}>{entries.length}<span className="sr-only"> tugas</span></span>}</span>
              </button>
            </td>;
          })}</tr><tr><td colSpan={7} className={styles.eventsCell}>
            <div className={styles.events} aria-label={`Jadwal pekan ${dayLabel(week[0])}`}>
              {shown.map(segment => {
                const status = calendarTaskStatus(segment.task, now);
                const StatusIcon = status.kind === "done" ? Check : status.kind === "attention" ? CircleAlert : status.kind === "waiting" ? Clock3 : status.kind === "neutral" ? CircleDashed : Circle;
                const label = `${segment.task.title} · ${status.label} · ${dayLabel(segment.task.startDate || segment.task.dueDate)} sampai ${dayLabel(segment.task.dueDate)}, ${segment.task.dueTime ?? "17:00"} WIB`;
                return <button type="button" key={segment.task.id} onClick={event => selectTask(segment.task, event.currentTarget)} aria-pressed={selectedTask?.id === segment.task.id} className={styles.event} data-task-id={segment.task.id} data-status={status.kind}
                  data-continues-before={segment.continuesBefore || undefined} data-continues-after={segment.continuesAfter || undefined}
                  style={{ gridColumn: `${segment.from + 1} / ${segment.to + 2}`, gridRow: segment.lane + 1 }} title={label} aria-label={label}>
                  {segment.continuesBefore && <ChevronLeft size={12} aria-hidden="true" />}<StatusIcon size={12} aria-hidden="true" /><span>{segment.task.title}</span>{segment.continuesAfter && <ChevronRight size={12} aria-hidden="true" />}
                </button>;
              })}
            </div>
            <div className={styles.moreDays}>{week.map((day, column) => {
              const hidden = segments.filter(segment => segment.lane >= 3 && segment.from <= column && segment.to >= column).length;
              return hidden > 0 ? <button type="button" key={day} className={styles.moreEvents} style={{ gridColumn: column + 1 }} aria-label={`${hidden} tugas lainnya pada ${dayLabel(day)}`} onClick={event => selectDay(day, event.currentTarget)}>+{hidden}<span className={styles.moreLabel}> lainnya</span></button> : null;
            })}</div>
          </td></tr></Fragment>;
          })}</tbody>
        </table>
        <p className={styles.keyboardHint}>Panah untuk pindah tanggal · Page Up/Down untuk pindah bulan</p>
      </div>
      <section ref={panel} className={styles.agenda} aria-label={selectedTask ? "Rincian tugas" : undefined} aria-labelledby={selectedTask ? undefined : `${id}-agenda`}>
        {selected && <button type="button" className={styles.back} onClick={closeDetail}><ArrowLeft size={16} aria-hidden="true" />{selected?.returnDay ? "Daftar tugas tanggal ini" : "Agenda bulan"}</button>}
        <header><h2 ref={panelHeading} tabIndex={-1} id={`${id}-agenda`}>{selectedTask ? selectedTask.title : selected?.kind === "day" ? dayLabel(selected.value) : `Agenda ${monthLabel(month + "-01")}`}</h2>{!selectedTask && <span className={styles.agendaCount}>{selected?.kind === "day" ? dayTasks.length : monthCount} tugas</span>}</header>
        {selectedTask ? <>
          <div className={styles.detail}>
            <div className={styles.statuses}><Badge tone={taskProgress(selectedTask).tone}>{taskProgress(selectedTask).label}</Badge>{isLate(selectedTask) && <Badge tone="crit">Lewat tenggat</Badge>}</div>
            {selectedTask.blockedReason && selectedTask.workStage === "blocked" && <p className={styles.blocker}><CircleAlert size={16} aria-hidden="true" />{selectedTask.blockedReason}</p>}
            <section className={styles.assignee}><h3>Penanggung jawab</h3>
              {selectedTask.assignments.length ? selectedTask.assignments.map(assignment => {
                const member = people.find(person => person.id === assignment.memberId);
                return member ? <Person key={member.id} member={member} sub={member.role} /> : <p key={assignment.memberId}>{names[assignment.memberId] ?? "Anggota"}</p>;
              }) : <p className={styles.owner}>Belum dibagikan</p>}
            </section>
            <dl className={styles.schedule}>
              {selectedTask.startDate && <div><dt><CalendarDays size={14} aria-hidden="true" />Mulai</dt><dd><time dateTime={selectedTask.startDate}>{formatDate(selectedTask.startDate)}</time></dd></div>}
              <div><dt><Clock3 size={14} aria-hidden="true" />Tenggat</dt><dd><time dateTime={selectedTask.dueDate}>{formatDate(selectedTask.dueDate)}</time><span>{selectedTask.dueTime ?? "17:00"} WIB</span></dd></div>
            </dl>
            <section className={styles.description}><h3>Deskripsi tugas</h3><p>{selectedTask.description || "Belum ada deskripsi tugas."}</p></section>
          </div>
          <footer className={styles.detailAction}><Link className="button primary" href={taskHref(selectedTask)}>Buka tugas lengkap<ArrowUpRight size={16} aria-hidden="true" /></Link></footer>
        </> : selected?.kind === "day" ? <div className={styles.agendaGroups}>
          {dayTasks.length ? <ul className={styles.dayTasks}>{dayTasks.map(task => <li key={task.id}>
            <button type="button" className={styles.task} onClick={event => selectTask(task, event.currentTarget)}><span className={styles.taskHeading}><strong>{task.title}</strong><ChevronRight size={16} aria-hidden="true" /></span><span className={styles.owner}>{task.assignments.map(assignment => names[assignment.memberId] ?? "Anggota").join(", ") || "Belum dibagikan"}</span><span className={styles.taskFooter}><span className={styles.time}>Tenggat {new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(task.dueDate))} · {task.dueTime ?? "17:00"} WIB</span><Badge tone={taskProgress(task).tone}>{taskProgress(task).label}</Badge></span></button>
          </li>)}</ul> : <p className={styles.owner}>Tidak ada tugas terjadwal pada tanggal ini.</p>}
        </div> : <>
        {monthAgenda.length ? <div className={styles.agendaGroups}>{monthAgenda.map(([day, entries]) => <section key={day} className={styles.dateGroup} data-agenda-date={day} data-selected={day === selectedDay || undefined}>
          <header><h3><time dateTime={day}>{new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(day + "T00:00:00Z"))}</time></h3>{day === today && <span className={styles.todayText}>Hari ini</span>}</header>
          <ul>{entries.map(task => {
          const status = taskProgress(task);
          return <li key={task.id}><button type="button" className={styles.task} onClick={event => selectTask(task, event.currentTarget)}>
              <span className={styles.taskHeading}><strong>{task.title}</strong><ChevronRight size={16} aria-hidden="true" /></span>
              <span className={styles.owner}>{task.assignments.map(assignment => names[assignment.memberId] ?? "Anggota").join(", ") || "Belum ada penanggung jawab"}</span>
              <div className={styles.taskFooter}><span className={styles.time}><Clock3 size={14} aria-hidden="true" /><time dateTime={`${task.dueDate}T${task.dueTime ?? "17:00"}:00+07:00`}>{task.dueTime ?? "17:00"} WIB</time></span>
              <div className={styles.statuses}><Badge tone={status.tone}>{status.label}</Badge>{isLate(task) && <Badge tone="crit">Lewat tenggat</Badge>}</div>
              </div>
            </button>
          </li>;
        })}</ul></section>)}</div> : <div className={styles.empty}><CalendarCheck2 size={28} aria-hidden="true" /><h3>Belum ada tenggat bulan ini</h3><p>{!tasks.length ? "Tugas akan muncul di kalender setelah memiliki tenggat." : "Pindah bulan untuk melihat tenggat tugas lainnya."}</p>
          {nearest && <button type="button" className="button secondary" onClick={() => onSelectDay(nearest)}>Lihat bulan dengan tugas</button>}
        </div>}</> }
      </section>
    </div>
  </section>;
}
