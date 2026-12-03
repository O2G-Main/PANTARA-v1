import { afterEach, expect, it, vi } from "vitest";
import { loadCandidateExplanations } from "./load-candidate-explanations";
import type { CandidateExplanations, CandidatesPayload } from "./recommendation-contract";
import { TASKS } from "./demo/seed";

const snapshot: CandidatesPayload = { task: TASKS[0], candidates: [], filtered: [], weights: { k: .35, c: .25, a: .15, r: .15, f: .1 }, overrun: { ratio: 1.5, n: 0, estimated: true }, recommendationId: "one", explanations: { status: "pending", items: [] } };
afterEach(() => vi.useRealTimers());

it("polls narration separately and stops as soon as it is ready", async () => {
  vi.useFakeTimers();
  const fetch = vi.fn().mockResolvedValueOnce({ explanations: { status: "pending", items: [] } }).mockResolvedValueOnce({ explanations: { status: "ready", items: [] } });
  const updates: CandidateExplanations[] = [];
  const result = loadCandidateExplanations(snapshot, new AbortController().signal, fetch, value => updates.push(value));
  await vi.runAllTimersAsync(); await result;
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(updates.at(-1)?.status).toBe("ready");
});
it("bounds slow polling and does not keep requesting indefinitely", async () => {
  vi.useFakeTimers();
  const fetch = vi.fn().mockResolvedValue({ explanations: { status: "pending", items: [] } });
  const update = vi.fn();
  const result = loadCandidateExplanations(snapshot, new AbortController().signal, fetch, update);
  await vi.runAllTimersAsync(); await result;
  expect(fetch).toHaveBeenCalledTimes(6);
  expect(update).toHaveBeenLastCalledWith({ status: "unavailable", items: [] });
});
it("aborts pending timers and ignores replies after a task/preset change", async () => {
  vi.useFakeTimers();
  const controller = new AbortController(), fetch = vi.fn(), update = vi.fn();
  const result = loadCandidateExplanations(snapshot, controller.signal, fetch, update);
  controller.abort(); await vi.runAllTimersAsync(); await result;
  expect(fetch).not.toHaveBeenCalled(); expect(update).not.toHaveBeenCalled();
});
it("retains already validated partial narratives when the service fails", async () => {
  const item = { memberId: "bima", source: "ai" as const, summary: "Penjelasan", reasonIndexes: [0], cautionIndexes: [] };
  const update = vi.fn();
  await loadCandidateExplanations({ ...snapshot, explanations: { status: "ready", items: [item] } }, new AbortController().signal, vi.fn().mockRejectedValue(new Error("offline")), update);
  expect(update).toHaveBeenLastCalledWith({ status: "unavailable", items: [item] });
});
