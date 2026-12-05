"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronRight, FileText, MessageSquare } from "lucide-react";
import { Choice } from "@/components/hr/filter-combobox";
import { TaskDiscussion } from "@/components/tugas/task-discussion";
import { activityDay } from "@/lib/hub-presentation";
import type { hubActivity } from "@/lib/demo/hub";
import type { Task } from "@/lib/demo/types";
import { date, time } from "@/lib/format";
import styles from "./hub-feed.module.css";

type Events = ReturnType<typeof hubActivity>;
export function HubActivity({ events, tasks, kind, onKindChange }: {
  events: Events; tasks: Task[]; kind: string; onKindChange: (kind: string) => void;
}) {
  const params = useSearchParams();
  const [limit, setLimit] = useState(15);
  const [selected, setSelected] = useState("");
  const origin = useRef<HTMLButtonElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const scroll = useRef(0);
  const picked = tasks.find(task => task.id === selected);
  const selectedId = picked?.id;
  useLayoutEffect(() => {
    if (selectedId) heading.current?.focus();
    else if (origin.current) {
      origin.current.focus({preventScroll:true});
      const body = origin.current.closest(".modal-body");
      if (body) body.scrollTop = scroll.current;
    }
  }, [selectedId]);
  const days = Map.groupBy(events.slice(0, limit), event => activityDay(event.at));
  return <>
    <div hidden={!!picked}><div className={styles.feed}>
      <Choice label="Jenis aktivitas" choices={{"": "Semua aktivitas", baru: "Tugas baru", penugasan: "Penugasan", progres: "Progres", komentar: "Komentar"}} value={kind} onChange={onKindChange}/>
      {Array.from(days, ([day, entries]) => <section className={styles.day} key={day}><h3>{date(day)}</h3>
        {entries.map(event => {
          const content = <>{event.kind === "komentar" ? <MessageSquare size={17}/> : <FileText size={17}/>}<span className={styles.taskSummary}><strong>{event.title}</strong><span>{time(event.at)} WIB · {event.label}</span></span><ChevronRight size={15}/></>;
          return event.kind === "komentar" ? <button className={styles.taskTrigger} key={event.id} onClick={e => {
            origin.current = e.currentTarget;
            scroll.current = e.currentTarget.closest(".modal-body")?.scrollTop ?? 0;
            setSelected(event.taskId);
          }}>{content}</button> : <Link className={styles.taskTrigger} key={event.id} href={event.href + "?returnTo=" + encodeURIComponent("/hub?" + params.toString())}>{content}</Link>;
        })}</section>)}
      {!events.length && <p>{kind ? "Belum ada aktivitas untuk jenis ini." : "Belum ada aktivitas tugas."}</p>}
      {limit < events.length && <button className="button secondary" onClick={() => setLimit(limit + 15)}>Tampilkan lebih banyak</button>}
    </div></div>
    {picked && <><button className="button secondary" onClick={() => setSelected("")}>Kembali ke aktivitas</button>
      <h3 className="spaced" ref={heading} tabIndex={-1}>{picked.title}</h3><TaskDiscussion task={picked} newestFirst/></>}
  </>;
}
