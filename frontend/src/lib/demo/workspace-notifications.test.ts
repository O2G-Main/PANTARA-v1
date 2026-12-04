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
  it("routes leave approval to its dedicated page and results only to the affected employee", () => {
    const leave = { id: "leave-flow", start: "2026-10-01", end: "2026-10-02", type: "izin" as const, reason: "Keperluan pribadi", requestedAt: "2026-09-29", manager: "menunggu" as const, hr: "menunggu" as const };
    const pending = { ...state, members: state.members.map(member => member.id === "bima" ? { ...member, leaveRequests: [leave] } : member) };
    const manager = { ...account, role: "manager" as const, memberId: undefined };
    expect(noticesFor(pending, manager).find(notice => notice.id === "leave-manager-leave-flow")?.href).toBe("/cuti?request=leave-flow");
    const approved = { ...pending, members: pending.members.map(member => member.id === "bima" ? { ...member, leaveRequests: [{ ...leave, manager: "disetujui" as const, hr: "disetujui" as const }] } : member) };
    expect(noticesFor(approved, account).find(notice => notice.id === "leave-result-leave-flow-disetujui")?.href).toBe("/saya/cuti");
    expect(noticesFor(approved, { ...account, memberId: "dimas" }).some(notice => notice.id.startsWith("leave-result-"))).toBe(false);
  });

});
