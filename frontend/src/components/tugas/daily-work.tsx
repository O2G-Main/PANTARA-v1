"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ChevronUp, ClipboardList } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { deadlineAt, replanRisks } from "@/lib/engine/capacity";
import { capacityBreakdown } from "@/lib/engine/work-capacity";
import { allocatedHours } from "@/lib/engine/score";

export function DailyWork() {
  const { tasks, members, now, today, settings } = useDemo();
  const account = useSession();
  const [expanded, setExpanded] = useState<string[]>([]);
  const mine = account?.memberId;
  const active = tasks.filter(task => task.status !== "selesai" && task.status !== "draf" && (!mine || task.assignments.some(a => a.memberId === mine)));
  const sorted = [...active].sort((a, b) => deadlineAt(a) - deadlineAt(b));
  const overdue = sorted.filter(task => deadlineAt(task) < Date.parse(now));
  const due = sorted.filter(task => task.dueDate === today && !overdue.includes(task));
  const risks = mine ? [] : replanRisks(tasks, members, today);
  const groups = mine
    ? [{ label: "Tenggat terlewat", items: overdue }, { label: "Hari ini", items: due }, { label: "Berikutnya", items: sorted.filter(task => !overdue.includes(task) && !due.includes(task)) }]
    : [{ label: "Belum ada penanggung jawab", items: active.filter(task => !task.assignments.length) }, { label: "Terhambat", items: active.filter(task => task.workStage === "blocked") }, { label: "Tambahan jam menunggu", items: active.filter(task => task.extraTime?.status === "menunggu") }, { label: "Risiko kapasitas", items: [...new Map(risks.map(risk => [risk.task.id, risk.task])).values()] }];
  const member = members.find(member => member.id === mine);
  const visibleGroups = groups.filter(group => group.items.length > 0);
  const emptyGroups = groups.filter(group => group.items.length === 0);
  const capacity = member && capacityBreakdown(member, allocatedHours(member.id, tasks), settings.reserveRatio);
  return <section className="card spaced"><h2>{mine ? "Prioritas hari ini" : "Perlu keputusan"}</h2>
    {capacity && (member?.availableHours === null ? <p className="muted">Jam tersedia belum diisi. Hubungi HR untuk melengkapi ketersediaanmu.</p> : <p className="muted">{capacity.available} jam tersedia · {capacity.reserve} jam cadangan · {capacity.allocated} jam teralokasi · {capacity.ordinary} jam tersisa untuk tugas biasa.{capacity.allocated + capacity.reserve > capacity.available && <> {capacity.allocated + capacity.reserve - capacity.available} jam di atas kapasitas biasa.</>}</p>)}
    {!visibleGroups.length && <p className="muted spaced">Tidak ada tugas aktif yang perlu ditindaklanjuti.</p>}
    {visibleGroups.length > 0 && <div className="daily-decision-grid">{visibleGroups.map(group => {
      const isExpanded = expanded.includes(group.label);
      return <section key={group.label} className="daily-decision-card">
        <header className="daily-decision-heading">
          <span className="daily-decision-icon" aria-hidden="true"><ClipboardList size={18} /></span>
          <h3>{group.label}</h3>
          <span className="daily-decision-count" aria-label={group.items.length + " tugas"}>{group.items.length}</span>
        </header>
        <ul className="daily-decision-list">{group.items.slice(0, isExpanded ? undefined : 3).map(task => <li key={task.id}>
          <Link href={(mine ? "/saya/tugas/" : "/tugas/") + task.id} className="daily-decision-task">
            <span><strong>{task.title}</strong>{task.proposal && <small>Tawaran menunggu jawaban</small>}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </li>)}</ul>
        {group.items.length > 3 && <button type="button" className="button secondary daily-decision-more" aria-expanded={isExpanded} onClick={() => setExpanded(isExpanded ? expanded.filter(label => label !== group.label) : [...expanded, group.label])}>
          {isExpanded ? "Tampilkan lebih sedikit" : "Lihat semua " + group.items.length + " tugas"}
          {isExpanded ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </button>}
      </section>;
    })}</div>}
    {visibleGroups.length > 0 && emptyGroups.length > 0 && <p className="small muted spaced">Tidak ada tugas pada kategori {emptyGroups.map(group => group.label.toLowerCase()).join(" dan ")}.</p>}
  </section>;
}
