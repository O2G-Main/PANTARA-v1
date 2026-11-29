import type { Member } from "@/lib/demo/types";

export function capacityBreakdown(member: Member, allocated: number, ratio = 0) {
  const available = member.availableHours ?? 0;
  const reserve = Math.min(available, Math.max(member.effectiveReserveHours ?? member.reserveHoursOverride ?? 0, available * ratio));
  return { available, reserve, allocated, ordinary: Math.max(0, available - reserve - allocated) };
}

export function withWorkPolicy(member: Member, policy?: { weeklyHours: number; reserveHours: number }): Member {
  if (!policy && member.workHoursOverride === undefined && member.reserveHoursOverride === undefined) return member;
  const limit = member.workHoursOverride ?? policy?.weeklyHours ?? member.weeklyLimit;
  return { ...member, weeklyLimit: limit, availableHours: member.availableHours === null ? null : Math.min(member.availableHours, limit), effectiveReserveHours: member.reserveHoursOverride ?? policy?.reserveHours ?? 0 };
}
