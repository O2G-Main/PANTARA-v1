import { describe, expect, it } from "vitest";
import { date, dayDate, shortDate, time } from "./format";

describe("format tanggal", () => {
  it("tanggal valid diformat", () => {
    expect(shortDate("2026-10-02T00:00:00+07:00")).toBe("2 Okt");
  });
  it("tanggal kosong atau tidak valid tidak melempar", () => {
    for (const fn of [date, shortDate, dayDate, time]) {
      expect(fn("")).toBe("belum diisi");
      expect(fn("bukan-tanggal")).toBe("belum diisi");
    }
  });
});
