import { describe, expect, it } from "vitest";
import { TASKS, MEMBERS } from "./seed";
import type { Account } from "@/lib/session";
import type { Task } from "./types";
import { canRequestDeadline, requestDeadline, decideDeadline } from "./deadline-request";
import { noticesFor } from "./notifications";
import type { DemoState } from "./store";
import { DEFAULT_SETTINGS } from "@/lib/engine/score";

const employee: Account = { email: "karyawan@pantara.id", name: "Bima", title: "Karyawan", initials: "B", role: "karyawan", memberId: "bima", home: "/saya" };
const manager: Account = { ...employee, role: "manager", memberId: undefined, home: "/dashboard" };
const at = "2026-09-29T09:15:00+07:00";
const task: Task = { ...TASKS[0], assignments: [{ memberId: "bima", hours: 4 }], status: "berjalan", workStage: "doing", dueDate: "2026-09-29", dueTime: "10:00", remainingHours: 4 };
const input = { id: "request-1", dueDate: "2026-09-30", dueTime: "15:30", reason: "Menunggu konfirmasi data dari klien." };
const pending = () => requestDeadline(task, employee, input, at);

describe("deadline extension approval", () => {
  it("allows assigned employees before the overtime window, including overdue or blocked work", () => {
    expect(canRequestDeadline(task, employee)).toBe(true);
    expect(canRequestDeadline({ ...task, dueDate: "2026-09-28", workStage: "blocked" }, employee)).toBe(true);
    expect(requestDeadline({ ...task, dueDate: "2026-09-28" }, employee, input, at).dueDate).toBe("2026-09-28");
  });
  it("keeps deadline, allocation and progress unchanged until approved and blocks duplicates", () => {
    const requested = pending();
    expect([requested.dueDate, requested.dueTime, requested.assignments, requested.remainingHours, requested.workStage]).toEqual([task.dueDate, task.dueTime, task.assignments, task.remainingHours, task.workStage]);
    expect(requested.deadlineRequests?.[0].status).toBe("menunggu");
    expect(() => requestDeadline(requested, employee, { ...input, id: "duplicate" }, at)).toThrow();
    expect(task.deadlineRequests).toBeUndefined();
  });
  it("mengizinkan karyawan dan freelance pemilik tugas, menolak peran lain dan tugas yang tidak aktif", () => {
    const freelancer: Account = { ...employee, role: "freelance", email: "freelance@pantara.id" };
    expect(canRequestDeadline(task, freelancer)).toBe(true);
    expect(requestDeadline(task, freelancer, input, at).deadlineRequests?.[0].memberId).toBe("bima");
    for (const account of [null, manager, { ...employee, memberId: "other" }, { ...freelancer, memberId: "other" }]) expect(() => requestDeadline(task, account, input, at)).toThrow();
    for (const t of [{ ...task, status: "menunggu" as const }, { ...task, status: "selesai" as const }, { ...task, workStage: "review" as const }]) expect(() => requestDeadline(t, employee, input, at)).toThrow();
  });
  it("validates real dates, WIB times, a later future deadline and meaningful reason", () => {
    for (const patch of [{ dueDate: "2026-02-30" }, { dueTime: "25:00" }, { dueDate: "2026-09-29", dueTime: "10:00" }, { dueDate: "2026-09-28" }, { reason: "sebentar" }]) expect(() => requestDeadline(task, employee, { ...input, ...patch }, at)).toThrow();
    expect(requestDeadline(task, employee, { ...input, dueDate: task.dueDate, dueTime: "11:00" }, at).deadlineRequests?.[0].dueTime).toBe("11:00");
  });
  it("only manager approval moves the deadline, preserving hours and recording the decision", () => {
    expect(() => decideDeadline(pending(), employee, input.id, true, "", at)).toThrow();
    const approved = decideDeadline(pending(), manager, input.id, true, "Jadwal tim sudah diperiksa.", at);
    expect([approved.dueDate, approved.dueTime, approved.remainingHours, approved.assignments]).toEqual([input.dueDate, input.dueTime, task.remainingHours, task.assignments]);
    expect(approved.deadlineRequests?.[0]).toMatchObject({ status: "disetujui", decidedBy: manager.name, previousDate: task.dueDate });
    expect(() => decideDeadline(approved, manager, input.id, true, "", at)).toThrow();
  });
  it("requires rejection reasons, keeps deadlines and retains earlier requests when reapplying", () => {
    expect(() => decideDeadline(pending(), manager, input.id, false, "", at)).toThrow();
    const denied = decideDeadline(pending(), manager, input.id, false, "Tenggat klien tidak dapat diubah.", at);
    expect(denied.dueDate).toBe(task.dueDate);
    expect(requestDeadline(denied, employee, { ...input, id: "request-2" }, at).deadlineRequests).toHaveLength(2);
  });
  it("prevents stale approval after edits, reassignment, completion or elapsed proposals", () => {
    for (const changed of [{ ...pending(), dueDate: "2026-10-01" }, { ...pending(), assignments: [{ memberId: "rani", hours: 4 }] }, { ...pending(), status: "selesai" as const }, { ...pending(), workStage: "review" as const }]) expect(() => decideDeadline(changed, manager, input.id, true, "", at)).toThrow();
    expect(() => decideDeadline(pending(), manager, input.id, true, "", "2026-10-01T09:00:00+07:00")).toThrow();
  });
  it("notifies the manager of requests and the requesting employee of decisions", () => {
    const state: DemoState = { tasks: [pending()], members: MEMBERS, projects: [], competencies: [], decisions: [], settings: DEFAULT_SETTINGS, readNotifications: [], flowStart: {} };
    expect(noticesFor(state, manager).some(n => n.id === "deadline-" + input.id)).toBe(true);
    state.tasks = [decideDeadline(pending(), manager, input.id, false, "Tenggat klien tidak dapat diubah.", at)];
    expect(noticesFor(state, employee).some(n => n.id === "deadline-result-" + input.id)).toBe(true);
    expect(noticesFor(state, { ...employee, memberId: "rani" }).some(n => n.id === "deadline-result-" + input.id)).toBe(false);
  });
});
