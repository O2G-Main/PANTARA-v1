import { describe, expect, it } from "vitest";
import { TASKS } from "./demo/seed";
import { projectSummary } from "./project-summary";
import type { Task } from "./demo/types";

describe("projectSummary", () => {
  it("memisahkan draf, tugas selesai, hambatan aktif dan tawaran yang menunggu jawaban", () => {
    const task = (patch: Partial<Task>): Task => ({ ...TASKS[0], dueDate: "2026-09-29", assignments: [], ...patch });
    expect(projectSummary([
      task({ status: "draf", workStage: "blocked" }),
      task({ status: "selesai", workStage: "blocked" }),
      task({ status: "belum" }),
      task({ status: "berjalan", workStage: "blocked", assignments: [{ memberId: "bima", hours: 4 }] }),
      task({ status: "menunggu", proposal: true, dueDate: "2026-09-30", assignments: [{ memberId: "hana", hours: 0 }] }),
    ], "2026-09-30")).toEqual({ total: 5, completed: 1, drafts: 1, active: 3, unassigned: 1, blocked: 1, overdue: 2 });
  });

  it("proyek baru tidak memiliki pekerjaan atau hambatan", () => {
    expect(projectSummary([], "2026-09-30")).toEqual({ total: 0, completed: 0, drafts: 0, active: 0, unassigned: 0, blocked: 0, overdue: 0 });
  });
});
