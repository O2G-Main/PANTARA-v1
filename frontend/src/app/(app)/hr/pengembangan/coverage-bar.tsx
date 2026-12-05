import { developmentCoverage } from "@/lib/hr/development-cycle";
import styles from "./development.module.css";

type Coverage = ReturnType<typeof developmentCoverage>;

export function CoverageBar({ target, coverage, compact }: { target: number; coverage?: Coverage; compact?: boolean }) {
  if (!coverage) return <span className={styles.coverage}>
    <strong>Target {target} anggota</strong>
    <span className={styles.unrecorded} aria-hidden="true" />
    <small>Cakupan awal belum tercatat</small>
  </span>;

  const remaining = Math.max(0, target - coverage.total);
  const segments = [
    { label: "Cakupan awal", value: coverage.baseline, color: "var(--color-primary)" },
    { label: "Tambahan tervalidasi", value: coverage.contributions, color: "var(--color-status-ok)" },
    { label: "Masih dibutuhkan", value: remaining, color: "var(--color-border)" },
  ];
  return <span className={styles.coverage}>
    <strong>{coverage.total} dari {target} anggota</strong>
    <span className={styles.track} aria-hidden="true">
      {segments.filter(segment => segment.value > 0).map(segment =>
        <i key={segment.label} style={{ flex: segment.value, background: segment.color }} />)}
    </span>
    {compact ? <small>{remaining ? remaining + " anggota masih dibutuhkan" : "Target tercapai"}</small> :
      <span className={styles.legend}>{segments.map(segment =>
        <span key={segment.label}><i style={{ background: segment.color }} />{segment.label} <b>{segment.value}</b></span>)}</span>}
  </span>;
}
