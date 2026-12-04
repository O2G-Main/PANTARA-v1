import { expect, it } from "vitest";
import { groupHubActivity } from "./hub-presentation";

const event = { id: "one", kind: "baru", at: "2026-09-28T10:00:00+07:00", label: "Tugas dibuat", title: "Siapkan dokumen", href: "/tugas/one" };
it("groups the same task once per date, newest first, retaining every change without mutating input", () => {
  const latest = { ...event, id: "two", at: "2026-09-28T17:00:00+07:00", kind: "penugasan", label: "Penugasan dicatat" };
  const input = [event, latest];
  const groups = groupHubActivity(input);
  expect(groups).toHaveLength(1);
  expect(groups[0].day).toBe("2026-09-28");
  expect(groups[0].events.map(item => item.id)).toEqual(["two", "one"]);
  expect(input.map(item => item.id)).toEqual(["one", "two"]);
});
it("uses WIB date boundaries and keeps identical task titles with different routes separate", () => {
  const groups = groupHubActivity([event, { ...event, id: "other", href: "/tugas/other" }, { ...event, id: "night", at: "2026-09-28T18:00:00Z" }]);
  expect(groups).toHaveLength(3);
  expect(groups[0].day).toBe("2026-09-29");
  expect(groups.slice(1).map(group => group.href).sort()).toEqual(["/tugas/one", "/tugas/other"]);
});
