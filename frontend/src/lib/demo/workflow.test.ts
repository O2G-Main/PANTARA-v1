import { describe, expect, it } from "vitest";
import { TASKS, MEMBERS } from "./seed";
import { transitionTask, canReadMemberTask, validActualHours, canManagerStartTask } from "./workflow";
import { allocatedHours } from "@/lib/engine/score";
import { capacityBreakdown, withWorkPolicy } from "@/lib/engine/work-capacity";

describe("workspace transitions", () => {
  const task = { ...TASKS[0], status: "berjalan" as const, assignments: [{ memberId: "bima", hours: 8 }], remainingHours: 8 };
  it("retains allocation while blocked and records completion once", () => {
    const blocked = transitionTask(task, "blocked", "Bima", "2026-09-29", "Menunggu konfirmasi klien");
    expect(blocked.assignments).toEqual(task.assignments);
    const done = transitionTask(blocked, "done", "Bima", "2026-09-30", "", 8);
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

describe("HR queue", () => {
  it("includes pending HR leave but excludes leave awaiting only the manager", async () => {
    const { hrQueue } = await import("@/lib/hr/queue");
    const request = { id: "cuti-1", start: "2026-09-30", end: "2026-09-30", type: "izin" as const, reason: "Keperluan keluarga", requestedAt: "2026-09-29", manager: "menunggu" as const, hr: "menunggu" as const };
    expect(hrQueue([{ ...MEMBERS[0], leaveRequests: [request] }], [])).toEqual([
      expect.objectContaining({ href: "/cuti?request=cuti-1" }),
    ]);
    expect(hrQueue([{ ...MEMBERS[0], leaveRequests: [{ ...request, hr: "disetujui" }] }], [])).toHaveLength(0);
  });
});

describe("completion and workday policy regressions", () => {
  const task = { ...TASKS[0], status: "berjalan" as const, assignments: [{ memberId: MEMBERS[0].id, hours: 8 }] };
  it("records actual hours, completion date and activity together", () => {
    const done = transitionTask(task, "done", "PIC", "2026-09-30T09:00:00+07:00", "", 6);
    expect(done.actualHours).toBe(6);
    expect(done.completedAt).toBe("2026-09-30");
    expect(done.activity?.at(-1)?.actor).toBe("PIC");
    expect(allocatedHours(MEMBERS[0].id, [done])).toBe(8);
    expect(transitionTask(task, "done", "PIC", "2026-09-30", "", -1)).toBe(task);
  });
  it("limits extra hours to the employee workday window", async () => {
    const { canRequestExtraTime } = await import("@/lib/engine/capacity");
    const employee = { ...MEMBERS[0], employmentType: "karyawan" as const, leaveDates: [] };
    expect(canRequestExtraTime(task, "2026-09-30T16:00:00+07:00", employee)).toBe(true);
    expect(canRequestExtraTime(task, "2026-09-30T14:00:00+07:00", employee)).toBe(false);
    expect(canRequestExtraTime(task, "2026-09-30T18:00:00+07:00", employee)).toBe(false);
    expect(canRequestExtraTime(task, "2026-10-03T16:00:00+07:00", employee)).toBe(false);
    expect(canRequestExtraTime(task, "2026-09-30T16:00:00+07:00", { ...employee, employmentType: "freelancer" })).toBe(false);
    expect(canRequestExtraTime(task, "2026-09-30T16:00:00+07:00", { ...employee, leaveDates: ["2026-09-30"] })).toBe(false);
  });
});

it("allows task readers only through assignment or mention", () => {
  const task = { ...TASKS[0], assignments: [{ memberId: "pic", hours: 8 }], comments: [{ id: "c", author: "PIC", text: "Bantu review", mentions: ["reviewer"], at: "2026-09-30" }] };
  expect(canReadMemberTask(task, "pic")).toBe(true);
  expect(canReadMemberTask(task, "reviewer")).toBe(true);
  expect(canReadMemberTask(task, "unrelated")).toBe(false);
  expect(canReadMemberTask(task, "")).toBe(false);
});

describe("completion validation and freelancer consent", () => {
  it("rejects empty, zero, negative and non-finite actual hours", () => {
    for (const value of [undefined, 0, -1, NaN, Infinity]) {
      expect(validActualHours(value)).toBe(false);
      const task = { ...TASKS[0], status: "berjalan" as const, assignments: [{ memberId: "pic", hours: 8 }] };
      expect(transitionTask(task, "done", "PIC", "2026-09-30", "", value)).toBe(task);
    }
    expect(validActualHours(0.25)).toBe(true);
  });
  it("keeps freelancer offers waiting for their recipient including legacy offers", () => {
    const member = { ...MEMBERS[0], employmentType: "freelancer" as const };
    const offer = { ...TASKS[0], status: "menunggu" as const, assignments: [{ memberId: member.id, hours: 8 }] };
    expect(canManagerStartTask({ ...offer, proposal: true }, [member])).toBe(false);
    expect(canManagerStartTask(offer, [member])).toBe(false);
    expect(canManagerStartTask(offer, [{ ...member, employmentType: "karyawan" }])).toBe(true);
  });
});
