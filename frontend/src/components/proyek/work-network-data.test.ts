import { describe, expect, it } from "vitest";
import { COMPETENCIES, MEMBERS, PROJECTS, TASKS } from "@/lib/demo/seed";
import { workGraph } from "@/lib/engine/graph-status";
import { networkData } from "./work-network-data";

describe("work network presentation", () => {
  it("preserves graph identifiers, full names and every relationship for selection and navigation", () => {
    const graph = workGraph(PROJECTS[0], MEMBERS, TASKS, "2026-09-29T09:15:00+07:00", 0.9, true);
    const data = networkData(graph);
    expect(data.nodes.map(node => node.id)).toEqual(graph.nodes.map(node => node.id));
    expect(data.nodes.filter(node => node.label).map(node => [node.id, node.label?.replace(/\n/g, " ")])).toEqual(graph.nodes.filter(node => node.kind === "proyek" || node.kind === "karyawan").map(node => [node.id, node.label]));
    expect(data.edges.map(edge => [edge.from, edge.to])).toEqual(graph.edges.map(edge => [edge.source, edge.target]));
    expect(new Set([...data.nodes, ...data.edges].map(item => item.id)).size).toBe(data.nodes.length + data.edges.length);
  });
  it("keeps status colors when selected and distinguishes work, tasks and profiles by shape and size", () => {
    const graph = workGraph(PROJECTS[0], MEMBERS, TASKS, "2026-09-29T09:15:00+07:00", 0.9, true);
    const data = networkData(graph);
    for (const node of data.nodes) {
      expect(node.color).toMatchObject({ highlight: { border: expect.any(String) }, hover: { border: expect.any(String) } });
      const source = graph.nodes.find(item => item.id === node.id)!;
      if (source.kind === "proyek") expect(node.shape).toBe("image");
      if (source.kind === "tugas") expect(node.size).toBe(18);
      if (source.kind === "karyawan") expect(node.size).toBe(30);
      if (source.health?.tone === "crit") expect(node.color).toMatchObject({ border: "#B91C1C", highlight: { border: "#B91C1C" } });
    }
  });
  it("includes only competencies required by this work and keeps skill links distinct", () => {
    const graph = workGraph(PROJECTS[0], MEMBERS, TASKS, "2026-09-29T09:15:00+07:00", 0.9, true, COMPETENCIES);
    const required = new Set(TASKS.filter(task => task.projectId === PROJECTS[0].id).flatMap(task => task.dna?.requirements.map(item => item.competencyId) ?? []));
    expect(graph.nodes.filter(node => node.kind === "kompetensi").map(node => node.ref).sort()).toEqual(COMPETENCIES.filter(item => required.has(item.id)).map(item => item.id).sort());
    const data = networkData(graph);
    for (const node of graph.nodes.filter(item => item.kind === "kompetensi")) expect(data.nodes.find(item => item.id === node.id)).toMatchObject({ shape: "diamond", label: "", color: { background: "#43958D" } });
    expect(graph.nodes.filter(node => node.kind === "proyek").map(node => node.ref)).toEqual([PROJECTS[0].id]);
  });
  it("reflects a changed member profile photo without using a separate graph portrait", () => {
    const project = PROJECTS[0];
    const member = { ...MEMBERS[0], photo: "/updated-profile-photo.jpg" };
    const task = { ...TASKS[0], projectId: project.id, assignments: [{ memberId: member.id, hours: 3 }] };
    const graph = workGraph(project, [member], [task], "2026-09-29T09:15:00+07:00", 0.9, true);
    expect(networkData(graph).nodes.find(node => node.id === `karyawan:${member.id}`)).toMatchObject({ shape: "circularImage", image: member.photo });
  });
});
