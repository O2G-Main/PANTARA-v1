import { expect, it } from "vitest";
import { onboardingDates } from "./onboarding";

it("menghitung tenggat tiga tahap berdasarkan hari kalender melintasi pergantian tahun", () => {
  expect(onboardingDates("2026-12-04")).toEqual({
    30: "2027-01-03", 60: "2027-02-02", 90: "2027-03-04",
  });
});

it.each(["", "2026-02-29", "2026-04-31", "9999-12-31"])("menolak tanggal mulai invalid %s", value => {
  expect(onboardingDates(value)).toBeNull();
});
