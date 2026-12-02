import { describe, expect, it } from "vitest";
import { reduceWorkspace, type DemoState } from "./store";
import { DEFAULT_SETTINGS } from "@/lib/engine/score";
import { MEMBERS, TASKS } from "./seed";
import { prepareHandover } from "./work-management";
import { simulate } from "@/lib/engine/whatif";
import { allocatedHours } from "@/lib/engine/score";
import { completeGeneralWork } from "./general-work";

const at = "2026-09-30T09:00:00+07:00";
const task = { ...TASKS[0], status: "berjalan" as const, workStage: "doing" as const, assignments: [{ memberId: "bima", hours: 4 }], requiresReview: true, recurrence: "weekly" as const };
const initial: DemoState = { tasks: [task], members: MEMBERS, projects: [], competencies: [], decisions: [], settings: DEFAULT_SETTINGS, flowStart: {}, readNotifications: [] };
const decision = { id: "decision", taskId: task.id, memberIds: ["hana"], rank: 1, preset: "seimbang" as const, decidedAt: at, decisionMs: 100, conflictsSeen: 0 };

describe("work lifecycle store integration", () => {
  it("fills missing demo profile photos in old sessions without replacing saved profiles or work", () => {
    const state = completeGeneralWork(initial);
    const old = { ...state, members: state.members.map(member => member.id === "rani" ? { ...member, photo: undefined, name: "Rani yang diperbarui", availableHours: 7 } : member.id === "sari" ? { ...member, photo: "/saved-photo.jpg" } : member) };
    const updated = completeGeneralWork(old);
    expect(updated.members.find(member => member.id === "rani")).toMatchObject({ photo: expect.stringContaining("/portraits/"), name: "Rani yang diperbarui", availableHours: 7 });
    expect(updated.members.find(member => member.id === "sari")?.photo).toBe("/saved-photo.jpg");
    expect(updated.tasks).toBe(old.tasks);
    expect(updated.projects).toBe(old.projects);
    expect(completeGeneralWork(updated)).toBe(updated);
  });
  it("creates one recurring task after approval and never from repeated approval", () => {
    const submitted = reduceWorkspace(initial, { type: "workflow", id: task.id, stage: "done", actor: "Bima", at, actualHours: 3 });
    expect(submitted.tasks).toHaveLength(1); expect(submitted.tasks[0].workStage).toBe("review");
    const approved = reduceWorkspace(submitted, { type: "reviewWork", id: task.id, approve: true, actor: "Manager", at });
    expect(approved.tasks).toHaveLength(2); expect(approved.tasks[0].assignments).toEqual([]);
    expect(reduceWorkspace(approved, { type: "reviewWork", id: task.id, approve: true, actor: "Manager", at }).tasks).toHaveLength(2);
  });
  it("keeps original allocation while freelancer replacement is offered, including decline", () => {
    const prepared = { ...initial, tasks: [prepareHandover(task, "Lanjutkan karena penanggung jawab cuti", "Manager", at)] };
    const offered = reduceWorkspace(prepared, { type: "assign", id: task.id, assignments: [{ memberId: "hana", hours: 4 }], decision });
    expect(offered.tasks[0].assignments).toEqual(task.assignments); expect(offered.decisions).toHaveLength(0);
    expect(allocatedHours("hana", offered.tasks)).toBe(0);
    const unauthorized = reduceWorkspace(offered, { type: "replacementReply", id: task.id, memberId: "bima", accept: true, actor: "Bima", at });
    expect(unauthorized).toBe(offered);
    const declined = reduceWorkspace(offered, { type: "replacementReply", id: task.id, memberId: "hana", accept: false, actor: "Hana", at, reason: "Tidak tersedia minggu ini" });
    expect(declined.tasks[0].assignments).toEqual(task.assignments); expect(declined.tasks[0].replacementOffer).toBeUndefined();
    const accepted = reduceWorkspace(offered, { type: "replacementReply", id: task.id, memberId: "hana", accept: true, actor: "Hana", at });
    expect(accepted.tasks[0].assignments[0].memberId).toBe("hana"); expect(accepted.tasks[0].handovers).toHaveLength(1); expect(accepted.decisions[0].offer).toBe(false);
    const submitted = reduceWorkspace(offered, { type: "workflow", id: task.id, stage: "done", actor: "Bima", at, actualHours: 3 });
    expect(submitted.tasks[0].workStage).toBe("review");
    expect(submitted.tasks[0].replacementOffer).toBeUndefined();
    expect(submitted.tasks[0].pendingHandover).toBeUndefined();
    expect(reduceWorkspace(submitted, { type: "replacementReply", id: task.id, memberId: "hana", accept: true, actor: "Hana", at })).toBe(submitted);
  });
  it("simulates releasing the old allocation only in the proposed outcome", () => {
    const prepared = prepareHandover(task, "Penanggung jawab lama cuti", "Manager", at);
    const sim = simulate(prepared, [{ memberId: "hana", hours: 4 }], MEMBERS, [prepared]);
    expect(sim.rows.find(row => row.member.id === "bima")).toMatchObject({ before: 4, after: 0, added: -4 });
    expect(sim.rows.find(row => row.member.id === "hana")).toMatchObject({ before: 0, after: 4 });
    expect(prepared.assignments).toEqual(task.assignments);
  });
  it("migrates examples once without overwriting or removing existing data", () => {
    const existing = { ...initial, tasks: [{ ...task, id: "TGS-0801", title: "Judul pengguna" }] };
    const migrated = completeGeneralWork(existing);
    expect(migrated.tasks.find(item => item.id === "TGS-0801")?.title).toBe("Judul pengguna");
    expect(migrated.members.some(member => member.id === "rani")).toBe(true);
    expect(completeGeneralWork(migrated)).toBe(migrated);
  });
});
