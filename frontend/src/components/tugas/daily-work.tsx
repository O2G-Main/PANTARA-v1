"use client";
import Link from "next/link";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { deadlineAt, replanRisks } from "@/lib/engine/capacity";
import { capacityBreakdown } from "@/lib/engine/work-capacity";
import { allocatedHours } from "@/lib/engine/score";

export function DailyWork() {
  const { tasks, members, now, today, settings } = useDemo();
  const account = useSession();
  const mine = account?.memberId;
  const active = tasks.filter(task => task.status !== "selesai" && task.status !== "draf" && (!mine || task.assignments.some(a => a.memberId === mine)));
  const sorted = [...active].sort((a, b) => deadlineAt(a) - deadlineAt(b));
  const overdue = sorted.filter(task => deadlineAt(task) < Date.parse(now));
  const due = sorted.filter(task => task.dueDate === today && !overdue.includes(task));
  const risks = mine ? [] : replanRisks(tasks, members, today);
  const groups = mine
    ? [{ label: "Tenggat terlewat", items: overdue }, { label: "Hari ini", items: due }, { label: "Berikutnya", items: sorted.filter(task => !overdue.includes(task) && !due.includes(task)) }]
    : [{ label: "Belum ada PIC", items: active.filter(task => !task.assignments.length) }, { label: "Terhambat", items: active.filter(task => task.workStage === "blocked") }, { label: "Tambahan jam menunggu", items: active.filter(task => task.extraTime?.status === "menunggu") }, { label: "Risiko kapasitas", items: [...new Map(risks.map(risk => [risk.task.id, risk.task])).values()] }];
  const member = members.find(member => member.id === mine);
  const capacity = member && capacityBreakdown(member, allocatedHours(member.id, tasks), settings.reserveRatio);
  return <section className="card spaced"><h2>{mine ? "Prioritas hari ini" : "Perlu keputusan"}</h2>
    {capacity && <p className="muted">{capacity.available} jam tersedia − {capacity.reserve} jam cadangan − {capacity.allocated} jam teralokasi = {capacity.ordinary} jam untuk tugas biasa.</p>}
    <div className="hr-overview-grid spaced">{groups.map(group => <section key={group.label}><h3>{group.label} · {group.items.length}</h3>{group.items.slice(0, 3).map(task => <p className="spaced" key={task.id}><Link className="inline-link" href={(mine ? "/saya/tugas/" : "/tugas/") + task.id}>{task.title}</Link>{task.proposal && <small> · Tawaran menunggu jawaban</small>}</p>)}{!group.items.length && <p className="muted">Tidak ada tugas.</p>}{group.items.length > 3 && <Link href={mine ? "/saya" : "/tugas"}>Lihat semua tugas</Link>}</section>)}</div>
  </section>;
}
