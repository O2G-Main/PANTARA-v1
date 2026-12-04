import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { CoverageBar } from "./coverage-bar";

it("membedakan cakupan awal yang belum dicatat dari hasil hitung nol", () => {
  const pending = renderToStaticMarkup(createElement(CoverageBar, { target: 2 }));
  expect(pending).toContain("Cakupan awal belum tercatat");
  const zero = renderToStaticMarkup(createElement(CoverageBar, { target: 2, compact: true,
    coverage: { projected: 0, total: 0, contributions: 0, baseline: 0, contributorIds: [] } }));
  expect(zero).toContain("0 dari 2 anggota");
  expect(zero).toContain("2 anggota masih dibutuhkan");
});

it("menampilkan cakupan aktual saat target sudah terlampaui", () => {
  const html = renderToStaticMarkup(createElement(CoverageBar, { target: 2, compact: true,
    coverage: { projected: 3, total: 3, contributions: 1, baseline: 2, contributorIds: ["gita"] } }));
  expect(html).toContain("3 dari 2 anggota");
  expect(html).toContain("Target tercapai");
});
