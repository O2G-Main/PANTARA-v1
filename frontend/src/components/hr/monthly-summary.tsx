import Link from "next/link";
import { ArrowDownRight } from "lucide-react";
import { SectionTitle } from "@/components/app/parts";
import { completedOnTime } from "@/lib/hr/follow-up";
import type { ReviewRows } from "@/lib/hr/division-report";
import type { Member, Task } from "@/lib/demo/types";
import { ReviewDonut } from "./division-charts";
import { TaskEvidence } from "./division-evidence";
import { CountUp } from "./count-up";
import styles from "./monthly-summary.module.css";

export function MonthlySummary({ rows, members, tasks, status, segment, href }: {
  rows: ReviewRows; members: Member[]; tasks: Task[]; status: string; segment: string;
  href: (patch: Record<string, string>) => string;
}) {
  const ontime = tasks.filter(completedOnTime).length;
  const parts = [
    { key: "ontime", label: "Tepat waktu", count: ontime },
    { key: "late", label: "Terlambat", count: tasks.length - ontime },
  ];
  const showingEvidence = ["all", "ontime", "late"].includes(segment);
  const evidenceHref = (key: string) => href({ segment: key || "all" }) + "#bukti-tugas";
  return <>
    <div className="hr-overview-grid spaced">
      <ReviewDonut rows={rows} active={status} href={key => href({ status: key === status ? "" : key, segment: "" })} />
      <section className="card">
        <SectionTitle title="Ketepatan waktu" subtitle="Tugas selesai dalam cakupan anggota terpilih" />
        <p className={styles.total}><CountUp value={tasks.length} /> <span>tugas selesai</span></p>
        {tasks.length ? <>
          <div aria-hidden="true" className={styles.track}>{parts.map(part => <span key={part.key} data-part={part.key} style={{ width: part.count / tasks.length * 100 + "%" }} />)}</div>
          <div className={styles.legend}>{parts.map(part => <Link key={part.key} href={evidenceHref(part.key)}><i data-part={part.key} />{part.label} <b>{part.count}</b></Link>)}</div>
          <Link className="text-link" href={showingEvidence ? href({ segment: "" }) : evidenceHref("all")}>
            {showingEvidence ? "Tutup bukti tugas" : "Lihat bukti tugas"} <ArrowDownRight size={15} />
          </Link>
        </> : <p className="muted">Belum ada tugas selesai pada bulan ini.</p>}
      </section>
    </div>
    {showingEvidence && <div className="spaced"><TaskEvidence tasks={tasks} members={members} segment={segment === "all" ? "" : segment} href={evidenceHref} /></div>}
  </>;
}
