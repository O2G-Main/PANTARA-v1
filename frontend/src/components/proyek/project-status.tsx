import { projectSummary } from "@/lib/project-summary";
import type { Task } from "@/lib/demo/types";

export function ProjectStatus({ tasks, today }: { tasks: Task[]; today: string }) {
  const summary = projectSummary(tasks, today);
  if (!summary.total) return <p className="muted small">Belum ada tugas. Mulai dengan menambahkan pekerjaan pertama.</p>;
  const review = tasks.filter(task => task.status !== "selesai" && task.workStage === "review").length;
  return <div className="work-summary"><progress className="work-progress" aria-label="Kemajuan pekerjaan berdasarkan tugas selesai" max={summary.total} value={summary.completed} /><p className="muted small">
    <span>{summary.completed} dari {summary.total} tugas selesai</span>{" · "}
    <span>{summary.unassigned} belum dibagikan</span>
    {summary.blocked > 0 && <span className="warn-text"> · {summary.blocked} terhambat</span>}
    {summary.overdue > 0 && <span className="crit-text"> · {summary.overdue} lewat tenggat</span>}
    {summary.drafts > 0 && <span> · {summary.drafts} draf</span>}
    {review > 0 && <span className="warn-text"> · {review} perlu ditinjau</span>}
  </p></div>;
}
