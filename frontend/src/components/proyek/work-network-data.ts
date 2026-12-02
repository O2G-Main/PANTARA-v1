import type { Edge, Node } from "vis-network";
import type { Graph } from "@/lib/engine/graph";

const COLORS = {
  neutral: { border: "#6B6B68", background: "#ECECEA" },
  warn: { border: "#94580A", background: "#FDF4DC" },
  crit: { border: "#B91C1C", background: "#FCE9E9" },
  ok: { border: "#146C34", background: "#E8F5EC" },
};

export function networkData(graph: Graph): { nodes: Node[]; edges: Edge[] } {
  return {
    nodes: graph.nodes.map(node => {
      const color = COLORS[node.health?.tone ?? "neutral"];
      const words = node.label.split(/\s+/);
      const lines: string[] = [];
      for (const word of words) {
        if (!lines.length || lines[lines.length - 1].length + word.length > 22) lines.push(word);
        else lines[lines.length - 1] += ` ${word}`;
      }
      const competency = node.kind === "kompetensi";
      const profile = node.kind === "karyawan";
      const project = node.kind === "proyek";
      const square = project ? '<rect x="5" y="5" width="62" height="62" rx="16"' : '<circle cx="36" cy="36" r="29"';
      const inset = project ? '<rect x="12" y="12" width="48" height="48" rx="10"' : '<circle cx="36" cy="36" r="21"';
      const image = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72">${square} fill="white" stroke="${color.border}" stroke-width="3"${node.health?.tone === "neutral" ? ' stroke-dasharray="4 4"' : ""}/>${inset} fill="${color.background}"/></svg>`)}`;
      const accent = { border: "#FFFFFF", background: "#43958D" };
      return {
        id: node.id, label: profile || project ? lines.join("\n") : "",
        shape: competency ? "diamond" : profile ? "circularImage" : "image",
        image: profile ? node.photo || image : competency ? undefined : image,
        brokenImage: profile ? image : undefined,
        size: profile ? 30 : project ? 30 : competency ? 18 : 18,
        borderWidth: 3, borderWidthSelected: 4,
        color: competency ? { ...accent, highlight: accent, hover: accent } : { ...color, background: "#FFFFFF", highlight: { ...color, background: "#FFFFFF" }, hover: { ...color, background: "#FFFFFF" } },
        font: { face: "Onest, sans-serif", size: 14, color: "#141414" },
        imagePadding: profile ? 4 : 0,
        shapeProperties: { useBorderWithImage: profile, borderDashes: node.health?.tone === "neutral" },
      };
    }),
    edges: graph.edges.map((edge, index) => ({
      id: `edge:${index}`, from: edge.source, to: edge.target,
      width: edge.kind === "menguasai" ? 2 : 1, color: { color: edge.kind === "menguasai" ? "#83B1AA" : "#DDDFDC", highlight: "#0F766E", hover: "#0F766E", inherit: false },
    })),
  };
}
