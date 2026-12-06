import { describe, expect, it } from "vitest";
import { buildConfirmTaskDnaPayload, parseTaskDna } from "./task-dna-contract";

const raw = {
  version: 2, status: "proposal", model: "jev", prompt: "task-dna-v1",
  requirements: [{ competencyId: "skill-1", level: 2, p: 0.8, reviewRequired: true }],
  complexity: 2, effortSize: "M", effortHours: 6,
  dependencies: [{ taskId: "task-2", p: 0.7, status: "review" }],
  reviewRequired: true, confirmed: false,
} as const;

describe("Task DNA API contract", () => {
  it("parses a raw proposal and preserves nullable manual fields", () => {
    expect(parseTaskDna(raw)).toEqual(raw);
    expect(parseTaskDna({ ...raw, status: "manual_required", model: null, requirements: [], complexity: null, effortSize: null, effortHours: null, dependencies: [] })).toMatchObject({ complexity: null, effortSize: null, requirements: [] });
  });

  it.each([
    { ...raw, version: true },
    { ...raw, requirements: [{ ...raw.requirements[0], p: 2 }] },
    { ...raw, dependencies: [{ ...raw.dependencies[0], status: "maybe" }] },
    { ...raw, effortSize: "XXL" },
  ])("rejects malformed raw responses", (value) => expect(() => parseTaskDna(value)).toThrow("tidak valid"));

  it("builds the exact manager confirmation payload", () => {
    expect(buildConfirmTaskDnaPayload(parseTaskDna(raw), parseTaskDna(raw).requirements, 3, "L", parseTaskDna(raw).dependencies)).toEqual({
      version: 2,
      requirements: [{ competencyId: "skill-1", level: 2 }],
      complexity: 3,
      effortSize: "L",
      dependencies: [{ taskId: "task-2" }],
    });
  });
});
