import { describe, expect, it } from "vitest";
import { COMPETENCIES, MEMBERS, PROJECTS, TASKS } from "@/lib/demo/seed";
import type { Decision, Task } from "@/lib/demo/types";
import { candidateGraph, candidateHistory } from "./candidate-context";

const member = MEMBERS[0];
const skill = member.competencies[0].id;
const task = (id: string, patch: Partial<Task> = {}): Task => ({ ...TASKS[0], id, competencyIds: [skill], assignments: [{ memberId: member.id, hours: 2 }], ...patch });
const current = task("current", { dna: { ...TASKS.find(task => task.dna)!.dna!, requirements: [{ competencyId: skill, level: 1, p: 1, quote: "" }] } });

describe("candidate context", () => {
  it("profil tanpa riwayat tetap berdiri sendiri tanpa membawa data orang/proyek lain", () => {
    const empty = { ...member, competencies: [] };
    expect(candidateHistory(empty, current, [], [], true)).toEqual([]);
    const graph = candidateGraph(empty, [], COMPETENCIES, PROJECTS);
    expect(graph.nodes.map(node => node.id)).toEqual([`karyawan:${member.id}`]);
    expect(graph.edges).toEqual([]);
  });
  it("membatasi graf ke satu profil dan proyek/tugas yang benar-benar terkait", () => {
    const history = task("done", { status: "selesai" });
    const graph = candidateGraph(member, [history], COMPETENCIES, PROJECTS);
    expect(graph.nodes.filter(node => node.kind === "karyawan").map(node => node.ref)).toEqual([member.id]);
    expect(graph.nodes.filter(node => node.kind === "tugas").map(node => node.ref)).toEqual([history.id]);
    expect(graph.nodes.filter(node => node.kind === "proyek").map(node => node.ref)).toEqual(PROJECTS.filter(project => project.id === history.projectId).map(project => project.id));
    expect(graph.edges.some(edge => edge.source === "tugas:done" && edge.target === `kompetensi:${skill}`)).toBe(true);
    const ids = new Set(graph.nodes.map(node => node.id));
    expect(graph.edges.every(edge => ids.has(edge.source) && ids.has(edge.target))).toBe(true);
  });

  it("mempertahankan riwayat keputusan setelah penerima berubah; mengabaikan penolakan dan tugas orang lain", () => {
    const previous = task("past", { status: "selesai", assignments: [] });
    const decision = { taskId: previous.id, memberIds: [member.id], rejected: false } as Decision;
    const unrelated = task("other", { assignments: [{ memberId: "other", hours: 4 }] });
    expect(candidateHistory(member, current, [current, previous, unrelated], [decision], true).map(task => task.id)).toEqual(["past"]);
    expect(candidateHistory(member, current, [previous], [{ ...decision, rejected: true }], false)).toEqual([]);
    expect(candidateGraph(member, [previous], COMPETENCIES, PROJECTS).edges.some(edge => edge.kind === "tercatat")).toBe(true);
  });

  it("default mencakup beban aktif dan hasil relevan, riwayat lainnya membuka pekerjaan lama yang berbeda bidang", () => {
    const old = task("different", { status: "selesai", competencyIds: [], dna: undefined });
    const active = task("active", { status: "berjalan", competencyIds: [], dna: undefined });
    const relevant = task("relevant", { status: "selesai" });
    expect(candidateHistory(member, current, [old, active, relevant], [], true).map(task => task.id).sort()).toEqual(["active", "relevant"]);
    expect(candidateHistory(member, current, [old, active, relevant], [], false)).toHaveLength(3);
  });
});
