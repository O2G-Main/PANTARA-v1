import type { Task } from "./demo/types";
import { WORK_STAGES, workStage } from "./demo/workflow";

export function taskProgress(task: Task): { label: string; tone: "neutral" | "warn" | "ok" } {
  if (task.status === "draf") return { label: "Draf", tone: "neutral" };
  if (task.status === "belum") return { label: "Belum dibagikan", tone: "warn" };
  if (task.status === "menunggu") return { label: "Menunggu jawaban", tone: "warn" };
  const stage = workStage(task);
  return { label: WORK_STAGES[stage], tone: stage === "blocked" || stage === "review" ? "warn" : stage === "done" || stage === "doing" ? "ok" : "neutral" };
}
