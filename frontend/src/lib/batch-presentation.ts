import type { Member, Task } from "./demo/types";
import type { BatchPair, BatchReview } from "./engine/batch";
import { allocatedHours } from "./engine/score";

export interface BatchRecipient { member: Member; pairs: BatchPair[]; current: number }

export function recipientImpact(group: BatchRecipient, selectedIds: string[]) {
  const selected = group.pairs.filter(pair => selectedIds.includes(pair.task.id));
  const added = selected.reduce((sum, pair) => sum + (pair.task.dna?.effortHours ?? 0), 0);
  const total = group.current + added;
  const available = group.member.availableHours;
  const excess = available === null ? 0 : Math.max(0, total - available);
  const status: { label: string; tone: "neutral" | "crit" | "warn" | "ok" } = available === null ? { label: "Ketersediaan belum diisi", tone: "neutral" }
    : excess > 0 ? { label: "Melebihi kapasitas", tone: "crit" }
    : total === available ? { label: "Kapasitas penuh", tone: "warn" }
    : total >= available * .85 ? { label: "Hampir penuh", tone: "warn" }
    : { label: "Masih tersedia", tone: "ok" };
  return { selected, added, total, available, excess, status };
}

/** Group presentation only: never change the proposed task–member pairs. Review full-proposal risks first. */
export function groupBatchPairs(pairs: BatchPair[], members: Member[], tasks: Task[]) {
  const directory = new Map(members.map(member => [member.id, member]));
  const grouped = new Map<string, BatchRecipient>();
  const unresolved: BatchPair[] = [];
  for (const pair of pairs) {
    const member = pair.memberId ? directory.get(pair.memberId) : undefined;
    if (!member) { unresolved.push(pair); continue; }
    const group = grouped.get(member.id);
    if (group) group.pairs.push(pair);
    else grouped.set(member.id, { member, pairs: [pair], current: allocatedHours(member.id, tasks) });
  }
  const allIds = pairs.map(pair => pair.task.id);
  const risk = (group: BatchRecipient) => recipientImpact(group, allIds).excess > 0 || group.member.availableHours === null;
  const recipients = [...grouped.values()].toSorted((a, b) => Number(risk(b)) - Number(risk(a)));
  return { recipients, unresolved };
}

/** Reject malformed explanatory metadata without changing assignments or inventing profiles. */
export function normalizeBatchReview(value: unknown): BatchReview | undefined {
  if (!value || typeof value !== "object" || !("summary" in value) || typeof value.summary !== "string" || !value.summary.trim() || !("candidates" in value) || !Array.isArray(value.candidates)) return undefined;
  const candidates: BatchReview["candidates"] = [];
  const seen = new Set<string>();
  for (const item of value.candidates) {
    if (!item || typeof item !== "object" || typeof item.memberId !== "string" || !item.memberId.trim() || seen.has(item.memberId) || !Array.isArray(item.reasons) || !Array.isArray(item.blockers)) return undefined;
    const strings = (items: unknown[]): items is string[] => items.every(text => typeof text === "string" && text.trim().length > 0);
    if (!strings(item.reasons) || !strings(item.blockers)) return undefined;
    seen.add(item.memberId);
    candidates.push({ memberId: item.memberId, reasons: item.reasons, blockers: item.blockers });
  }
  return { summary: value.summary, candidates };
}
