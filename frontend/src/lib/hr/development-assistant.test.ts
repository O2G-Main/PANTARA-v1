import { expect, it } from "vitest";
import cases from "../../../../docs/fixtures/hr-development-cases.json";
import { developmentOptions, readDevelopmentNeed, type Approach } from "./development-assistant";

const skills = cases.map(item => item.competency);
it.each(cases)("membaca kebutuhan dan membatasi opsi pada dukungan di $division", item => {
  expect(readDevelopmentNeed(item.need, skills)).toEqual({ competencyId: item.competency.id });
  const available = item.resources as Approach[];
  const options = developmentOptions(item.need, [...available, ...available]);
  expect(options.map(option => option.id)).toEqual(item.expectedOptions);
  for (const option of options) expect([option.evidence, option.reason, option.support, option.action].every(Boolean)).toBe(true);
});

it("meminta klarifikasi untuk hambatan akses, kebutuhan ambigu, dan kompetensi di luar katalog", () => {
  for (const need of ["Akses rekonsiliasi bank diblokir", "Rekonsiliasi bank dan pengujian E2E", "Kelola proyek"]) {
    expect(readDevelopmentNeed(need, skills)).toHaveProperty("question");
  }
  expect(developmentOptions("Praktik kerja", [])).toEqual([]);
});
