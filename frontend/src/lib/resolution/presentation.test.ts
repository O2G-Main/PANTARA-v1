import { describe, expect, it } from "vitest";
import { isOwnApproval, visibleResolution } from "./presentation";
import type { ResolutionPlan } from "./types";

const plan: ResolutionPlan = { schemaVersion: 1, id: "p", revision: "r", status: "applied", approvals: [], createdBy: "manager", createdAt: "", updatedAt: "", input: { taskId: "t", strategy: "split", reason: "Pembagian tugas", changes: [], parts: [] } };

describe("resolution visibility", () => {
  it("does not treat absent member IDs as ownership", () => {
    expect(isOwnApproval({ kind: "participant", status: "pending" }, { role: "hr" })).toBe(false);
    expect(visibleResolution(plan, { role: "hr" }, [])).toBe(false);
    expect(visibleResolution(plan, null, [])).toBe(false);
  });
  it("shows requests only to the intended participant or HR", () => {
    const pending = { ...plan, status: "waiting" as const, approvals: [{ kind: "participant" as const, status: "pending" as const, memberId: "hana" }] };
    expect(visibleResolution(pending, { role: "freelancer", memberId: "hana" }, [])).toBe(true);
    expect(visibleResolution(pending, { role: "employee", memberId: "bima" }, [])).toBe(false);
    expect(visibleResolution({ ...pending, approvals: [{ kind: "hr", status: "pending" }] }, { role: "hr" }, [])).toBe(true);
    expect(visibleResolution({ ...pending, status: "draft" }, { role: "freelancer", memberId: "hana" }, [])).toBe(false);
  });
  it("keeps applied support visible to its member and plans visible to managers", () => {
    expect(visibleResolution({ ...plan, input: { ...plan.input, support: { memberId: "hana", hours: 2, note: "Aider" } } }, { role: "freelancer", memberId: "hana" }, [])).toBe(true);
    expect(visibleResolution(plan, { role: "manager" }, [])).toBe(true);
  });
});
