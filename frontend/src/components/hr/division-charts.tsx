import { percent } from "@/lib/format";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { SectionTitle } from "@/components/app/parts";
import type { Member, PerformanceReview } from "@/lib/demo/types";
import { divisionComparison, reviewCounts, type ReviewRows } from "@/lib/hr/division-report";
import { monthlyResults, statuses } from "@/lib/hr/overview";
import { monthsEnding } from "@/lib/hr/trend";
import { ScoreTrend } from "./score-trend";
import styles from "./division-report.module.css";

export type DetailHref = (key: string, patch?: Record<string, string>) => string;
const taskLabels = { ontime: "Tepat waktu", late: "Terlambat" };
const color = (key: string) => ({ "--data-color": "var(--report-" + key + ")" }) as CSSProperties;

export function ReviewDonut({ rows, href, active, action }: { rows: ReviewRows; href: (status: string) => string; active?: string; action?: ReactNode }) {
  const counts = reviewCounts(rows);
  const ratio = (n: number) => rows.length ? n / rows.length * 100 : 0;
  const complete = ratio(counts.complete);
  const partial = complete + ratio(counts.incomplete);
  return <section className={`card ${styles.surface}`}><SectionTitle title="Cakupan penilaian" subtitle={rows.length ? counts.complete + " dari " + rows.length + " anggota dinilai lengkap" : "Belum ada anggota untuk dinilai."} action={action} />
    <div className={styles.donutRow}>
      <div className={styles.donut} aria-hidden="true" style={{ background: rows.length ?
        `conic-gradient(var(--report-complete) ${complete}%, var(--report-incomplete) 0 ${partial}%, var(--report-pending) 0)` : "var(--color-surface-muted)" }}>
        <div><b>{rows.length ? Math.round(complete) + "%" : "—"}</b><small>lengkap</small></div>
      </div>
      <ul className={styles.donutLegend}>{(Object.keys(statuses) as (keyof typeof statuses)[]).map(key => {
        const content = <><i style={color(key)} />{statuses[key]}<b>{counts[key]}</b></>;
        return <li key={key}>{counts[key] ? <Link href={href(key)} aria-current={key === active ? "true" : undefined} aria-label={`Lihat ${counts[key]} anggota dengan status ${statuses[key]}`}>{content}</Link> : <span>{content}</span>}</li>;
      })}</ul>
    </div>
  </section>;
}

export function DivisionTrend({ people, reviews, month, memberHref }: {
  people: Member[]; reviews: PerformanceReview[]; month: string; memberHref: (id: string, period: string) => string;
}) {
  const points = monthsEnding(month).map(period => {
    const scored = monthlyResults(people, reviews, period).flatMap(({ member, score }) =>
      score === null ? [] : [{ member, score }]);
    return {
      period,
      score: scored.length ? scored.reduce((sum, row) => sum + row.score, 0) / scored.length : null,
      detail: <>
        <span>{scored.length} dari {people.length} anggota memiliki skor lengkap bulan ini.</span>
        {scored.length > 0 && <details className={styles.contributors} key={period}>
          <summary>Lihat skor penyusun rata-rata</summary>
          <ul>{scored.map(({ member, score }) => <li key={member.id}><Link href={memberHref(member.id, period)}>
            {member.name} <strong>{percent(score / 100)}</strong>
          </Link></li>)}</ul>
        </details>}
      </>,
    };
  });
  return <section className="card"><SectionTitle title="Tren skor rata-rata" subtitle="Enam bulan · mengikuti daftar anggota, penempatan, dan filter saat ini" />
    <ScoreTrend key={month} label="Tren skor rata-rata per bulan" points={points} />
  </section>;
}

export function DivisionComparison({ groups, href, metric, total }: {
  groups: ReturnType<typeof divisionComparison>; href: DetailHref; metric: "reviews" | "tasks"; total: number;
}) {
  const isReview = metric === "reviews";
  const unit = isReview ? "anggota" : "tugas";
  const labels = isReview ? statuses : taskLabels;
  const counts = groups.map(group => Object.entries(group[metric]));
  const totals = counts.map(parts => parts.reduce((n, [, value]) => n + value, 0));
  const max = Math.max(1, ...totals);
  const section = isReview ? "members" : "summary";
  const detail = (key: string, segment: string) => href(key, { teamKey: "", section, segment }) + (isReview ? "#anggota-divisi" : "#bukti-tugas");
  return <section className="card">
    <SectionTitle title={isReview ? "Status penilaian per divisi" : "Penyelesaian tugas per divisi"} subtitle={isReview ? total + " anggota dalam " + groups.length + " divisi" : total + " tugas unik berdasarkan tanggal selesai"} />
    <div className={styles.legend}>{Object.entries(labels).map(([key, label]) => <span key={key}><i style={color(key)} />{label}</span>)}</div>
    <div className={styles.bars}>{groups.map((group, index) => <div key={group.key}>
      <Link className={styles.barTitle} href={detail(group.key, "")}><strong>{group.label}</strong><span>{totals[index]} {unit} <ArrowUpRight size={13} aria-hidden="true" /></span></Link>
      <div className={styles.track}>
        {counts[index].filter(([, value]) => value > 0).map(([key, value]) => {
          const name = Object.entries(labels).find(([code]) => code === key)?.[1];
          const description = `${group.label}, ${value} ${unit} · ${name}`;
          return <Link key={key} href={detail(group.key, key)} aria-label={description} title={description}
            className={styles.barSegment} style={{ ...color(key), width: (value * 100 / max) + "%" }}><span>{value}</span></Link>;
        })}
      </div>
    </div>)}</div>
    {!isReview && totals.reduce((sum, value) => sum + value, 0) > total &&
      <p className={styles.note}>Tugas lintas divisi muncul sekali pada setiap divisi yang terlibat.</p>}
  </section>;
}
