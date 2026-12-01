import type { Member, Task } from "./types";
import { deadlineAt } from "../engine/capacity";
import type { Account } from "../session";

export interface Department { id: string; name: string; guests: string[] }

export function syncDepartments(existing: Department[], divisions: string[], members: Member[]) {
  const names = new Set([...divisions, ...members.map(member => member.division ?? "")].map(name => name.trim()).filter(Boolean));
  const hubs = [...existing];
  for (const name of names) {
    if (!hubs.some(hub => hub.name === name)) {
      let id = "div-" + encodeURIComponent(name);
      while (hubs.some(hub => hub.id === id)) id += "-";
      hubs.push({ id, name, guests: [] });
    }
  }
  return hubs;
}

export function inferDepartment(task: Task, members: Member[], hubs: Department[]) {
  const names = new Set(task.assignments.map(a => members.find(m => m.id === a.memberId)?.division?.trim()));
  return names.size === 1 ? hubs.find(hub => hub.name === [...names][0])?.id : undefined;
}

export function hubEmail(email: string) {
  return email === "krisna@pantara.id" || email === "manajer@pantara.id" ? "manager@pantara.id" : email;
}

export function isDivisionMember(email: string, divisionName: string, members: Member[]) {
  const normalized = hubEmail(email);
  return members.some(member => hubEmail(member.email) === normalized && member.division?.trim() === divisionName);
}

export function participates(account: Account, hub: Department, members: Member[]) {
  const member = members.find(person => person.id === account.memberId || hubEmail(person.email) === hubEmail(account.email));
  return member?.division?.trim() === hub.name || hub.guests.some(email => hubEmail(email) === hubEmail(account.email));
}

export function sortBoard(tasks: Task[], order: string) {
  const weights = { tinggi: 0, normal: 1, rendah: 2 };
  return [...tasks].sort((a, b) => {
    const priority = order === "priority" ? weights[a.priority] - weights[b.priority] : 0;
    return priority || deadlineAt(a) - deadlineAt(b) || a.title.localeCompare(b.title, "id");
  });
}
