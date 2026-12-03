import { describe, expect, it, vi, afterEach } from "vitest";
import { TASKS, MEMBERS } from "./demo/seed";
import { DEFAULT_SETTINGS, PRESETS, rankCandidates } from "./engine/score";
import { parseCandidatesPayload, parseCandidateExplanations, RecommendationContractError, type CandidatesPayload } from "./recommendation-contract";
import { api } from "./api";

function fixture(): CandidatesPayload {
  const task = structuredClone(TASKS.find(task => task.id === "TGS-0143")!);
  task.dna!.confirmed = true;
  const ranked = rankCandidates(task, structuredClone(MEMBERS), TASKS, DEFAULT_SETTINGS);
  return { schemaVersion: 1, recommendationId: "ranking-1", preset: "seimbang", task, candidates: ranked.candidates, filtered: ranked.filtered,
    weights: PRESETS.seimbang.weights, overrun: { ratio: 1.5, n: 0, estimated: true }, explanations: { status: "pending", items: [] } };
}
afterEach(() => vi.unstubAllGlobals());

describe("candidate API validation", () => {
  it("keeps server task estimates, factor values and ordered results authoritative", () => {
    const value = fixture();
    value.task.dna!.effortHours = 17;
    value.task.description = ""; value.task.dna!.model = ""; value.task.dna!.prompt = "";
    value.candidates[0].member.role = "";
    const parsed = parseCandidatesPayload(value, value.task.id, "seimbang");
    expect(parsed.task.dna!.effortHours).toBe(17);
    expect(parsed.candidates).toBe(value.candidates);
    expect(parsed.explanations?.status).toBe("pending");
  });
  it("rejects wrong-task/preset, non-finite or percentage-scale scores and malformed nested data", () => {
    for (const mutate of [
      (v: CandidatesPayload) => { v.task.id = "other"; },
      (v: CandidatesPayload) => { v.preset = "tenggat"; },
      (v: CandidatesPayload) => { v.candidates[0].score = 68; },
      (v: CandidatesPayload) => { v.candidates[0].factors.a = NaN; },
      (v: CandidatesPayload) => { v.task.dna!.effortHours = 0; },
      (v: CandidatesPayload) => { v.candidates.push(v.candidates[0]); },
      (v: CandidatesPayload) => { v.candidates[0].member.availableHours = -1; },
    ]) {
      const value = fixture(); mutate(value);
      expect(() => parseCandidatesPayload(value, "TGS-0143", "seimbang")).toThrow(RecommendationContractError);
    }
  });
  it("accepts legacy deterministic reasons without requiring an AI endpoint", () => {
    const value = fixture(); delete value.explanations; delete value.recommendationId; delete value.schemaVersion;
    expect(parseCandidatesPayload(value, value.task.id).explanations).toBeUndefined();
  });
  it("discards invalid AI references while retaining valid computed results", () => {
    const value = fixture();
    value.explanations = { status: "ready", items: [{ memberId: value.candidates[0].member.id, source: "ai", summary: "Ringkasan", reasonIndexes: [999], cautionIndexes: [] }] };
    const result = parseCandidatesPayload(value, value.task.id);
    expect(result.candidates).toBe(value.candidates);
    expect(result.explanations).toEqual({ status: "unavailable", items: [] });
  });
  it("binds AI narration to one snapshot and one candidate, with usable evidence", () => {
    const snapshot = fixture();
    const value = { taskId: snapshot.task.id, recommendationId: snapshot.recommendationId!, explanations: { status: "ready", items: [{ memberId: snapshot.candidates[0].member.id, source: "ai", summary: "Jam kosong cukup untuk tugas ini.", reasonIndexes: [0], cautionIndexes: [] }] } };
    expect(parseCandidateExplanations(value, snapshot).explanations.items).toHaveLength(1);
    for (const invalid of [
      { ...value, recommendationId: "old-snapshot" },
      { ...value, taskId: "other-task" },
      { ...value, explanations: { ...value.explanations, items: [{ ...value.explanations.items[0], memberId: "unknown" }] } },
      { ...value, explanations: { ...value.explanations, items: [{ ...value.explanations.items[0], reasonIndexes: [] }] } },
    ]) expect(() => parseCandidateExplanations(invalid, snapshot)).toThrow(RecommendationContractError);
  });
  it("API adapters reject bad rankings and pass the abort signal and snapshot ID", async () => {
    const snapshot = fixture(), controller = new AbortController();
    const fetch = vi.fn().mockResolvedValueOnce(Response.json(snapshot)).mockResolvedValueOnce(Response.json({ taskId: snapshot.task.id, recommendationId: snapshot.recommendationId, explanations: { status: "ready", items: [] } }));
    vi.stubGlobal("fetch", fetch);
    await api.tasks.candidates(snapshot.task.id, "seimbang", controller.signal);
    await api.tasks.candidateExplanations(snapshot, controller.signal);
    expect(fetch.mock.calls[0][1].signal).toBe(controller.signal);
    expect(fetch.mock.calls[1][0]).toContain("/candidates/explanations?recommendationId=ranking-1");
    fetch.mockResolvedValueOnce(Response.json({ ...snapshot, task: { ...snapshot.task, id: "wrong" } }));
    await expect(api.tasks.candidates(snapshot.task.id)).rejects.toMatchObject({ code: "invalid_recommendation" });
  });
});
