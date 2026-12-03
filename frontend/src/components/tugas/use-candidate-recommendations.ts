"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { CandidateExplanations, CandidatesPayload } from "@/lib/recommendation-contract";
import type { PresetId } from "@/lib/demo/types";
import { loadCandidateExplanations } from "@/lib/load-candidate-explanations";

type RankingState = { key: string; status: "ready"; data: CandidatesPayload } | { key: string; status: "error"; message: string };

export function useCandidateRecommendations({ taskId, preset, revision, enabled }: { taskId: string; preset: PresetId; revision: string; enabled: boolean }) {
  const [attempt, setAttempt] = useState(0);
  const [ranking, setRanking] = useState<RankingState | null>(null);
  const [explanationAttempt, setExplanationAttempt] = useState({ key: "", count: 0 });
  const [narration, setNarration] = useState<{ key: string; value: CandidateExplanations } | null>(null);
  const key = JSON.stringify([taskId, preset, revision, attempt]);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    void api.tasks.candidates(taskId, preset, controller.signal).then(data => {
      if (!controller.signal.aborted) setRanking({ key, status: "ready", data });
    }).catch(error => {
      if (!controller.signal.aborted) setRanking({ key, status: "error", message: error instanceof ApiError ? error.message : "Rekomendasi belum dapat dimuat. Coba lagi." });
    });
    return () => controller.abort();
  }, [key, taskId, preset, enabled]);

  const current = ranking?.key === key ? ranking : null;
  const data = current?.status === "ready" ? current.data : null;
  const retried = explanationAttempt.key === key ? explanationAttempt.count : 0;
  const narrationKey = JSON.stringify([key, retried]);
  useEffect(() => {
    if (!enabled || !data?.recommendationId || (!retried && data.explanations?.status !== "pending")) return;
    const controller = new AbortController();
    void loadCandidateExplanations(data, controller.signal, api.tasks.candidateExplanations, value => {
      setNarration({ key: narrationKey, value });
    });
    return () => controller.abort();
  }, [data, enabled, retried, narrationKey]);

  const explanations = narration?.key === narrationKey ? narration.value : retried ? { status: "pending" as const, items: data?.explanations?.items ?? [] } : data?.explanations;
  return {
    data,
    status: current?.status ?? "loading",
    message: current?.status === "error" ? current.message : "",
    explanations,
    retry: () => setAttempt(value => value + 1),
    retryExplanations: () => setExplanationAttempt({ key, count: retried + 1 }),
  };
}
