import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RecommendationFactors, RecommendationScore, RecommendationWeights } from "./recommendation-score";
import { PRESETS, effectiveWeights } from "@/lib/engine/score";

describe("recommendation explanations", () => {
  it("labels a ratio as task matching percentage, including a genuine zero", () => {
    const html = renderToStaticMarkup(createElement(RecommendationScore, { value: .68 }));
    expect(html).toContain("Kecocokan tugas");
    expect(html).toContain("68%");
    expect(html).not.toContain("0,68");
    expect(renderToStaticMarkup(createElement(RecommendationScore, { value: 0 }))).toContain("0%");
  });
  it("distinguishes positive risk magnitude from the subtractive weight", () => {
    const html = renderToStaticMarkup(createElement(RecommendationFactors, {
      factors: { k: .7, c: .8, a: 1, r: .5, f: .5 }, weights: PRESETS.seimbang.weights,
    }));
    expect(html).toContain("Risiko benturan tenggat");
    expect(html).toContain("50%");
    expect(html).toContain("Bobot pengurang");
    expect(html).toContain("10%");
    expect(html).not.toContain("-50%");
    expect(html).toContain("bukan peluang keberhasilan atau penilaian kinerja");
  });
  it("explains the actual complex-task weights and the optional knowledge-spreading bonus", () => {
    const html = renderToStaticMarkup(createElement(RecommendationWeights, { weights: effectiveWeights("seimbang", 2) }));
    expect(html).toContain("Kesesuaian keahlian");
    expect(html).toContain("45%");
    expect(html).toContain("20%");
    const spread = renderToStaticMarkup(createElement(RecommendationWeights, { weights: PRESETS.sebar.weights, bonus: PRESETS.sebar.spreadBonus }));
    expect(spread).toContain("bonus 20 poin");
    expect(spread).not.toContain("0,20");
  });
});
