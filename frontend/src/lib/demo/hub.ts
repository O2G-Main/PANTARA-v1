import type { Account } from "../session";
import type { Task, Decision } from "./types";
import { canReadMemberTask } from "./workflow";

export interface Announcement {
  id: string;
  title: string;
  body: string;
  author: string;
  email: string;
  at: string;
}

export function hubActivity(account: Account, tasks: Task[], decisions: Decision[]) {
  const manager = account.role === "manager";
  const entries: { taskId: string; id: string; kind: string; at: string; label: string; title: string; href: string }[] = [];
  for (const task of tasks) {
    if (!manager && (account.role === "hr" || !canReadMemberTask(task, account.memberId ?? ""))) continue;
    const href = (manager ? "/tugas/" : "/saya/tugas/") + task.id;
    function add(id: string, kind: string, at: string, label: string) {
      if (Number.isFinite(Date.parse(at))) entries.push({ taskId: task.id, id: task.id + "/" + id, kind, at, label, title: task.title, href });
    }
    add("created", "baru", task.createdAt, "Tugas dibuat");
    for (const decision of decisions) {
      if (decision.taskId === task.id && !decision.rejected && decision.memberIds.length) {
        add("decision/" + decision.id, "penugasan", decision.decidedAt, decision.offer ? "Tawaran dikirim" : "Penugasan dicatat");
      }
    }
    for (const [index, change] of (task.activity ?? []).entries()) add("progress/" + index + "/" + change.id, "progres", change.at, change.actor + " · " + change.text);
    for (const comment of task.comments ?? []) add("comment/" + comment.id, "komentar", comment.at, comment.author + " menambahkan komentar");
  }
  return entries.sort((a, b) => Date.parse(b.at) - Date.parse(a.at) || a.id.localeCompare(b.id));
}
