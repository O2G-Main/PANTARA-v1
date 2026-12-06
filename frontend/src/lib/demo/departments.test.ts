import { expect, it } from "vitest";
import { inferDepartment, isDivisionMember, participates, syncDepartments } from "./departments";
import { MEMBERS, TASKS } from "./seed";
import { authenticate } from "../session";

it("infers ownership only when every assigned member belongs to the same division", () => {
  const hubs = syncDepartments([], [], MEMBERS);
  const task = { ...TASKS[0], assignments: [{ memberId:"bima", hours:4 }] };
  const owner = inferDepartment(task, MEMBERS, hubs);
  expect(owner).toBe(hubs.find(h => h.name === "Teknis")?.id);
  expect(inferDepartment({ ...task, assignments:[...task.assignments,{memberId:"hana", hours:1}] }, MEMBERS,hubs)).toBeUndefined();
  const renamed = hubs.map(h => h.id === owner ? {...h,name:"Engineering"} : h);
  expect(syncDepartments(renamed,["Engineering"],[]).find(h => h.name === "Engineering")?.id).toBe(owner);
});

it("applies automatic membership and explicit invitations independently", () => {
  const account = authenticate("bima@pantara.id","pantara2026")!;
  const hub = { id:"d",name:"Desain",guests:[] };
  expect(participates(account,hub,MEMBERS)).toBe(false);
  expect(participates(account,{...hub,guests:[account.email]},MEMBERS)).toBe(true);
  expect(participates(account,{...hub,name:"Teknis"},MEMBERS)).toBe(true);
});

it("preserves legacy manager invitations after account aliases are merged", () => {
  const account = authenticate("krisna@pantara.id", "pantara2026")!;
  expect(account.email).toBe("manager@pantara.id");
  expect(participates(account, { id: "d", name: "Desain", guests: ["manajer@pantara.id"] }, MEMBERS)).toBe(true);
});

it("matches division members consistently across hub email aliases", () => {
  const members = [{ ...MEMBERS[0], email: "krisna@pantara.id", division: "Teknis" }];
  expect(isDivisionMember("manager@pantara.id", "Teknis", members)).toBe(true);
  expect(isDivisionMember("manager@pantara.id", "Desain", members)).toBe(false);
});

it("groups different teams under their shared division rather than creating team hubs", () => {
  const members = [
    { ...MEMBERS[0], id: "backend", division: "Teknis", team: "Backend" },
    { ...MEMBERS[1], id: "frontend", division: "Teknis", team: "Frontend" },
  ];
  const hubs = syncDepartments([], [], members);
  expect(hubs.map(hub => hub.name)).toEqual(["Teknis"]);
  expect(inferDepartment({ ...TASKS[0], assignments: members.map(member => ({ memberId: member.id, hours: 2 })) }, members, hubs)).toBe(hubs[0].id);
});
