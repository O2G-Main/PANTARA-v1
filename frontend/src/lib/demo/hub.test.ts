import { expect, it } from "vitest";
import { authenticate } from "../session";
import { TASKS } from "./seed";
import { hubActivity } from "./hub";

it("includes related tasks only and links to the reader's workspace", () => {
  const member = authenticate("bima@pantara.id", "pantara2026")!;
  const task = { ...TASKS[0], assignments: [{ memberId: member.memberId!, hours: 2 }] };
  const unrelated = { ...task, id: "other", assignments: [], comments: [] };
  const feed = hubActivity(member, [task, unrelated], []);
  expect(feed.length).toBeGreaterThan(0);
  expect(feed.every(item => item.href === "/saya/tugas/" + task.id)).toBe(true);
  expect(hubActivity({ ...member, role: "hr" }, [task], [])).toEqual([]);
  expect(hubActivity({ ...member, role: "manajer" }, [unrelated], [])[0].href).toBe("/tugas/other");
});
