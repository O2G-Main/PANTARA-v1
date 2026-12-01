import type { Task } from "./demo/types";

/** Kategori saling lepas: satu tugas aktif hanya masuk satu batang. */
export function taskDistribution(tasks: Task[]) {
  const active = tasks.filter(task => task.status !== "draf" && task.status !== "selesai");
  const rows = [
    { id: "belum", label: "Belum dibagikan", count: active.filter(task => task.workStage !== "blocked" && task.status === "belum").length },
    { id: "menunggu", label: "Menunggu jawaban", count: active.filter(task => task.workStage !== "blocked" && task.status === "menunggu").length },
    { id: "berjalan", label: "Sudah ditetapkan", count: active.filter(task => task.workStage !== "blocked" && task.status === "berjalan").length },
    { id: "blocked", label: "Terhambat", count: active.filter(task => task.workStage === "blocked").length },
  ];
  return { total: active.length, rows };
}
