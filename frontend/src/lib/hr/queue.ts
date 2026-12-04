import type { HrRequest, Member } from "@/lib/demo/types";
import { leaveStatus } from "@/lib/engine/leave";

export function hrQueue(members: Member[], requests: HrRequest[]) {
  const general = requests.filter(item => !item.handled).map(item => ({
    id: "request-" + item.id, title: item.title, sender: item.sender, createdAt: item.createdAt,
    href: "/hr/inbox?request=" + encodeURIComponent(item.id),
  }));
  const leave = members.flatMap(member => (member.leaveRequests ?? [])
    .filter(item => item.hr === "menunggu" && leaveStatus(item) === "menunggu")
    .map(item => ({ id: "leave-" + item.id, title: "Pengajuan cuti · " + item.type, sender: member.name, createdAt: item.requestedAt, href: "/hr/inbox?filter=pending#cuti-" + encodeURIComponent(item.id) })));
  return [...general, ...leave].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}
