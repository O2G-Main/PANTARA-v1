import { projectSummary } from "@/lib/project-summary";
import type { Task } from "@/lib/demo/types";

export function ProjectStatus({ tasks, today }: { tasks: Task[]; today: string }) {
  const summary = projectSummary(tasks, today);
  if (!summary.total) return <p className="muted small">Belum ada tugas. Mulai dengan menambahkan pekerjaan pertama.</p>;
  return <p className="muted small">
    <span>{summary.completed} dari {summary.total} tugas selesai</span>{" · "}
    <span>{summary.unassigned} belum dibagikan</span>
    {summary.blocked > 0 && <span className="warn-text"> · {summary.blocked} terhambat</span>}
    {summary.overdue > 0 && <span className="crit-text"> · {summary.overdue} lewat tenggat</span>}
    {summary.drafts > 0 && <span> · {summary.drafts} draf</span>}
  </p>;
}
