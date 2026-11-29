import { describe, expect, it } from "vitest";
import { TASKS, MEMBERS } from "./seed";
import { transitionTask } from "./workflow";
import { allocatedHours } from "@/lib/engine/score";
import { capacityBreakdown, withWorkPolicy } from "@/lib/engine/work-capacity";

describe("workspace transitions", () => {
  const task = { ...TASKS[0], status: "berjalan" as const, assignments: [{ memberId: "bima", hours: 8 }], remainingHours: 8 };
  it("retains allocation while blocked and records completion once", () => {
    const blocked = transitionTask(task, "blocked", "Bima", "2026-09-29", "Menunggu konfirmasi klien");
    expect(blocked.assignments).toEqual(task.assignments);
    const done = transitionTask(blocked, "done", "Bima", "2026-09-30");
    expect(done.remainingHours).toBe(0);
    expect(done.completedAt).toBe("2026-09-30");
    expect(transitionTask(done, "done", "Bima", "2026-10-01")).toBe(done);
  });
  it("does not allocate an unaccepted offer or move it to done", () => {
    const offer = { ...task, status: "menunggu" as const, proposal: true };
    expect(allocatedHours("bima", [offer])).toBe(0);
    expect(transitionTask(offer, "done", "Bima", "2026-09-30")).toBe(offer);
  });
  it("deducts the same reserve once and respects work policy", () => {
    const member = withWorkPolicy({ ...MEMBERS[0], availableHours: 40 }, { weeklyHours: 40, reserveHours: 4 });
    expect(capacityBreakdown(member, 28, .1).ordinary).toBe(8);
    expect(withWorkPolicy({ ...member, workHoursOverride: 30 }, { weeklyHours: 40, reserveHours: 4 }).weeklyLimit).toBe(30);
  });
});
