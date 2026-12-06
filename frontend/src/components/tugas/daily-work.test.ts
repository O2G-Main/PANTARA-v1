import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEMBERS, NOW, TASKS } from "@/lib/demo/seed";

const { useDemo, useSession } = vi.hoisted(() => ({ useDemo: vi.fn(), useSession: vi.fn() }));
vi.mock("@/lib/demo/store", () => ({ useDemo }));
vi.mock("@/lib/session", () => ({ useSession }));

import { DailyWork } from "./daily-work";

beforeEach(() => {
  useSession.mockReturnValue({ memberId: "bima" });
  useDemo.mockReturnValue({
    tasks: [{ ...TASKS[0], status: "berjalan", assignments: [{ memberId: "bima", hours: 8 }] }],
    members: MEMBERS,
    now: NOW,
    today: "2026-09-29",
    settings: { reserveRatio: 0 },
  });
});

describe("Ringkasan tenggat anggota", () => {
  it("menampilkan tenggat pada tautan tugas tanpa kategori kosong", () => {
    const html = renderToStaticMarkup(createElement(DailyWork));
    expect(html).toContain("Tenggat tugas saya");
    expect(html).toContain("Tenggat 2 Okt");
    expect(html).toContain('href="/saya/tugas/TGS-0142"');
    expect(html).not.toContain("Tidak ada tugas pada kategori");
  });

  it("menjelaskan keadaan tanpa tugas aktif", () => {
    useDemo.mockReturnValue({ ...useDemo(), tasks: [] });
    const html = renderToStaticMarkup(createElement(DailyWork));
    expect(html).toContain("Belum ada tugas aktif");
    expect(html).not.toContain("daily-decision-grid");
  });
});
