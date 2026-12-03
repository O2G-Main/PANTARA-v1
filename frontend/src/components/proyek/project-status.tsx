import { projectSummary } from "@/lib/project-summary";
import type { Task } from "@/lib/demo/types";
import styles from "./project-status.module.css";

export function ProjectStatus({ tasks, today }: { tasks: Task[]; today: string }) {
  const summary = projectSummary(tasks, today);
  if (!summary.total) return <p className="muted small">Belum ada tugas. Tambahkan tugas pertama untuk memulai.</p>;
  const review = tasks.filter(task => task.status !== "selesai" && task.workStage === "review").length;
  const signals = [
    { count: summary.blocked, text: "terhambat", tone: "crit" },
    { count: summary.overdue, text: "lewat tenggat", tone: "crit" },
    { count: review, text: "menunggu tinjauan", tone: "warn" },
    { count: summary.unassigned, text: "belum dibagikan", tone: "neutral" },
    { count: summary.drafts, text: "draf", tone: "neutral" },
  ].filter(signal => signal.count > 0);
  return <div className={styles.root}>
    <div className={styles.heading}><strong>{summary.completed} dari {summary.total} tugas selesai</strong><span>{Math.round(summary.completed / summary.total * 100)}%</span></div>
    <progress className="work-progress" aria-label="Kemajuan pekerjaan berdasarkan tugas selesai" max={summary.total} value={summary.completed} />
    {signals.length > 0 && <ul className={styles.signals} aria-label="Status tugas yang belum selesai">{signals.map(signal => <li key={signal.text} data-tone={signal.tone}><strong>{signal.count}</strong> {signal.text}</li>)}</ul>}
  </div>;
}
