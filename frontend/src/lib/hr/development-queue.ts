import type { Member } from "@/lib/demo/types";
import { groupIdentity, type DevelopmentDraft } from "./follow-up";
import { historyHref } from "./history-navigation";

export function developmentSchedule(members: Member[], drafts: Record<string, DevelopmentDraft>) {
  const labels = new Map<string, string>();
  const keyFor = (scope: string, id: string) => JSON.stringify([scope, id]);
  for (const member of members) {
    if (member.employmentType !== "freelancer") labels.set(keyFor("individual", member.id), member.name);
    const division = groupIdentity(member, "division");
    const team = groupIdentity(member, "team");
    labels.set(keyFor("division", division.key), division.label);
    labels.set(keyFor("team", team.key), `${team.label} · ${team.division}`);
  }

  return Object.entries(drafts).flatMap(([key, draft]) => {
    let parts: unknown;
    try { parts = JSON.parse(key); } catch { return []; }
    if (!Array.isArray(parts) || ![3, 4].includes(parts.length)) return [];
    const [scope, id, month] = parts;
    if (typeof scope !== "string" || typeof id !== "string" || typeof month !== "string" ||
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return [];
    const label = labels.get(keyFor(scope, id));
    const reviewDate = draft.reviewDate;
    if (!label || !/^\d{4}-\d{2}-\d{2}$/.test(reviewDate) || !Number.isFinite(Date.parse(reviewDate))) return [];
    const params: Record<string, string> = scope === "individual" ? { member: id } :
      scope === "team" ? { group: "team", groupKey: id, section: "plan" } :
      { group: "division", groupKey: id, section: "plan" };
    const href = historyHref(new URLSearchParams(), { ...params, month }) +
      (scope === "individual" ? "#rencana-pengembangan" : "");
    return [{ key, scope, id, label, month, reviewDate, href }];
  }).sort((a, b) => a.reviewDate.localeCompare(b.reviewDate) || a.label.localeCompare(b.label, "id"));
}
