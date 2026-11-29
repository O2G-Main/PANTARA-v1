import { monthName } from "@/lib/hr/overview";
import type { monthlyResults } from "@/lib/hr/overview";
import type { Task } from "@/lib/demo/types";

export function GroupPerformance({ rows, tasks, by, month }: {
  rows: ReturnType<typeof monthlyResults>; tasks: Task[]; by: "team" | "division"; month: string;
}) {
  const groups = [...new Set(rows.map(row => row.member[by]?.trim() || "Belum ditempatkan"))];
  return <div className="hr-people-grid spaced">{groups.map(group => {
    const people = rows.filter(row => (row.member[by]?.trim() || "Belum ditempatkan") === group);
    const ids = new Set(people.map(row => row.member.id));
    const scored = people.filter(row => row.score !== null);
    const finished = tasks.filter(task => task.status === "selesai" && task.completedAt?.startsWith(month) && task.assignments.some(a => ids.has(a.memberId)));
    const timely = finished.filter(task => task.completedAt!.slice(0, 10) <= task.dueDate.slice(0, 10)).length;
    return <section className="hr-person-card" key={group}><h3>{group}</h3><small>{monthName(month)} · {people.length} anggota</small>
      <p>{scored.length} dari {people.length} anggota memiliki penilaian lengkap.</p><progress max={people.length || 1} value={scored.length} aria-label={"Cakupan penilaian " + group} />
      <strong>{scored.length ? "Rata-rata " + Math.round(scored.reduce((sum, row) => sum + row.score!, 0) / scored.length) + " / 100" : "Belum ada skor lengkap"}</strong>
      <p>{finished.length} tugas selesai · {finished.length ? timely + " dari " + finished.length + " tepat waktu" : "Ketepatan waktu belum tersedia"}</p></section>;
  })}{!groups.length && <p>Tidak ada kelompok yang cocok.</p>}</div>;
}
