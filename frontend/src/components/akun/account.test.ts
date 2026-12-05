import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const { useSession, useDemo } = vi.hoisted(() => ({ useSession: vi.fn(), useDemo: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/lib/session", () => ({ useSession, clearSession: vi.fn(), setSessionUser: vi.fn() }));
vi.mock("@/lib/demo/store", () => ({ useDemo }));
vi.mock("@/lib/api", () => ({ DATA_MODE: "mock", api: {}, ApiError: class extends Error {} }));

import { Account } from "./account";

beforeEach(() => {
  useDemo.mockReturnValue({ state: null, memberById: () => undefined, competencies: [], names: {}, loading: false, dispatch: vi.fn() });
  useSession.mockReturnValue({ name: "Krisna Panca", initials: "KP", title: "Manager", email: "manager@pantara.id" });
});

describe("Akun dalam mode pratinjau", () => {
  it("shows fixed identity without fake save, password, or notification controls", () => {
    const html = renderToStaticMarkup(createElement(Account));
    expect(html).toContain("Krisna Panca");
    expect(html).toContain("manager@pantara.id");
    expect(html).toContain("Identitas akun ini dikelola HR ruang kerja.");
    expect(html).toContain("Keluar dari browser ini");
    expect(html).not.toContain("Simpan identitas");
    expect(html).not.toContain("Edit profil");
    expect(html).not.toContain("Keluar semua perangkat</button>");
    expect(html).not.toContain('type="password"');
    expect(html).not.toContain('type="checkbox"');
  });

  it("merges the work profile into the account page for members", () => {
    const member = { id: "bima", name: "Bima Pradana", initials: "BP", role: "Backend", email: "karyawan@pantara.id", availableHours: 32, leaveDates: [], weeklyLimit: 40, competencies: [], prefers: [], avoids: [], access: "anggota" };
    useDemo.mockReturnValue({
      state: null,
      memberById: (id: string) => (id === "bima" ? member : undefined),
      competencies: [{ id: "backend-api", name: "Backend API", category: "Backend" }],
      names: { "backend-api": "Backend API" },
      loading: false,
      dispatch: vi.fn(),
    });
    useSession.mockReturnValue({ name: "Bima", initials: "BP", title: "Karyawan", email: "karyawan@pantara.id", memberId: "bima" });
    const html = renderToStaticMarkup(createElement(Account));
    expect(html).toContain("Keahlian dan minat");
    expect(html).toContain("Backend API");
    expect(html).not.toContain('href="/saya/profil"');
    expect(html).toContain("Edit profil");
  });

  it("hides the work profile for accounts without a member record", () => {
    expect(renderToStaticMarkup(createElement(Account))).not.toContain("Keahlian dan minat");
  });
});
