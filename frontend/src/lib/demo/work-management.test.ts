import { describe, expect, it } from "vitest";
import { TASKS } from "./seed";
import type { Task, WorkRequest } from "./types";
import { acceptWorkRequest, reviewWork, recurringTask, prepareHandover, commitHandover } from "./work-management";
import { transitionTask } from "./workflow";

const at = "2026-10-01T09:00:00+07:00";
const task: Task = { ...TASKS[0], status: "berjalan", workStage: "doing", assignments: [{ memberId: "bima", hours: 4 }], remainingHours: 4, requiresReview: true };
describe("general work lifecycle", () => {
  it("keeps completed work awaiting approval and rejects incomplete checklists", () => {
    const incomplete = { ...task, checklist: [{ id: "a", text: "Hasil diperiksa", done: false }] };
    expect(transitionTask(incomplete, "done", "Bima", at, "", 4)).toBe(incomplete);
    const review = transitionTask(task, "done", "Bima", at, "", 4);
    expect(review.workStage).toBe("review"); expect(review.status).toBe("berjalan"); expect(review.completedAt).toBeUndefined();
    expect(reviewWork(review, false, "Manager", at, "")).toBe(review);
    expect(reviewWork(review, false, "Manager", at, "Lengkapi bukti hasilnya").workStage).toBe("doing");
    const done = reviewWork(review, true, "Manager", at);
    expect(done.status).toBe("selesai"); expect(done.completedAt).toBe("2026-10-01"); expect(done.remainingHours).toBe(0);
  });
  it("accepts a request once and preserves its origin without assigning anyone", () => {
    const request: WorkRequest = { id: "req", title: "Persiapan seminar", description: "Siapkan daftar peserta dan kebutuhan tempat seminar.", dueDate: "2026-10-08", priority: "normal", requestedBy: "Rani", requesterEmail: "rani@example.id", createdAt: at, status: "pending" };
    const accepted = acceptWorkRequest(request, "TGS-2000", at);
    expect(accepted.task?.projectId).toBe(""); expect(accepted.task?.assignments).toEqual([]); expect(accepted.task?.requestId).toBe("req");
    expect(acceptWorkRequest(accepted.request, "TGS-2001", at).task).toBeUndefined();
  });
  it("creates unassigned routine work once, clearing results and clamping month ends", () => {
    const done: Task = { ...task, startDate: "2026-01-29", dueDate: "2026-01-31", status: "selesai", recurrence: "monthly", resultNote: "Hasil lama", checklist: [{ id: "c", text: "Periksa", done: true }] };
    const next = recurringTask(done, "TGS-2001", "2026-01-31T12:00:00+07:00");
    expect(next?.dueDate).toBe("2026-02-28"); expect(next?.assignments).toEqual([]); expect(next?.resultNote).toBeUndefined(); expect(next?.checklist?.[0].done).toBe(false); expect(next?.dna?.confirmed).toBe(false);
    expect(next?.startDate).toBe("2026-02-26");
    expect(recurringTask({ ...done, nextOccurrenceId: "existing" }, "new", at)).toBeUndefined();
    expect(recurringTask(task, "new", at)).toBeUndefined();
  });
  it("preserves allocation until replacement is committed and records context", () => {
    const prepared = prepareHandover(task, "Pindahkan karena cuti, lanjutkan pemeriksaan peserta.", "Manager", at);
    expect(prepared.assignments).toEqual(task.assignments);
    const moved = commitHandover(prepared, [{ memberId: "ayu", hours: 4 }], "Manager", at);
    expect(moved.assignments[0].memberId).toBe("ayu"); expect(moved.handovers?.[0].from).toEqual(["bima"]); expect(moved.handovers?.[0].to).toEqual(["ayu"]);
    expect(moved.pendingHandover).toBeUndefined(); expect(commitHandover(task, [{ memberId: "ayu", hours: 4 }], "Manager", at)).toBe(task);
  });
});
