import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { CandidateExplanation } from "./candidate-explanation";
import { TASKS, MEMBERS } from "@/lib/demo/seed";
import { rankCandidates } from "@/lib/engine/score";

const candidate = rankCandidates(TASKS.find(task => task.id === "TGS-0143")!, MEMBERS, TASKS).candidates[0];
it("escapes dynamic narration and resolves evidence from computed facts", () => {
  const html = renderToStaticMarkup(createElement(CandidateExplanation, { candidate, explanations: { status: "ready", items: [{ memberId: candidate.member.id, source: "ai", summary: "<script>alert(1)</script>", reasonIndexes: [0], cautionIndexes: [] }] } }));
  expect(html).toContain("&lt;script&gt;"); expect(html).not.toContain("<script>");
  expect(html).toContain(candidate.reasons[0]); expect(html).toContain("Bukti yang digunakan");
});
it("keeps pending and unavailable narration distinct from computed results", () => {
  const render = (status: "pending" | "unavailable") => renderToStaticMarkup(createElement(CandidateExplanation, { candidate, explanations: { status, items: [] } }));
  expect(render("pending")).toContain("Ringkasan sedang disiapkan");
  expect(render("unavailable")).toContain("Gunakan alasan perhitungan");
});
