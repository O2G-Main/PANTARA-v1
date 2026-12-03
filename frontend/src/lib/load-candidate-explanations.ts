import type { CandidateExplanations, CandidatesPayload } from "./recommendation-contract";

type FetchExplanation = (snapshot: CandidatesPayload, signal: AbortSignal) => Promise<{ explanations: CandidateExplanations }>;

function pause(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const abort = () => { clearTimeout(timer); reject(new DOMException("Aborted", "AbortError")); };
    const timer = setTimeout(() => { signal.removeEventListener("abort", abort); resolve(); }, ms);
    signal.addEventListener("abort", abort, { once: true });
  });
}

/** A slow/unavailable narration must never withhold the deterministic ranking. */
export async function loadCandidateExplanations(snapshot: CandidatesPayload, signal: AbortSignal, fetch: FetchExplanation, onUpdate: (value: CandidateExplanations) => void) {
  let current = snapshot.explanations ?? { status: "unavailable" as const, items: [] };
  for (let attempt = 0; attempt < 6; attempt++) {
    if (signal.aborted) return;
    try {
      if (current.status === "pending") await pause(Math.max(1000, current.retryAfterMs ?? 1500), signal);
      const response = await fetch(snapshot, signal);
      if (signal.aborted) return;
      current = response.explanations;
      onUpdate(current);
      if (current.status !== "pending") return;
    } catch {
      if (!signal.aborted) onUpdate({ status: "unavailable", items: current.items });
      return;
    }
  }
  if (!signal.aborted) onUpdate({ status: "unavailable", items: current.items });
}
