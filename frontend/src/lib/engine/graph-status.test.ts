import { describe, expect, it } from "vitest";
import { MEMBERS, PROJECTS, TASKS } from "@/lib/demo/seed";
import type { Task } from "@/lib/demo/types";
import { buildGraph } from "./graph";
import { graphStatus, workGraph } from "./graph-status";

const member = { ...MEMBERS[0], id: "person", availableHours: 10 };
const project = PROJECTS[0];
const now = "2026-09-29T09:15:00+07:00";
const task: Task = { ...TASKS[0], id: "one", status: "berjalan", workStage: "doing", dueDate: "2026-10-01", projectId: project.id, assignments: [{ memberId: member.id, hours: 4 }] };
const health = (tasks: Task[], availableHours: number | null = 10) => graphStatus(buildGraph([{ ...member, availableHours }], [], tasks, [project], { includeCompleted: true }), [{ ...member, availableHours }], tasks, now, 0.9).nodes;

describe("graph status and project scope", () => {
  it("shows incomplete tasks yellow, completed green and blocked or overdue red", () => {
    expect(health([task]).find(n => n.kind === "tugas")?.health?.tone).toBe("warn");
    for (const changed of [{ ...task, workStage: "blocked" as const }, { ...task, dueDate: "2026-09-28" }]) expect(health([changed]).find(n => n.kind === "tugas")?.health?.tone).toBe("crit");
    expect(health([{ ...task, status: "selesai" }]).find(n => n.kind === "tugas")?.health?.tone).toBe("ok");
    expect(health([{ ...task, status: "draf", dueDate: "2026-09-28" }]).find(n => n.kind === "tugas")?.health?.tone).toBe("neutral");
  });
  it("uses all period assignments across projects to flag overload, without importing other projects into the graph", () => {
    const other = { ...task, id: "other", projectId: "elsewhere", assignments: [{ memberId: member.id, hours: 8 }] };
    const graph = workGraph(project, [member], [task, other], now, 0.9, false);
    expect(graph.nodes.find(n => n.kind === "karyawan")?.health).toMatchObject({ tone: "crit", label: "Melebihi kapasitas" });
    expect(graph.nodes.find(n => n.kind === "karyawan")?.health?.detail).toContain("12 jam");
    expect(graph.nodes.some(n => n.ref === other.id || n.ref === other.projectId)).toBe(false);
  });
  it("distinguishes full, near full, free and unknown capacity and excludes unaccepted proposals", () => {
    const person = (hours: number, available: number | null = 10, proposal = false) => health([{ ...task, assignments: [{ memberId: member.id, hours }], proposal }], available).find(n => n.kind === "karyawan")?.health;
    expect(person(10)).toMatchObject({ tone: "crit", label: "Kapasitas penuh" });
    expect(person(9)).toMatchObject({ tone: "warn", label: "Hampir penuh" });
    expect(person(8)?.tone).toBe("ok");
    expect(person(12, null)?.tone).toBe("neutral");
    expect(person(12, 0)?.tone).toBe("crit");
    expect(person(12, 10, true)?.tone).toBe("ok");
  });
  it("keeps the period capacity convention for completed task allocation", () => {
    const nodes = health([{ ...task, status: "selesai", assignments: [{ memberId: member.id, hours: 12 }] }]);
    expect(nodes.find(n => n.kind === "tugas")?.health?.tone).toBe("ok");
    expect(nodes.find(n => n.kind === "karyawan")?.health?.tone).toBe("crit");
  });
  it("keeps the root and progress accurate when completed tasks are hidden and handles an empty project", () => {
    const done: Task = { ...task, status: "selesai" };
    const graph = workGraph(project, [member], [done], now, 0.9, false);
    expect(graph.nodes).toHaveLength(1);
    expect(graph.nodes[0].health).toMatchObject({ tone: "ok", label: "Selesai" });
    expect(workGraph(project, [member], [done], now, 0.9, true).nodes).toHaveLength(3);
    expect(workGraph(project, [member], [], now, 0.9, false).nodes[0].health?.tone).toBe("neutral");
  });
  it("updates risk after deadline approval without altering original graph objects", () => {
    const overdue = { ...task, dueDate: "2026-09-28" };
    const base = buildGraph([member], [], [overdue], [project]);
    expect(graphStatus(base, [member], [overdue], now, 0.9).nodes.find(n => n.kind === "tugas")?.health?.tone).toBe("crit");
    expect(graphStatus(base, [member], [task], now, 0.9).nodes.find(n => n.kind === "tugas")?.health?.tone).toBe("warn");
    expect(base.nodes.every(n => n.health === undefined)).toBe(true);
  });
});
