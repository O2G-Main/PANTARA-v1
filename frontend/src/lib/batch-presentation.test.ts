import { expect, it } from "vitest";
import { groupBatchPairs, recipientImpact, normalizeBatchReview } from "./batch-presentation";
import { MEMBERS, TASKS } from "./demo/seed";

const member = { ...MEMBERS[0], id: "batch-person", availableHours: 32 };
const task = { ...TASKS.find(task => task.dna)!, id: "batch-one", status: "belum" as const, assignments: [] };
const one = { ...task, dna: { ...task.dna!, effortHours: 4 } };
const two = { ...task, id: "batch-two", dna: { ...task.dna!, effortHours: 3 } };
it("groups by recipient once, retaining pairs and separating unresolved recipients", () => {
  const pairs = [{ task: one, memberId: member.id, score: .7 }, { task: two, memberId: member.id, score: .6 }, { task, memberId: null, score: 0 }, { task, memberId: "missing", score: .5 }];
  const result = groupBatchPairs(pairs, [member], []);
  expect(result.recipients).toHaveLength(1);
  expect(result.recipients[0].pairs).toEqual(pairs.slice(0, 2));
  expect(result.unresolved).toEqual(pairs.slice(2));
  expect(pairs).toHaveLength(4);
});
it("updates combined hours from only checked tasks, including overload and unknown availability", () => {
  const group = { member, current: 28, pairs: [{ task: one, memberId: member.id, score: .7 }, { task: two, memberId: member.id, score: .6 }] };
  expect(recipientImpact(group, [one.id, two.id])).toMatchObject({ total: 35, added: 7, excess: 3, status: { tone: "crit" } });
  expect(recipientImpact(group, [two.id])).toMatchObject({ total: 31, added: 3, excess: 0 });
  expect(recipientImpact(group, [])).toMatchObject({ total: 28, added: 0 });
  expect(recipientImpact({ ...group, member: { ...member, availableHours: null } }, [one.id]).status.label).toBe("Ketersediaan belum diisi");
});
it("shows full-proposal overload groups first without changing the proposed assignments", () => {
  const low = { ...member, id: "low", availableHours: 2 };
  const pairs = [{ task: one, memberId: member.id, score: .9 }, { task: two, memberId: low.id, score: .8 }];
  const result = groupBatchPairs(pairs, [member, low], []);
  expect(result.recipients.map(group => group.member.id)).toEqual(["low", member.id]);
  expect(result.recipients[0].pairs[0]).toBe(pairs[1]);
  expect(result.recipients[1].pairs[0]).toBe(pairs[0]);
});

it("keeps server narrative and member references intact, rejecting malformed or duplicate metadata", () => {
  const remote = { summary: "Jam kerja berbenturan dengan jadwal acara.", candidates: [{ memberId: "person-from-server", reasons: ["Berpengalaman menangani acara"], blockers: ["Cuti pada tanggal pelaksanaan"] }] };
  expect(normalizeBatchReview(remote)).toEqual(remote);
  expect(normalizeBatchReview(undefined)).toBeUndefined();
  expect(normalizeBatchReview({ ...remote, candidates: [{ ...remote.candidates[0], reasons: "not-an-array" }] })).toBeUndefined();
  expect(normalizeBatchReview({ ...remote, candidates: [remote.candidates[0], remote.candidates[0]] })).toBeUndefined();
  expect(normalizeBatchReview({ summary: "", candidates: [] })).toBeUndefined();
  expect(normalizeBatchReview({ ...remote, candidates: [{ ...remote.candidates[0], blockers: [null] }] })).toBeUndefined();
});
