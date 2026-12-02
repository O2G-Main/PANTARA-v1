import { describe, expect, it } from "vitest";
import { TASKS } from "./demo/seed";
import { taskProgress } from "./task-presentation";

describe("task status for a first-time reader", () => {
  const task = TASKS[0];
  it("does not call an unassigned or draft task ready to execute", () => {
    expect(taskProgress({ ...task, status: "draf" }).label).toBe("Draf");
    expect(taskProgress({ ...task, status: "belum", workStage: "todo" }).label).toBe("Belum dibagikan");
  });
  it("keeps an unaccepted offer distinct from assigned work", () => {
    expect(taskProgress({ ...task, status: "menunggu", proposal: true, workStage: "todo" }).label).toBe("Menunggu jawaban");
  });
  it("uses the execution state rather than a competing Berjalan label", () => {
    expect(taskProgress({ ...task, status: "berjalan", workStage: "todo" }).label).toBe("Akan dikerjakan");
    expect(taskProgress({ ...task, status: "berjalan", workStage: "blocked" })).toEqual({ label: "Terhambat", tone: "warn" });
    expect(taskProgress({ ...task, status: "berjalan", workStage: "review" })).toEqual({ label: "Perlu ditinjau", tone: "warn" });
  });
  it("shows finished work as complete even when a legacy stage remains", () => {
    expect(taskProgress({ ...task, status: "selesai", workStage: "doing" })).toEqual({ label: "Selesai", tone: "ok" });
  });
});
