import { describe, expect, it } from "vitest";
import { calendarDayTasks, calendarScheduleError, calendarWeekSegments, calendarTaskStatus, calendarTaskScope, groupCalendarTasks, initialCalendarDay, validCalendarMonth, visibleMonthDays } from "./task-calendar";
import { TASKS } from "./demo/seed";
import type { Account } from "./session";

const task = { ...TASKS[0], dueDate: "2026-09-29", assignments: [{ memberId: "bima", hours: 3 }] };
const account = (role: Account["role"], memberId = "bima"): Account => ({ role, memberId, name: "Uji", email: "uji@pantara.id", title: role, initials: "U", home: "/saya" });

describe("task calendar", () => {
  it("keeps every overlapping task accessible on busy days without inventing a start date", () => {
    const spanning = { ...task, id: "span", startDate: "2026-09-28", dueDate: "2026-10-02" };
    const busy = Array.from({ length: 40 }, (_, i) => ({ ...task, id: String(i), dueTime: i % 2 ? "09:00" : "18:00" }));
    const all = [spanning, ...busy];
    expect(calendarDayTasks(all, "2026-09-29")).toHaveLength(41);
    expect(calendarDayTasks(all, "2026-09-28")).toEqual([spanning]);
    expect(calendarDayTasks(all, "2026-10-02")).toEqual([spanning]);
    expect(calendarDayTasks(all, "2026-10-03")).toEqual([]);
    expect(calendarDayTasks(all, "2026-09-29")[0].dueTime).toBe("09:00");
    expect(all[0]).toBe(spanning);
  });
  it("validates explicit start dates and never infers a range from creation time", () => {
    expect(calendarScheduleError("2026-09-30", "2026-09-29")).toContain("Tanggal mulai");
    expect(calendarScheduleError("2026-02-30", "2026-03-01")).toBeDefined();
    expect(calendarScheduleError(undefined, "2026-09-29")).toBeUndefined();
    const week = visibleMonthDays("2026-09").slice(28, 35);
    const [segment] = calendarWeekSegments([task], week);
    expect(segment.from).toBe(1); expect(segment.to).toBe(1);
  });
  it("splits spans at week and month boundaries and packs overlapping tasks without collisions", () => {
    const span = { ...task, id: "span", startDate: "2026-09-25", dueDate: "2026-10-06" };
    const overlap = { ...task, id: "overlap", startDate: "2026-09-29", dueDate: "2026-10-02" };
    const week = visibleMonthDays("2026-09").slice(28, 35);
    const segments = calendarWeekSegments([span, overlap, task], week);
    expect(segments.find(s => s.task.id === "span")).toMatchObject({ from: 0, to: 6, continuesBefore: true, continuesAfter: true });
    expect(segments.find(s => s.task.id === "overlap")).toMatchObject({ from: 1, to: 4, continuesBefore: false, continuesAfter: false });
    for (const a of segments) for (const b of segments) if (a !== b && a.lane === b.lane) expect(a.to < b.from || b.to < a.from).toBe(true);
    expect(calendarWeekSegments([{ ...span, startDate: "2026-10-09" }], week)).toEqual([]);
  });
  it("distinguishes completed, active, waiting and overdue tasks without marking completed tasks overdue", () => {
    const now = "2026-09-29T09:00:00+07:00";
    expect(calendarTaskStatus({ ...task, status: "selesai", dueDate: "2026-09-01" }, now)).toEqual({ label: "Selesai", kind: "done" });
    expect(calendarTaskStatus({ ...task, status: "berjalan", workStage: "doing" }, now).kind).toBe("active");
    expect(calendarTaskStatus({ ...task, status: "berjalan", workStage: "blocked" }, now).kind).toBe("attention");
    expect(calendarTaskStatus({ ...task, status: "berjalan", workStage: "review" }, now).kind).toBe("waiting");
    expect(calendarTaskStatus({ ...task, status: "draf" }, now).kind).toBe("neutral");
    expect(calendarTaskStatus({ ...task, status: "berjalan", dueDate: "2026-09-28" }, now).label).toContain("Lewat tenggat");
  });
  it("uses complete weeks without empty trailing weeks, including leap February", () => {
    expect(visibleMonthDays("2026-09")).toHaveLength(35);
    expect(visibleMonthDays("2026-02")).toHaveLength(35);
    expect(visibleMonthDays("2027-02")).toHaveLength(28);
    expect(visibleMonthDays("2028-02")).toContain("2028-02-29");
    expect(visibleMonthDays("2026-03")).toHaveLength(42);
    expect(visibleMonthDays("2026-09")[0]).toBe("2026-08-31");
  });
  it("rejects malformed URL months before date arithmetic", () => {
    for (const month of ["bad", "2026-00", "2026-13", "2026-1", "0000-01", "2026-09-01"]) expect(validCalendarMonth(month)).toBe(false);
    expect(validCalendarMonth("2026-09")).toBe(true);
  });
  it("keeps calendars within the existing role and ownership boundaries", () => {
    const other = { ...task, id: "other", assignments: [{ memberId: "hana", hours: 2 }] };
    const tasks = [task, other];
    expect(calendarTaskScope(tasks, account("manager"))).toEqual(tasks);
    expect(calendarTaskScope(tasks, account("hr"))).toEqual([]);
    expect(calendarTaskScope(tasks, account("karyawan"))).toEqual([task]);
    expect(calendarTaskScope(tasks, account("freelance", "hana"))).toEqual([other]);
    expect(calendarTaskScope(tasks, null)).toEqual([]);
  });
  it("groups same-day deadlines and sorts by time without changing input", () => {
    const early = { ...task, id: "early", dueTime: "09:00" };
    const late = { ...task, id: "late", dueTime: "18:00" };
    const tasks = [late, task, early];
    expect(groupCalendarTasks(tasks).get(task.dueDate)?.map(item => item.id)).toEqual(["early", task.id, "late"]);
    expect(tasks[0]).toBe(late);
  });
  it("starts at today in the current month or the first due date in a browsed month", () => {
    expect(initialCalendarDay("2026-09", "2026-09-28", [task])).toBe("2026-09-28");
    expect(initialCalendarDay("2026-09", "2026-10-01", [task])).toBe("2026-09-29");
    expect(initialCalendarDay("2026-08", "2026-10-01", [task])).toBe("2026-08-01");
  });
});
