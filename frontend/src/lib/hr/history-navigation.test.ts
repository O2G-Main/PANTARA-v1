import { describe, expect, it } from "vitest";
import { historyHref, historyMemberHref, historyParams } from "./history-navigation";

describe("navigasi laporan HR", () => {
  it.each([["Teknis", "Platform"], ["Teknis", null], [null, null]])("mempertahankan tautan tim lama %s / %s", (division, team) => {
    const teamKey = JSON.stringify([division, team]);
    const params = historyParams(new URLSearchParams({ group: "team", groupKey: teamKey, month: "2026-09" }));
    expect(params.get("group")).toBe("division");
    expect(params.get("groupKey")).toBe(JSON.stringify(division));
    expect(params.get("teamKey")).toBe(teamKey);
    expect(params.get("month")).toBe("2026-09");
  });

  it("tautan lama yang rusak tetap membuka ringkasan divisi", () => {
    const params = historyParams(new URLSearchParams({ group: "team", groupKey: "[1,2]" }));
    expect([...params]).toEqual([["group", "division"]]);
  });

  it("detail anggota dan tautan kembali mempertahankan bukti, divisi, dan filter", () => {
    const input = new URLSearchParams({ group: "division", groupKey: '"Desain"', section: "members", segment: "pending", team: "Produk" });
    const member = new URL(historyHref(input, { member: "hana" }), "https://example.test");
    const back = new URL(historyHref(member.searchParams, { member: "" }), member);
    expect(back.searchParams.toString()).toEqual(input.toString());
    expect(input.has("member")).toBe(false);
  });
});

it("kembali dari rincian bulan historis memulihkan bulan dan filter laporan asal", () => {
  const params = new URLSearchParams({ month: "2026-09", group: "division", teamKey: '["Desain","Produk"]', segment: "late", employment: "freelancer" });
  const detail = new URL(historyMemberHref(params, "2026-09", "hana", "2026-07"), "https://example.test");
  expect(detail.searchParams.get("month")).toBe("2026-07");
  const back = new URL(historyMemberHref(detail.searchParams, "2026-08", ""), detail);
  expect(back.searchParams.toString()).toBe(params.toString());
});
