import { describe, expect, it } from "vitest";
import { TASKS } from "./demo/seed";
import type { Task } from "./demo/types";
import { taskDistribution } from "./dashboard-summary";

describe("taskDistribution", () => {
  it("menghitung tugas aktif sekali saja; hambatan tidak terhitung lagi sebagai tugas ditetapkan", () => {
    const task = (patch: Partial<Task>): Task => ({ ...TASKS[0], ...patch });
    const result = taskDistribution([
      task({ status: "belum", workStage: "todo" }),
      task({ status: "menunggu", proposal: true, workStage: "todo" }),
      task({ status: "berjalan", workStage: "doing" }),
      task({ status: "berjalan", workStage: "blocked" }),
      task({ status: "draf", workStage: "blocked" }),
      task({ status: "selesai", workStage: "blocked" }),
    ]);
    expect(result.total).toBe(4);
    expect(result.rows.map(row => row.count)).toEqual([1, 1, 1, 1]);
    expect(result.rows.reduce((sum, row) => sum + row.count, 0)).toBe(result.total);
  });

  it("menampilkan nol untuk kondisi kosong, tanpa persentase buatan", () => {
    const result = taskDistribution([]);
    expect(result.total).toBe(0);
    expect(result.rows.every(row => row.count === 0)).toBe(true);
  });
});
