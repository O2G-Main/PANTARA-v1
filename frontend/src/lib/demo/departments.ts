import type { Member, Task } from "./types";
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

export function participates(account: Account, hub: Department, members: Member[]) {
  const member = members.find(person => person.id === account.memberId || person.email === account.email);
  return member?.division?.trim() === hub.name || hub.guests.includes(account.email);
}
