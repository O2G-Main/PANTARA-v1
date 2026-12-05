import Link from "next/link";
import { useId, useState } from "react";
import { SectionTitle } from "@/components/app/parts";
import type { Member, PerformanceReview } from "@/lib/demo/types";
import { monthlyResults, monthName } from "@/lib/hr/overview";
import { monthsEnding } from "@/lib/hr/trend";
import styles from "./dashboard.module.css";

export function ReviewCoverageHistory({ members, reviews, month, endMonth, onMonthChange }: {
  members: Member[];
  reviews: PerformanceReview[];
  month: string;
  endMonth: string;
  onMonthChange: (month: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const chartId = useId();
  const points = monthsEnding(endMonth).map(period => {
    const rows = monthlyResults(members, reviews, period);
    return {
      period,
      recorded: rows.some(row => row.review),
      complete: rows.filter(row => row.status === "complete").length,
    };
  });

  return <section className="card">
    <SectionTitle title="Cakupan penilaian 6 bulan" subtitle="Penilaian lengkap berdasarkan anggota yang terdaftar saat ini." />
    <button className={`button secondary ${styles.mobileTrendToggle}`} type="button" aria-expanded={expanded} aria-controls={chartId}
      onClick={() => setExpanded(value => !value)}>{expanded ? "Tutup tren enam bulan" : "Buka tren enam bulan"}</button>
    <div id={chartId} className={styles.mobileTrendContent} data-expanded={expanded}>
    {!points.some(point => point.recorded) ? <p className="muted">Belum ada penilaian tercatat dalam enam bulan ini.</p> : <>
      <div className={styles.historyChart}>
        <div className={styles.historyAxis} aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
        <ul className={styles.historyMonths}>
          {points.map(({ period, recorded, complete }) => {
            const percent = complete * 100 / members.length;
            const explanation = recorded ? `${complete} dari ${members.length} anggota lengkap` : "belum ada penilaian tercatat";
            return <li key={period}>
              <button type="button" className={styles.historyMonth} aria-pressed={period === month}
                aria-label={`${monthName(period)}, ${explanation}`} onClick={() => onMonthChange(period)}>
                <span className={styles.historyValue}>{recorded ? Math.round(percent) + "%" : "—"}</span>
                <span className={styles.historyTrack} aria-hidden="true">
                  {recorded && <span style={{ height: `${percent}%` }} />}
                </span>
                <span>{monthName(period).split(" ")[0].slice(0, 3)}</span>
              </button>
            </li>;
          })}
        </ul>
      </div>
      <p className="small muted">Pilih bulan untuk memperbarui ringkasan penilaian. Tanda — berarti belum ada penilaian tercatat.</p>
    </>}
    </div>
  </section>;
}

export function DivisionComposition({ members }: { members: Member[] }) {
  const groups = new Map<string, { employees: number; freelancers: number }>();
  for (const member of members) {
    const name = member.division?.trim() || "";
    const entry = groups.get(name) ?? { employees: 0, freelancers: 0 };
    if (member.employmentType === "freelancer") entry.freelancers++;
    else entry.employees++;
    groups.set(name, entry);
  }
  const divisions = [...groups].map(([name, count]) => ({
    id: "division:" + name, name, other: false, ...count, total: count.employees + count.freelancers,
  })).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "id"));
  const visible = divisions.slice(0, divisions.length > 6 ? 5 : 6);
  const other = divisions.slice(visible.length);
  if (other.length) {
    visible.push({
      id: "other", other: true,
      name: `${other.length} kelompok lainnya`,
      employees: other.reduce((sum, row) => sum + row.employees, 0),
      freelancers: other.reduce((sum, row) => sum + row.freelancers, 0),
      total: other.reduce((sum, row) => sum + row.total, 0),
    });
  }
  const scale = Math.max(1, ...visible.map(row => row.total));

  return <section className="card">
    <SectionTitle title="Komposisi anggota per divisi"
      subtitle={members.length ? `${members.length} anggota · ${groups.size - Number(groups.has(""))} divisi terisi` : "Komposisi muncul setelah anggota ditambahkan."}
      action={<Link className="text-link" href="/hr/tim">Buka tim &amp; divisi</Link>} />
    {divisions.length > 0 && <>
      <div className={styles.divisionLegend} aria-hidden="true"><span>Karyawan</span><span>Freelancer</span></div>
      <ul className={styles.divisionList}>{visible.map(({ id, name, employees, freelancers, total, other }) => (
        <li key={id}>
          <div className={styles.divisionLabel}>
            <Link className="text-link" href={other ? "/hr/tim" : "/hr/tim?division=" + encodeURIComponent(name)}>{name || "Belum masuk divisi"}</Link><span className="small muted">{total} anggota</span>
          </div>
          <div className={styles.divisionTrack} aria-hidden="true">
            <span style={{ width: `${employees / scale * 100}%` }} />
            <span style={{ width: `${freelancers / scale * 100}%` }} />
          </div>
          <p className="small muted">{employees} karyawan · {freelancers} freelancer</p>
        </li>
      ))}</ul>
    </>}
  </section>;
}
