import { expect, it } from "vitest";
import { MEMBERS } from "@/lib/demo/seed";
import { developmentSchedule } from "./development-queue";
import { groupIdentity, type DevelopmentDraft } from "./follow-up";
import { historyParams } from "./history-navigation";

it("tautan jadwal mengikuti periode draf dan tim asal, dengan jadwal lama di atas", () => {
  const member = { ...MEMBERS[0], division: "Teknis", team: "Platform" };
  const team = groupIdentity(member, "team").key;
  const draft: DevelopmentDraft = { reviewDate: "2026-10-20", action: "Tinjau", goal: "", evidence: "", competencyId: "qa", level: 1, target: 1 };
  const input = {
    [JSON.stringify(["individual", member.id, "2026-09"])]: draft,
    [JSON.stringify(["team", team, "2026-08"])]: { ...draft, reviewDate: "2026-10-01" },
    [JSON.stringify(["individual", "removed", "2026-09"])]: draft,
  };
  const rows = developmentSchedule([member], input);
  expect(rows.map(row => row.reviewDate)).toEqual(["2026-10-01", "2026-10-20"]);
  const url = new URL(rows[0].href, "https://example.test");
  const params = historyParams(url.searchParams);
  expect(params.get("teamKey")).toBe(team);
  expect(params.get("month")).toBe("2026-08");
  expect(rows[1].href.endsWith("#rencana-pengembangan")).toBe(true);
});
