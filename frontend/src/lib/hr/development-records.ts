import type { DevelopmentDraft } from "./follow-up";
import { validCalendarMonth } from "../task-calendar";

export function recordIdentity(key: string) {
  let parts: unknown;
  try { parts = JSON.parse(key); } catch { return; }
  if (!Array.isArray(parts) || ![3, 4].includes(parts.length) || !parts.every(part => typeof part === "string")) return;
  const [scope, owner, start] = parts;
  if ((scope !== "individual" && scope !== "division") || !validCalendarMonth(start)) return;
  return { scope, owner: String(owner), start: String(start), planId: JSON.stringify([scope, owner, start]) };
}

/** Legacy triples identify the first goal. Further goals share its plan ID and cycle window. */
export function developmentRecords(drafts: Record<string, DevelopmentDraft>, month: string) {
  const rows = Object.entries(drafts).flatMap(([key, draft]) => {
    const identity = recordIdentity(key);
    return identity ? [{ ...identity, key, draft }] : [];
  });
  const ends = new Map<string, string>();
  for (const row of rows) {
    const group = row.scope === "individual" ? row.planId : row.key;
    const end = row.draft.reviewDate.slice(0, 7);
    ends.set(group, [row.start, ends.get(group) ?? "", end].sort().at(-1)!);
  }
  return rows.filter(row => row.start <= month && month <= ends.get(row.scope === "individual" ? row.planId : row.key)!)
    .sort((a, b) => b.start.localeCompare(a.start));
}
