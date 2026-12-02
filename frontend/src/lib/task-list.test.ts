import { describe, expect, it } from "vitest";
import { TASKS } from "./demo/seed";
import type { Task } from "./demo/types";
import { needsTaskAction, taskListAction, taskInTab, taskDueFilter, sortTaskList } from "./task-list";

const task: Task = { ...TASKS[0], status: "berjalan", workStage: "doing", dueDate: "2026-09-29", dueTime: "10:00" };
const now = "2026-09-29T09:15:00+07:00", today = "2026-09-29";
const request = { id: "req", memberId: "bima", requestedAt: now, previousDate: today, previousTime: "10:00", dueDate: "2026-09-30", dueTime: "15:00", reason: "Menunggu dokumen klien", status: "menunggu" as const };

describe("manager task list", () => {
  it("separates active, completed, draft and decision queues", () => {
    expect(taskInTab(task, "active")).toBe(true);
    expect(taskInTab({ ...task, status: "draf" }, "active")).toBe(false);
    expect(taskInTab({ ...task, status: "selesai" }, "active")).toBe(false);
    expect(taskInTab({ ...task, status: "selesai" }, "done")).toBe(true);
    expect(taskInTab({ ...task, status: "draf" }, "all")).toBe(true);
    expect(taskInTab(task, "attention")).toBe(false);
  });
  it("counts actual blocked/review work and unassigned tasks instead of conflicting assignment stages", () => {
    expect(needsTaskAction({ ...task, status: "belum" }, "unassigned")).toBe(true);
    expect(needsTaskAction({ ...task, workStage: "blocked" }, "blocked")).toBe(true);
    expect(needsTaskAction({ ...task, workStage: "review" }, "review")).toBe(true);
    expect(needsTaskAction({ ...task, workStage: "blocked", status: "selesai" }, "blocked")).toBe(false);
  });
  it("keeps pending deadline requests actionable even if the task has finished and hides decided requests", () => {
    const pending: Task = { ...task, status: "selesai", deadlineRequests: [request] };
    expect(taskInTab(pending, "attention")).toBe(true);
    expect(taskListAction(pending)).toMatchObject({ label: "Tinjau pengajuan", href: `/tugas/${task.id}#perpanjangan-tenggat` });
    expect(needsTaskAction({ ...task, deadlineRequests: [{ ...request, status: "ditolak" }] }, "deadline")).toBe(false);
  });
  it("keeps overtime review available and prioritizes one action per row", () => {
    const overtime: Task = { ...task, workStage: "blocked", extraTime: { memberId: "bima", hours: 2, reason: "Tambahan cakupan", requestedAt: now, status: "menunggu" } };
    expect(taskListAction(overtime).kind).toBe("hours");
    expect(taskInTab(overtime, "attention")).toBe(true);
    expect(taskListAction({ ...overtime, deadlineRequests: [request] }).kind).toBe("deadline");
  });
  it("retains needs confirmation before choosing recipients and supports drafts", () => {
    expect(taskListAction({ ...task, status: "belum", dna: undefined }).href).toBe(`/tugas/${task.id}/kebutuhan`);
    expect(taskListAction({ ...task, status: "belum", dna: { ...TASKS.find(t => t.dna)!.dna!, confirmed: true } }).href).toBe(`/tugas/${task.id}/kandidat`);
    expect(taskListAction({ ...task, status: "draf" }).label).toBe("Periksa kebutuhan");
  });
  it("uses WIB deadline time, excludes finished tasks from overdue and respects the seven day range", () => {
    expect(taskDueFilter(task, "overdue", now, today)).toBe(false);
    expect(taskDueFilter({ ...task, dueTime: "09:00" }, "overdue", now, today)).toBe(true);
    expect(taskDueFilter({ ...task, dueDate: "2026-09-28", status: "selesai" }, "overdue", now, today)).toBe(false);
    expect(taskDueFilter(task, "today", now, today)).toBe(true);
    expect(taskDueFilter({ ...task, dueDate: "2026-10-05" }, "week", now, today)).toBe(true);
    expect(taskDueFilter({ ...task, dueDate: "2026-10-06" }, "week", now, today)).toBe(false);
  });
  it("sorts decision requests first without modifying the input and supports deadline and priority ordering", () => {
    const input: Task[] = [task, { ...task, id: "review", workStage: "review" }, { ...task, id: "deadline", deadlineRequests: [request] }];
    expect(sortTaskList(input, "attention").map(t => t.id)).toEqual(["deadline", "review", task.id]);
    expect(input[0]).toBe(task);
    expect(sortTaskList([{ ...task, id: "later", dueTime: "12:00" }, task], "due")[0]).toBe(task);
    expect(sortTaskList([{ ...task, priority: "rendah" }, { ...task, id: "high", priority: "tinggi" }], "priority")[0].id).toBe("high");
  });
});
