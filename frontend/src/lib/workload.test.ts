import { describe, expect, it } from "vitest";
import { MEMBERS, TASKS } from "./demo/seed";
import { workloadRows, workloadForecast, tasksDuringLeave, scheduledLeave, teamWorkloadTotals } from "./workload";
import { decideLeave } from "./engine/leave";
import type { LeaveRequest, Member, Task } from "./demo/types";
import { canAccess, activeNav, hrSectionOf, matchPage, navigationForRole } from "./nav";
import { hrQueue } from "./hr/queue";
const today = "2026-09-28";
const period = { start: today, end: "2026-10-02" };
const member: Member = { ...MEMBERS[0], id: "person", availableHours: 40, leaveDates: [], effectiveReserveHours: 0 };
const task = { ...TASKS[0], id: "active", status: "berjalan" as const, startDate: today, dueDate: period.end, remainingHours: 20, assignments: [{ memberId: member.id, hours: 20 }] };
const row = (m: Member = member, tasks: Task[] = [task], ratio = 0) => workloadRows([m], tasks, period, today, ratio)[0];
describe("manager workload", () => {
  it("separates base hours, remaining active demand, reserve and free capacity", () => {
    expect(row(member, [task], .1)).toMatchObject({ capacity: 40, planned: 20, reserve: 4, free: 16, state: "available" });
    expect(row({ ...member, leaveDates: ["2026-10-01"] })).toMatchObject({ capacity: 32, planned: 20, free: 12 });
  });
  it("never counts completed, draft, unassigned or proposal tasks as active demand", () => {
    const tasks = [task, ...(["selesai", "draf", "belum"] as const).map(status => ({ ...task, id: status, status })), { ...task, id: "proposal", proposal: true }];
    expect(row(member, tasks).planned).toBe(20);
  });
  it("splits shared assignments, respects future start dates and does not carry all future work into this week", () => {
    const shared = { ...task, assignments: [{ memberId: member.id, hours: 10 }, { memberId: "other", hours: 10 }] };
    expect(row(member, [shared]).planned).toBe(10);
    expect(row(member, [{ ...task, startDate: "2026-10-05", dueDate: "2026-10-09" }]).planned).toBe(0);
    expect(row(member, [{ ...task, dueDate: "2026-10-09" }]).planned).toBe(10);
  });
  it("distinguishes unknown, zero capacity, overbooked and almost full", () => {
    expect(workloadRows([{ ...member, availableHours: null }], [task], period, today)[0]).toMatchObject({ capacity: null, state: "unknown" });
    expect(row({ ...member, availableHours: 0 }, []).state).toBe("unavailable");
    expect(row({ ...member, availableHours: 0 }).state).toBe("over");
    expect(row({ ...member, availableHours: 20 }).state).toBe("near");
  });
  it("cuts capacity only after both approvals; rejection preserves it, no mutations", () => {
    const req: LeaveRequest = { id: "leave", start: "2026-10-01", end: "2026-10-02", type: "izin", reason: "Keperluan keluarga", requestedAt: today, manager: "menunggu", hr: "menunggu" };
    const initial = { ...member, leaveRequests: [req] };
    const half = decideLeave(initial, req.id, "manager", true);
    expect(row(half).capacity).toBe(40);
    const approved = decideLeave(half, req.id, "hr", true);
    expect(row(approved)).toMatchObject({ capacity: 24, planned: 20, free: 4 });
    expect(row(decideLeave(initial, req.id, "manager", false)).capacity).toBe(40);
    expect(initial.leaveDates).toEqual([]);
    expect(hrQueue([initial], [])[0].href).toBe("/cuti?request=leave");
  });
  it("keeps forecasts consistent with the period, including empty directories", () => {
    expect(workloadForecast([member], [task], today)[0]).toMatchObject({ planned: 20, capacity: 40 });
    expect(workloadForecast([], [], today)).toHaveLength(4);
    expect(workloadForecast([], [], today).every(week => week.capacity === 0 && week.planned === 0)).toBe(true);
    expect(workloadRows([member], [task], period, "2026-10-05")[0].capacity).toBe(0);
  });
  it("shows only overlapping active tasks when reviewing leave", () => {
    expect(tasksDuringLeave(member.id, "2026-10-01", "2026-10-02", [task, { ...task, id: "done", status: "selesai" }, { ...task, id: "future", startDate: "2026-10-05" }], today).map(t => t.id)).toEqual([task.id]);
  });
  it("shares the leave page between manager and HR, never employees or freelance", () => {
    expect(canAccess("manager", "/cuti")).toBe(true); expect(canAccess("hr", "/cuti")).toBe(true);
    expect(canAccess("karyawan", "/cuti")).toBe(false); expect(canAccess("freelance", "/cuti")).toBe(false);
    expect(activeNav("/cuti")).toBe("/kapasitas"); expect(matchPage("/cuti")?.label).toBe("Kelola cuti");
    expect(activeNav("/cuti", navigationForRole("hr"))).toBe("/hr/inbox");
    expect(hrSectionOf("/cuti")?.routes).toContain("/cuti");
  });
});

describe("team leave schedule", () => {
  it("groups continuous dates once, keeps the full ongoing range and ignores finished ranges", () => {
    const person = { ...member, leaveDates: ["2026-10-02", "2026-09-30", "2026-10-01", "2026-10-01", "2026-09-21"] };
    const before = [...person.leaveDates];
    const result = scheduledLeave([person], "2026-10-01");
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ start: "2026-09-30", end: "2026-10-02", days: 3 });
    expect(person.leaveDates).toEqual(before);
  });
  it("joins Friday and Monday as two working days but keeps genuinely separate dates distinct", () => {
    const result = scheduledLeave([{ ...member, leaveDates: ["2026-10-02", "2026-10-05", "2026-10-08"] }], today);
    expect(result.map(({ start, end, days }) => [start, end, days])).toEqual([["2026-10-02", "2026-10-05", 2], ["2026-10-08", "2026-10-08", 1]]);
  });
  it("orders ranges chronologically across people and returns no synthetic entries", () => {
    expect(scheduledLeave([], today)).toEqual([]);
    expect(scheduledLeave([{ ...member, id: "later", leaveDates: ["2026-10-02"] }, { ...member, id: "sooner", leaveDates: ["2026-09-30"] }], today).map(row => row.member.id)).toEqual(["sooner", "later"]);
  });
});

it("orders heavy to light by actual utilization before pagination, leaving unknown capacity last", () => {
  const members = [
    { ...member, id: "unknown", name: "A", availableHours: null },
    { ...member, id: "light", availableHours: 40 },
    { ...member, id: "full", availableHours: 40 },
    { ...member, id: "over", availableHours: 20 },
    { ...member, id: "idle", availableHours: 40 },
    { ...member, id: "zero", availableHours: 0 },
    { ...member, id: "heavy", availableHours: 40 },
  ];
  const tasks = [["light", 4], ["full", 40], ["over", 30], ["zero", 2], ["heavy", 32]].map(([id, amount]) => ({ ...task, id: String(id), remainingHours: Number(amount), assignments: [{ memberId: String(id), hours: Number(amount) }] }));
  expect(workloadRows(members, tasks, period, today).map(row => row.member.id)).toEqual(["zero", "over", "full", "heavy", "light", "idle", "unknown"]);
  expect(members[0].id).toBe("unknown");
});

it("balances the team summary as capacity minus demand minus reserve, without adding clipped per-person balances", () => {
  const busy = { ...member, id: "busy", availableHours: 10 };
  const free = { ...member, id: "free", availableHours: 40 };
  const demand = { ...task, remainingHours: 20, assignments: [{ memberId: busy.id, hours: 20 }] };
  const rows = workloadRows([busy, free], [demand], period, today, .1);
  expect(teamWorkloadTotals(rows)).toMatchObject({ capacity: 50, planned: 20, reserve: 5, remaining: 25, shortfall: 0 });
  expect(teamWorkloadTotals(workloadRows([busy], [demand], period, today))).toMatchObject({ remaining: 0, shortfall: 10 });
  expect(teamWorkloadTotals([])).toMatchObject({ capacity: 0, planned: 0, remaining: 0, known: 0 });
});
