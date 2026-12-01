import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { monthsEnding } from "@/lib/hr/trend";
import { ScoreTrend } from "./score-trend";

function render(scores: (number | null)[]) {
  const points = monthsEnding("2026-09").map((period, index) => ({ period, score: scores[index], detail: period }));
  return renderToStaticMarkup(createElement(ScoreTrend, { points, label: "Tren skor" }));
}

it("labels individual month buttons, including a single recorded zero score", () => {
  const html = render([null, null, null, null, null, 0]);
  expect(html.match(/<button /g)).toHaveLength(6);
  expect(html).toContain('aria-label="September 2026, skor 0 dari 100" aria-pressed="true"');
  expect(html).toContain('aria-label="Agustus 2026, belum ada skor lengkap"');
  expect(html).toContain("0 / 100");
});

it("joins adjacent measured months and leaves reporting gaps open", () => {
  const lines = (scores: (number | null)[]) => (render(scores).match(/<line /g) ?? []).length;
  const gridLines = lines([null, null, null, null, null, null]);
  expect(lines([null, null, 60, null, 70, 75])).toBe(gridLines + 1);
  expect(lines([null, null, 60, 65, 70, 75])).toBe(gridLines + 3);
});
