import type { ReactNode } from "react";
import { Person, SectionTitle } from "@/components/app/parts";
import type { Member, PerformanceReview, Task } from "@/lib/demo/types";
import { monthName } from "@/lib/hr/overview";
import { reviewScore } from "@/lib/hr/performance";
import { completedOnTime } from "@/lib/hr/follow-up";
import { monthsEnding } from "@/lib/hr/trend";
import { updateQuery } from "@/lib/hr/query";
import { ScoreTrend } from "./score-trend";
import { shortDate, percent } from "@/lib/format";

function points(value: number | null) {
  return value === null ? "Belum lengkap" : percent(value / 100);
}

function Trend({ month, reviews }: { month: string; reviews: PerformanceReview[] }) {
  const latest = new Map(reviews.map(review => [review.period, review]));
  const series = monthsEnding(month).map(period => {
    const review = latest.get(period);
    const score = review ? reviewScore(review).total : null;
    return { period, review, score };
  });

  const points = series.map(({ period, score, review }, index) => {
    const previous = series[index - 1]?.score;
    const change = score != null && previous != null ? Math.round(score) - Math.round(previous) : null;
    return {
      period, score,
      detail: <>
        {review ? <p>Dinilai oleh {review.author}.{score === null && " Masih ada komponen penilaian yang belum lengkap."}</p> : <p>Penilaian bulan ini belum tercatat.</p>}
        {change !== null && <p>{change === 0 ? "Skor sama dengan bulan sebelumnya." : (change > 0 ? "Naik " : "Turun ") + Math.abs(change) + " poin persentase dari bulan sebelumnya."}</p>}
        {period !== month && <button className="text-link" type="button" onClick={() => updateQuery({ month: period }, true)}>Buka rincian {monthName(period)}</button>}
      </>,
    };
  });

  return <section className="card spaced">
    <SectionTitle title="Tren skor individu" subtitle={monthName(series[0].period) + " sampai " + monthName(month)} />
    <ScoreTrend key={month} label="Skor individu selama enam bulan" points={points} />
  </section>;
}

export function PerformanceDetail({ member, month, reviews, tasks, followUp }: { member: Member; month: string; reviews: PerformanceReview[]; tasks: Task[]; followUp?: ReactNode }) {
  const ownReviews = reviews.filter(review => review.memberId === member.id);
  const review = ownReviews.filter(item => item.period === month).at(-1);
  const result = review && reviewScore(review);
  const criteriaWeight = review?.criteria.reduce((sum, criterion) => sum + criterion.weight, 0) ?? 0;
  const finished = tasks.filter(task => task.status === "selesai" && task.assignments.some(a => a.memberId === member.id));
  const monthly = finished.filter(task => task.completedAt?.startsWith(month));
  const undated = finished.filter(task => !task.completedAt).length;
  return <>
    <section className="card spaced"><Person member={member} /><p className="muted">{[member.division, member.team].filter(Boolean).join(" · ") || "Penempatan belum diisi"}</p>
      <SectionTitle title={result ? result.total === null ? "Data belum lengkap" : points(result.total) : "Belum dinilai"} subtitle={"Hasil penilaian · " + monthName(month)} />
      {review && result && <><div className="hr-overview-grid spaced"><div className="hr-score-card"><h3>Penilaian dari riwayat tugas</h3><p>{points(review.automaticScore)} · Bobot {review.automaticWeight}%</p>
        {review.automaticScore !== null && <progress aria-label="Persentase penilaian dari riwayat tugas" value={review.automaticScore} max={100} />}<p>Ketepatan waktu · {review.onTimeScore === null ? "Belum lengkap" : Math.round(review.onTimeScore) + "%"}</p><p>Kualitas · {points(review.qualityScore)}</p></div>
        <div className="hr-score-card"><h3>Penilaian manajer</h3><p>{points(result.manual)} · Bobot {100 - review.automaticWeight}%</p>
        {result.manual !== null && <progress aria-label="Penilaian manajer" value={result.manual} max={100} />}{review.criteria.map(item => <p key={item.id}>{item.name} · {points(item.score)} · porsi {percent(criteriaWeight ? item.weight / criteriaWeight : 0)}</p>)}</div></div>
      </>}
    </section>
    <section className="card spaced"><SectionTitle title="Tugas pendukung" subtitle={monthName(month) + " · berdasarkan tanggal selesai"} />
      {undated > 0 && <p className="muted">{undated} tugas selesai belum memiliki tanggal sehingga bulannya belum diketahui.</p>}
      {monthly.length ? <><p>{monthly.filter(completedOnTime).length} dari {monthly.length} tugas selesai tepat waktu. {monthly.filter(task => task.qualityScore != null).length} dari {monthly.length} tugas memiliki nilai kualitas.</p>
      <div className="table-scroll stack-table"><table><thead><tr><th>Tugas</th><th>Tenggat</th><th>Selesai</th><th>Kualitas</th></tr></thead><tbody>{monthly.map(task => <tr key={task.id}><td>{task.title}</td><td data-label="Tenggat">{shortDate(task.dueDate)}</td><td data-label="Selesai">{shortDate(task.completedAt!)}</td><td data-label="Kualitas">{task.qualityScore == null ? "Belum diisi" : percent(task.qualityScore / 100)}</td></tr>)}</tbody></table></div></> : <p>Belum ada tugas dengan tanggal selesai pada bulan ini.</p>}
    </section>
    {followUp}
    <Trend month={month} reviews={ownReviews} />
    {review && <section className="card spaced">
      <SectionTitle title="Catatan manajer" subtitle={review.author} />
      <p>{review.note || "Belum ada catatan."}</p>
    </section>}
  </>;
}
