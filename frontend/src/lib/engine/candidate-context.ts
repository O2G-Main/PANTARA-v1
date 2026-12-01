import type { Competency, Decision, Member, Project, Task } from "@/lib/demo/types";
import { buildGraph } from "./graph";

export function candidateHistory(member: Member, current: Task, tasks: Task[], decisions: Decision[], relatedOnly: boolean) {
  const required = new Set(current.dna?.requirements.map(requirement => requirement.competencyId) ?? []);
  return tasks.filter(task => task.id !== current.id && (
    task.assignments.some(assignment => assignment.memberId === member.id) ||
    decisions.some(decision => decision.taskId === task.id && !decision.rejected && decision.memberIds.includes(member.id))
  )).filter(task => !relatedOnly || task.status !== "selesai" ||
    [...task.competencyIds, ...(task.dna?.requirements.map(requirement => requirement.competencyId) ?? [])].some(id => required.has(id))
  ).sort((a, b) => (b.completedAt ?? b.createdAt).localeCompare(a.completedAt ?? a.createdAt) || a.id.localeCompare(b.id));
}

/** Graf satu orang; tugas/proyek orang lain tidak ikut terbawa lewat satu proyek bersama. */
export function candidateGraph(member: Member, tasks: Task[], competencies: Competency[], projects: Project[]) {
  const skills = new Set([
    ...member.competencies.filter(skill => skill.level > 0).map(skill => skill.id),
    ...tasks.flatMap(task => [...task.competencyIds, ...(task.dna?.requirements.map(skill => skill.competencyId) ?? [])]),
  ]);
  const projectIds = new Set(tasks.map(task => task.projectId));
  const graph = buildGraph([member], competencies.filter(skill => skills.has(skill.id)), tasks, projects.filter(project => projectIds.has(project.id)), { includeCompleted: true });
  const known = new Set(graph.nodes.map(node => node.id));
  for (const task of tasks) {
    const source = `tugas:${task.id}`, target = `karyawan:${member.id}`;
    if (!graph.edges.some(edge => edge.source === source && edge.target === target)) graph.edges.push({ source, target, kind: "tercatat" });
    for (const id of task.competencyIds) {
      const skill = `kompetensi:${id}`;
      if (known.has(skill) && !graph.edges.some(edge => edge.source === source && edge.target === skill)) graph.edges.push({ source, target: skill, kind: "menggunakan" });
    }
  }
  return graph;
}
