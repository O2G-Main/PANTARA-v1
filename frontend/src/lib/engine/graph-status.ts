import type { Competency, Member, Project, Task } from "@/lib/demo/types";
import { hours } from "@/lib/format";
import { taskProgress } from "@/lib/task-presentation";
import { deadlineAt } from "./capacity";
import { allocatedHours } from "./score";
import { buildGraph, type Graph, type GraphNode } from "./graph";

type Health = NonNullable<GraphNode["health"]>;

/** Warna menunjukkan tahap pekerjaan dan kapasitas periode, bukan skor kinerja orang. */
export function graphStatus(graph: Graph, members: Member[], tasks: Task[], now: string, overloadAt: number): Graph {
  return { ...graph, nodes: graph.nodes.map(node => {
    let health: Health | undefined;
    if (node.kind === "karyawan") {
      const member = members.find(m => m.id === node.ref);
      if (member) {
        const allocated = allocatedHours(member.id, tasks), available = member.availableHours;
        health = available === null ? { tone: "neutral", label: "Kapasitas belum diisi", detail: `${hours(allocated)} teralokasi; ketersediaan belum diketahui.` }
          : { tone: allocated > 0 && allocated >= available ? "crit" : available > 0 && allocated / available >= overloadAt ? "warn" : "ok",
            label: allocated > available ? "Melebihi kapasitas" : allocated > 0 && allocated === available ? "Kapasitas penuh" : available > 0 && allocated / available >= overloadAt ? "Hampir penuh" : "Kapasitas tersedia",
            detail: `${hours(allocated)} teralokasi dari ${hours(available)} tersedia pada periode ini.${allocated > available ? ` Lebih ${hours(allocated - available)}.` : ""}` };
      }
    }
    if (node.kind === "tugas") {
      const task = tasks.find(t => t.id === node.ref);
      if (task) {
        const progress = taskProgress(task);
        health = task.status === "selesai" ? { tone: "ok", label: "Selesai", detail: "Pekerjaan pada tugas ini sudah selesai." }
          : task.workStage === "blocked" ? { tone: "crit", label: "Terhambat", detail: task.blockedReason || "Periksa hambatan dan langkah berikutnya." }
          : task.status !== "draf" && deadlineAt(task) < Date.parse(now) ? { tone: "crit", label: "Terlambat", detail: `Tenggat terlewat · ${progress.label}.` }
          : { tone: task.status === "draf" ? "neutral" : "warn", label: progress.label, detail: "Tugas belum selesai." };
      }
    }
    if (node.kind === "proyek") {
      const own = tasks.filter(t => !t.isContainer && t.projectId === node.ref), done = own.filter(t => t.status === "selesai").length;
      const risks = own.filter(t => t.status !== "selesai" && (t.workStage === "blocked" || (t.status !== "draf" && deadlineAt(t) < Date.parse(now)))).length;
      health = { tone: !own.length ? "neutral" : risks ? "crit" : done === own.length ? "ok" : "warn", label: !own.length ? "Belum ada tugas" : risks ? "Perlu perhatian" : done === own.length ? "Selesai" : "Belum selesai", detail: `${done} dari ${own.length} tugas selesai${risks ? ` · ${risks} terlambat atau terhambat` : ""}.` };
    }
    return { ...node, health };
  }) };
}

export function workGraph(project: Project, members: Member[], tasks: Task[], now: string, overloadAt: number, includeCompleted: boolean, competencies: Competency[] = []): Graph {
  const own = tasks.filter(t => t.projectId === project.id && (includeCompleted || t.status !== "selesai"));
  const ids = new Set(own.flatMap(t => t.assignments.map(a => a.memberId)));
  const required = new Set(own.flatMap(t => t.dna?.requirements.map(r => r.competencyId) ?? []));
  const graph = buildGraph(members.filter(m => ids.has(m.id)), competencies.filter(c => required.has(c.id)), own, [project], { includeCompleted: true });
  const result = graphStatus(graph, members, tasks, now, overloadAt);
  return { ...result, nodes: result.nodes.map(n => ({ ...n, label: n.kind === "karyawan" ? members.find(m => m.id === n.ref)?.name ?? n.label : n.label, r: n.kind === "proyek" ? 26 : n.kind === "karyawan" ? 24 : 14 })) };
}
