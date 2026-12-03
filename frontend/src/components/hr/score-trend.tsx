"use client";

import { useId, useState, type ReactNode } from "react";
import { percent } from "@/lib/format";
import { monthName } from "@/lib/hr/overview";
import styles from "./score-trend.module.css";

interface MonthPoint {
  period: string;
  score: number | null;
  detail: ReactNode;
}

export function ScoreTrend({ points, label }: { points: MonthPoint[]; label: string }) {
  const [period, setPeriod] = useState("");
  const detailId = useId();
  const selected = points.find(point => point.period === period) ?? points.at(-1);
  if (!selected) return null;

  const completedMonths = points.filter(point => point.score !== null).length;
  const columnWidth = 100 / points.length;
  return <figure className={styles.figure} aria-label={label}>
    {!completedMonths && <p className={styles.empty}>Belum ada skor lengkap dalam rentang ini.</p>}
    <div className={styles.chart}>
      <div className={styles.axis} aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div>
      <div className={styles.plot}>
        <svg className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[0, 50, 100].map(tick => <line key={tick} x1="0" x2="100" y1={tick} y2={tick} className={styles.gridline} />)}
          {points.map(({ period, score }, index) => {
            const previous = points[index - 1]?.score;
            if (score === null || previous == null) return null;
            return <line key={period} x1={(index - 0.5) * columnWidth} x2={(index + 0.5) * columnWidth} y1={100 - previous} y2={100 - score} className={styles.segment} />;
          })}
        </svg>
        <div className={styles.months} role="group" aria-label="Pilih bulan untuk melihat rincian">
          {points.map(({ period, score }) => {
            const active = period === selected.period;
            const name = monthName(period);
            return <button type="button" key={period}
              className={styles.month}
              aria-label={name + (score === null ? ", belum ada skor lengkap" : ", hasil penilaian " + percent(score / 100))}
              aria-pressed={active} aria-controls={detailId} onClick={() => setPeriod(period)}>
              <span className={styles.markerArea} aria-hidden="true">
                {score !== null && <span className={styles.dot} style={{ top: (100 - score) + "%" }} />}
              </span>
              <span className={styles.monthName}>{name.slice(0, 3)}</span>
            </button>;
          })}
        </div>
      </div>
    </div>
    <figcaption className={styles.detail} id={detailId}>
      <div className={styles.value} aria-live="polite" aria-atomic="true"><strong>{monthName(selected.period)}</strong>
        <span>{selected.score === null ? "Belum ada skor lengkap" : percent(selected.score / 100)}</span>
      </div>
      {selected.detail}
    </figcaption>
  </figure>;
}
