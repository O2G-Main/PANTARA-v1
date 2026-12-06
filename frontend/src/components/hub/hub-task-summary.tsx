import { CanvasProjectLink } from "@/components/canvas/project-link";
import { CalendarDays, ClipboardCheck, UserRound } from "lucide-react";
import { PriorityBadge } from "@/components/app/parts";
import { useDemo } from "@/lib/demo/store";
import type { Task } from "@/lib/demo/types";
import { workStage, WORK_STAGES } from "@/lib/demo/workflow";
import { deadlineAt } from "@/lib/engine/capacity";
import { shortDate } from "@/lib/format";
import styles from "./department-hub.module.css";

export function HubTaskSummary({ task, detailed }: { task: Task; detailed: boolean }) {
  const { memberById, now } = useDemo();
  const steps = task.checklist ?? [];
  const done = steps.filter(step => step.done).length;
  const late = task.status !== "selesai" && Date.parse(now) > deadlineAt(task);
  return <section className={styles.summary} aria-label="Ringkasan tugas">
    <div className={styles.status}><strong>{WORK_STAGES[workStage(task)]}</strong><PriorityBadge priority={task.priority}/></div>
    <dl className={styles.taskFacts}>
      <div><dt><UserRound size={16}/>Penanggung jawab</dt><dd>{task.assignments.length ? task.assignments.map(a => {
        const member = memberById(a.memberId);
        return <span key={a.memberId}>{member && <b aria-hidden="true">{member.initials}</b>}{member?.name ?? a.memberId}</span>;
      }) : "Belum dibagikan"}</dd></div>
      <div><dt><CalendarDays size={16}/>Tenggat</dt><dd>{shortDate(task.dueDate)} · {task.dueTime ?? "17:00"} WIB</dd>{late && <small className="warn-text">Terlambat</small>}</div>
    </dl>
    {task.proposal ? <p className="work-note">Menunggu jawaban freelancer</p> : task.requiresReview && workStage(task) === "review" && <p className="work-note">Menunggu tinjauan manager</p>}
    {detailed && task.description && <div><strong>Deskripsi tugas</strong><p>{task.description}</p></div>}
    {steps.length > 0 && <div><label><ClipboardCheck size={16}/> Checklist · {done} dari {steps.length} selesai
      <progress max={steps.length} value={done}/></label>
      {detailed && <details><summary>Lihat checklist</summary><ul>{steps.map(step => <li key={step.id}>{step.done ? "Selesai" : "Terbuka"} · {step.text}</li>)}</ul></details>}</div>}
    {task.projectId && <CanvasProjectLink projectId={task.projectId}/>}
  </section>;
}
