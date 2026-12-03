import type { Candidate, FilteredOut } from "./engine/score";
import type { PresetId, Task, Weights } from "./demo/types";

interface CandidateNarrative {
  memberId: string;
  source: "ai";
  summary: string;
  reasonIndexes: number[];
  cautionIndexes: number[];
}

export interface CandidateExplanations {
  status: "pending" | "ready" | "unavailable";
  items: CandidateNarrative[];
  retryAfterMs?: number;
}

export interface CandidatesPayload {
  schemaVersion?: 1;
  recommendationId?: string;
  preset?: PresetId;
  generatedAt?: string;
  task: Task;
  candidates: Candidate[];
  filtered: FilteredOut[];
  weights: Weights;
  overrun: { ratio: number; n: number; estimated: boolean };
  explanations?: CandidateExplanations;
}

export interface CandidateExplanationsPayload {
  taskId: string;
  recommendationId: string;
  explanations: CandidateExplanations;
}

export class RecommendationContractError extends Error {
  constructor() { super("Data rekomendasi belum dapat dibaca. Muat ulang atau coba lagi nanti."); }
}

const fail = (): never => { throw new RecommendationContractError(); };
function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : fail();
}
function text(value: unknown, max = 800): string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max ? value : fail();
}
function number(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : fail();
}
function bool(value: unknown) { if (typeof value !== "boolean") fail(); }
function list(value: unknown, validate: (item: unknown) => void, max = 1000): unknown[] {
  if (!Array.isArray(value) || value.length > max) return fail();
  value.forEach(validate);
  return value;
}
function strings(value: unknown) { return list(value, item => { text(item); }); }
function integer(value: unknown, max = Number.MAX_SAFE_INTEGER) {
  const n = number(value, 0, max);
  if (!Number.isInteger(n)) fail();
  return n;
}
function date(value: unknown) {
  const s = text(value, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || !Number.isFinite(Date.parse(s)) || new Date(s).toISOString().slice(0, 10) !== s) fail();
}
function assignments(value: unknown) {
  list(value, item => { const a = object(item); text(a.memberId); number(a.hours); });
}
function member(value: unknown) {
  const m = object(value);
  for (const key of ["id", "name"]) text(m[key]);
  for (const key of ["initials", "role", "email"]) if (typeof m[key] !== "string" || m[key].length > 800) fail();
  if (m.availableHours !== null) number(m.availableHours);
  number(m.weeklyLimit);
  list(m.leaveDates, date);
  strings(m.prefers); strings(m.avoids);
  list(m.competencies, value => {
    const skill = object(value); text(skill.id); integer(skill.level, 3);
    if (!["verifikasi", "riwayat", "klaim"].includes(String(skill.source))) fail();
  });
  if (!["admin", "manajer", "anggota", "hr"].includes(String(m.access))) fail();
  for (const key of ["photo", "team", "division"]) if (m[key] !== undefined && typeof m[key] !== "string") fail();
}
function task(value: unknown, expectedId: string) {
  const t = object(value);
  if (t.id !== expectedId) fail();
  text(t.title);
  if (typeof t.description !== "string" || t.description.length > 20000) fail();
  if (typeof t.projectId !== "string") fail();
  date(t.dueDate); number(t.remainingHours); text(t.createdAt);
  if (t.startDate !== undefined) { date(t.startDate); if ((t.startDate as string) > (t.dueDate as string)) fail(); }
  if (t.dueTime !== undefined && (typeof t.dueTime !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t.dueTime))) fail();
  if (!["tinggi", "normal", "rendah"].includes(String(t.priority)) || !["draf", "belum", "menunggu", "berjalan", "selesai"].includes(String(t.status))) fail();
  assignments(t.assignments); strings(t.competencyIds);
  if (t.pendingHandover !== undefined) { const h = object(t.pendingHandover); text(h.note, 20000); text(h.actor); text(h.at); }
  const dna = object(t.dna);
  if (dna.confirmed !== true) fail();
  number(dna.effortHours, Number.MIN_VALUE); number(dna.effortP, 0, 1); integer(dna.complexity, 3); number(dna.complexitySpread);
  if (typeof dna.model !== "string" || typeof dna.prompt !== "string") fail();
  if (!["S", "M", "L", "XL"].includes(String(dna.effortSize))) fail();
  list(dna.requirements, value => { const r = object(value); text(r.competencyId); integer(r.level, 3); number(r.p, 0, 1); if (typeof r.quote !== "string") fail(); });
  list(dna.dependencies, value => { const d = object(value); text(d.taskId); number(d.p, 0, 1); });
}
function explanations(value: unknown, candidates: Candidate[]): CandidateExplanations {
  const e = object(value);
  if (!["pending", "ready", "unavailable"].includes(String(e.status))) fail();
  if (e.retryAfterMs !== undefined) integer(e.retryAfterMs, 10000);
  const ids = new Set<string>();
  list(e.items, value => {
    const item = object(value), id = text(item.memberId);
    const candidate = candidates.find(candidate => candidate.member.id === id);
    if (!candidate || ids.has(id) || item.source !== "ai") fail();
    ids.add(id); text(item.summary, 600);
    const indexes = (value: unknown, length: number) => {
      const entries = list(value, item => { integer(item, Math.max(0, length - 1)); }, 50);
      if ((!length && entries.length) || new Set(entries).size !== entries.length) fail();
      return entries;
    };
    const reasons = indexes(item.reasonIndexes, candidate!.reasons.length);
    const cautions = indexes(item.cautionIndexes, candidate!.cautions.length);
    if (!reasons.length && !cautions.length) fail();
  }, candidates.length);
  return value as CandidateExplanations;
}

/** Validate at the API boundary. This never recalculates, reorders or invents server results. */
export function parseCandidatesPayload(value: unknown, expectedId: string, preset?: PresetId): CandidatesPayload {
  const data = object(value);
  task(data.task, expectedId);
  if (data.schemaVersion !== undefined && data.schemaVersion !== 1) fail();
  if (data.preset !== undefined && (!['seimbang', 'tenggat', 'ratakan', 'sebar'].includes(String(data.preset)) || (preset && data.preset !== preset))) fail();
  if (data.generatedAt !== undefined && !Number.isFinite(Date.parse(text(data.generatedAt)))) fail();
  const ids = new Set<string>();
  let previous = Infinity;
  list(data.candidates, value => {
    const c = object(value); member(c.member);
    const id = text(object(c.member).id);
    if (ids.has(id)) fail(); ids.add(id);
    const score = number(c.score, 0, 1);
    if (score > previous) fail(); previous = score;
    const f = object(c.factors);
    for (const key of ["k", "c", "a", "r", "f"]) number(f[key], 0, 1);
    for (const key of ["allocated", "available", "utilBefore", "utilAfter", "utilAfterHigh"]) number(c[key]);
    number(c.free, -Number.MAX_SAFE_INTEGER); bool(c.tiedWithPrev); strings(c.reasons); strings(c.cautions);
  });
  list(data.filtered, value => { const f = object(value); member(f.member); const id = text(object(f.member).id); if (ids.has(id)) fail(); ids.add(id); strings(f.failures); });
  const weights = object(data.weights);
  for (const key of ["k", "c", "a", "r", "f"]) number(weights[key], 0, 1);
  const overrun = object(data.overrun); number(overrun.ratio, 1); integer(overrun.n); bool(overrun.estimated);
  if (data.recommendationId !== undefined) text(data.recommendationId, 160);
  const result = value as CandidatesPayload;
  if (data.explanations !== undefined) {
    try {
      if (data.schemaVersion !== 1 || !data.recommendationId) fail();
      explanations(data.explanations, result.candidates);
    } catch (error) {
      if (!(error instanceof RecommendationContractError)) throw error;
      return { ...result, explanations: { status: "unavailable", items: [] } };
    }
  }
  return result;
}

export function parseCandidateExplanations(value: unknown, snapshot: CandidatesPayload): CandidateExplanationsPayload {
  const data = object(value);
  if (!snapshot.recommendationId || data.recommendationId !== snapshot.recommendationId || data.taskId !== snapshot.task.id) fail();
  explanations(data.explanations, snapshot.candidates);
  return value as CandidateExplanationsPayload;
}
