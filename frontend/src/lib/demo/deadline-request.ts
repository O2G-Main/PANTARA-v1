import type { Account } from "@/lib/session";
import { deadlineAt } from "@/lib/engine/capacity";
import type { Task } from "./types";

type Request = NonNullable<Task["deadlineRequests"]>[number];

export function canRequestDeadline(task: Task, account: Account | null): boolean {
  return (account?.role === "karyawan" || account?.role === "freelance") && !!account.memberId && task.assignments.some(a => a.memberId === account.memberId)
    && task.status === "berjalan" && task.workStage !== "review" && !task.deadlineRequests?.some(r => r.status === "menunggu");
}

function validDeadline(date: string, time: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
    && Number.isFinite(deadlineAt({ dueDate: date, dueTime: time }))
    && new Date(date + "T12:00:00Z").toISOString().slice(0, 10) === date;
}

export function requestDeadline(task: Task, account: Account | null, input: { id: string; dueDate: string; dueTime: string; reason: string }, at: string): Task {
  if (!canRequestDeadline(task, account)) throw new Error("Pengajuan hanya untuk tugasmu yang masih dikerjakan dan belum memiliki permintaan menunggu.");
  if (!validDeadline(input.dueDate, input.dueTime) || !Number.isFinite(Date.parse(at)) || deadlineAt(input) <= Math.max(deadlineAt(task), Date.parse(at))) throw new Error("Pilih tanggal dan jam setelah tenggat saat ini dan waktu sekarang (WIB).");
  if (input.reason.trim().length < 10) throw new Error("Tulis alasan minimal 10 karakter.");
  const request: Request = { ...input, reason: input.reason.trim(), memberId: account!.memberId!, requestedAt: at,
    previousDate: task.dueDate, previousTime: task.dueTime ?? "17:00", status: "menunggu" };
  return { ...task, deadlineRequests: [...(task.deadlineRequests ?? []), request],
    activity: [...(task.activity ?? []), { id: input.id, actor: account!.name, at, text: `Mengajukan perpanjangan tenggat ke ${input.dueDate} ${input.dueTime} WIB · ${request.reason}` }] };
}

export function decideDeadline(task: Task, account: Account | null, id: string, approve: boolean, response: string, at: string): Task {
  const request = task.deadlineRequests?.find(r => r.id === id);
  if (account?.role !== "manager" || !request || request.status !== "menunggu") throw new Error("Permintaan ini sudah diputuskan atau kamu tidak memiliki akses.");
  if (!approve && response.trim().length < 10) throw new Error("Tulis alasan penolakan minimal 10 karakter.");
  if (approve && (task.status !== "berjalan" || task.workStage === "review" || !task.assignments.some(a => a.memberId === request.memberId))) throw new Error("Tugas atau penanggung jawab sudah berubah. Tolak permintaan ini dan periksa kembali tugasnya.");
  if (approve && (task.dueDate !== request.previousDate || (task.dueTime ?? "17:00") !== request.previousTime || deadlineAt(request) <= Date.parse(at))) throw new Error("Tenggat sudah berubah atau tanggal usulan sudah lewat. Tolak permintaan dan minta usulan baru.");
  return { ...task, ...(approve ? { dueDate: request.dueDate, dueTime: request.dueTime } : {}),
    deadlineRequests: task.deadlineRequests!.map(r => r.id === id ? { ...r, status: approve ? "disetujui" : "ditolak", decidedAt: at, decidedBy: account.name, response: response.trim() || undefined } : r),
    activity: [...(task.activity ?? []), { id: id + "decision", actor: account.name, at, text: `${approve ? "Menyetujui" : "Menolak"} perpanjangan tenggat ke ${request.dueDate} ${request.dueTime} WIB${response.trim() ? " · " + response.trim() : ""}` }] };
}
