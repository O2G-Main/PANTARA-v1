import { describe, expect, it } from "vitest";
import { canConfigureTask, canExecuteTask, canPatchTask, canReviewTask } from "./task-permissions";
import { TASKS, MEMBERS } from "./demo/seed";
import { canWriteDiscussion } from "../components/tugas/task-discussion";
import { reduceWorkspace, type DemoState } from "./demo/store";
import { DEFAULT_SETTINGS } from "./engine/score";
import type { Account } from "./session";
import type { Task } from "./demo/types";

const task: Task = { ...TASKS[0], status: "berjalan", workStage: "doing", proposal: false,
  assignments: [{ memberId: "bima", hours: 3 }], requiresReview: true,
  checklist: [{ id: "one", text: "Dokumen disetujui", done: false }] };
const actor = (role: Account["role"], memberId = "bima"): Account => ({ role, memberId, email: "test@pantara.id", name: "Pengguna", title: role, initials: "P", home: "/saya" });
const state: DemoState = { managementScopes:[{division:"Teknis",team:"Backend",managerEmail:"test@pantara.id"}], tasks: [task], members: MEMBERS, projects: [], competencies: [], decisions: [], settings: DEFAULT_SETTINGS, readNotifications: [], flowStart: {} };

describe("task responsibilities", () => {
  it("allows discussion for a mentioned worker and excludes unrelated participants and HR", () => {
    const thread = { ...task, comments: [{ id: "c1", at: "2026-09-28T08:00:00Z", author: "Manager", text: "Mohon tinjau", mentions: ["ayu"] }] };
    expect(canWriteDiscussion(thread, actor("karyawan", "ayu"))).toBe(true);
    expect(canWriteDiscussion(thread, actor("freelance", "ayu"))).toBe(true);
    expect(canWriteDiscussion(thread, actor("karyawan", "lain"))).toBe(false);
    expect(canWriteDiscussion(thread, actor("hr", "ayu"))).toBe(false);
    expect(canWriteDiscussion(thread, null)).toBe(false);
  });
  it("allows only the manager to plan valid calendar ranges", () => {
    const patch = { startDate: "2026-09-29", dueDate: "2026-10-02" };
    expect(canPatchTask(task, patch, actor("manager"))).toBe(true);
    for (const role of ["hr", "karyawan", "freelance"] as const) expect(canPatchTask(task, patch, actor(role))).toBe(false);
    expect(canPatchTask(task, { ...patch, startDate: "2026-10-03" }, actor("manager"))).toBe(false);
    expect(canPatchTask({ ...task, ...patch }, { dueDate: "2026-09-28" }, actor("manager"))).toBe(false);
  });
  it.each(["manager", "hr", "karyawan", "freelance"] as const)("restricts execution by role %s even when memberId matches", role => {
    expect(canExecuteTask(task, actor(role))).toBe(role === "karyawan" || role === "freelance");
    expect(canConfigureTask(task, actor(role))).toBe(role === "manager");
    expect(canReviewTask({ ...task, workStage: "review" }, actor(role))).toBe(role === "manager");
  });
  it("denies unassigned, unaccepted, submitted, completed and anonymous execution", () => {
    expect(canExecuteTask(task, actor("karyawan", "hana"))).toBe(false);
    expect(canExecuteTask(task, null)).toBe(false);
    for (const patch of [{ status: "menunggu" }, { status: "selesai" }, { proposal: true }, { workStage: "review" }] as Partial<Task>[]) {
      expect(canExecuteTask({ ...task, ...patch }, actor("karyawan"))).toBe(false);
    }
  });
  it("separates checklist criteria from worker checkmarks and submitted results", () => {
    const tick = { checklist: [{ ...task.checklist![0], done: true }] };
    const add = { checklist: [...task.checklist!, { id: "two", text: "Bukti tersedia", done: false }] };
    expect(canPatchTask(task, tick, actor("manager"))).toBe(false);
    expect(canPatchTask(task, tick, actor("karyawan"))).toBe(true);
    expect(canPatchTask(task, add, actor("manager"))).toBe(true);
    expect(canPatchTask(task, add, actor("karyawan"))).toBe(false);
    expect(canPatchTask(task, { resultNote: "Hasil" }, actor("manager"))).toBe(false);
    expect(canPatchTask(task, { resultNote: "Hasil" }, actor("hr"))).toBe(false);
    expect(canPatchTask(task, { dueDate: "2026-12-10" }, actor("karyawan"))).toBe(false);
    expect(canPatchTask({ ...task, workStage: "review" }, { requiresReview: false }, actor("manager"))).toBe(false);
  });
  it("enforces permissions inside the mock state transition, including stale submissions", () => {
    const action = { type: "workflow" as const, id: task.id, stage: "doing" as const, actor: "Bima", at: "2026-09-29" };
    expect(reduceWorkspace(state, { type: "authorized", account: actor("manager"), action })).toBe(state);
    expect(reduceWorkspace(state, { type: "authorized", account: actor("hr"), action: { type: "updateTask", id: task.id, patch: { resultNote: "Hasil" } } })).toBe(state);
    const reviewed = { ...state, tasks: [{ ...task, workStage: "review" as const }] };
    expect(reduceWorkspace(reviewed, { type: "authorized", account: actor("karyawan"), action })).toBe(reviewed);
  });
  it("keeps completion pending until the manager approves submitted work", () => {
    const ready = { ...state, tasks: [{ ...task, checklist: [] }] };
    const submitted = reduceWorkspace(ready, { type: "authorized", account: actor("karyawan"), action: { type: "workflow", id: task.id, stage: "done", actor: "Bima", at: "2026-09-29", actualHours: 3 } });
    expect(submitted.tasks[0].workStage).toBe("review");
    expect(submitted.tasks[0].status).toBe("berjalan");
    const review = { type: "reviewWork" as const, id: task.id, approve: true, actor: "Manager", at: "2026-09-29" };
    expect(reduceWorkspace(submitted, { type: "authorized", account: actor("karyawan"), action: review })).toBe(submitted);
    expect(reduceWorkspace(submitted, { type: "authorized", account: actor("manager"), action: review }).tasks[0].status).toBe("selesai");
  });
});
