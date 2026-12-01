import { describe, expect, it } from "vitest";
import { noticesFor } from "./notifications";
import { TASKS, MEMBERS } from "./seed";
import { DEFAULT_SETTINGS } from "@/lib/engine/score";
import type { DemoState } from "./store";
import type { Account } from "@/lib/session";

describe("workspace notifications", () => {
  const account: Account = { email: "bima@pantara.id", name: "Bima", role: "karyawan", title: "Anggota", initials: "B", memberId: "bima", home: "/saya" };
  const comment = { id: "comment-1", author: "Manajer", at: "2026-09-29", text: "Periksa pekerjaan", mentions: ["bima"] };
  const state: DemoState = { tasks: [{ ...TASKS[0], status: "berjalan", assignments: [{ memberId: "bima", hours: 2 }], comments: [comment, comment] }], members: MEMBERS, projects: [], competencies: [], decisions: [], settings: DEFAULT_SETTINGS, flowStart: {}, readNotifications: [] };
  it("deduplicates mention events and sends them to their recipient", () => {
    const notices = noticesFor(state, account);
    expect(notices.filter(notice => notice.id.startsWith("mention-"))).toHaveLength(1);
    expect(notices.find(notice => notice.id.startsWith("mention-"))?.href).toContain("/saya/tugas/");
    expect(noticesFor(state, { ...account, memberId: "dimas" }).filter(notice => notice.id.startsWith("mention-"))).toHaveLength(0);
  });
  it("distinguishes a proposal from an active assignment", () => {
    expect(noticesFor(state, account).some(notice => notice.id.startsWith("assigned-"))).toBe(true);
    const offer: DemoState = { ...state, tasks: [{ ...state.tasks[0], status: "menunggu", proposal: true }] };
    expect(noticesFor(offer, account).some(notice => notice.id.startsWith("assigned-"))).toBe(false);
    expect(noticesFor(offer, account).some(notice => notice.id.startsWith("masuk-"))).toBe(true);
  });
});
