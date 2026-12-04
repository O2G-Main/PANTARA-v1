import Link from "next/link";
import { developmentStatuses } from "@/lib/hr/development-cycle";
import styles from "./development.module.css";

export const planLabels = {
  none: "Belum ada rencana", ...developmentStatuses, stale: "Perlu ditinjau", unknown: "Progres belum tersedia",
};
export type PlanStatus = keyof typeof planLabels;
const colors: Record<PlanStatus, string> = {
  none: "--color-border", draft: "--color-on-surface-muted", active: "--color-accent-fill",
  review: "--color-status-warn-fill", returned: "--color-status-crit", validated: "--color-status-ok",
  agreement: "--color-status-warn-fill", manager: "--color-status-warn",
  stale: "--color-status-warn", unknown: "--color-neutral-fill",
};

function point(fraction: number) {
  const angle = (fraction * 2 - 0.5) * Math.PI;
  return [50 + 40 * Math.cos(angle), 50 + 40 * Math.sin(angle)].join(" ");
}

export function StatusRing({ statuses, selected, href }: {
  statuses: PlanStatus[]; selected?: PlanStatus; href: (status: PlanStatus | null) => string;
}) {
  const counts = new Map<PlanStatus, number>();
  for (const status of statuses) counts.set(status, (counts.get(status) ?? 0) + 1);
  let offset = 0;
  const segments = (Object.keys(planLabels) as PlanStatus[]).flatMap(status => {
    const count = counts.get(status) ?? 0;
    if (!count) return [];
    const start = offset;
    offset += count / statuses.length;
    return [{ status, count, color: "var(" + colors[status] + ")",
      arc: `M ${point(start)} A 40 40 0 ${count * 2 > statuses.length ? 1 : 0} 1 ${point(offset)}` }];
  });
  return <div className={styles.statusChart}>
    <div className={styles.ring}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="40" fill="none" stroke="var(--color-surface-muted)" strokeWidth="12" />
        {segments.map(({ status, count, color, arc }) =>
          <Link key={status} href={href(status)} scroll={false} tabIndex={-1}>
            {count === statuses.length
              ? <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="12" />
              : <path d={arc} fill="none" stroke={color} strokeWidth="12" />}
          </Link>)}
      </svg>
      <span><b>{statuses.length}</b>anggota</span>
    </div>
    <div className={styles.statusLegend} aria-label="Filter status rencana">
      {segments.map(({ status, count, color }) =>
        <Link key={status} href={href(status)} scroll={false} aria-current={selected === status ? "true" : undefined}>
          <i style={{ background: color }} />{planLabels[status]} <b>{count}</b>
        </Link>)}
      {selected && <Link href={href(null)} scroll={false} className="text-link">Hapus filter status</Link>}
    </div>
  </div>;
}
