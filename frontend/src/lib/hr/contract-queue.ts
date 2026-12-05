import { addDays } from "@/lib/calendar";
import type { Member } from "@/lib/demo/types";
import { employmentKind, type ContractProfile } from "./follow-up";

export const contractFilters = {
  "": "Semua kontrak",
  overdue: "Lewat tanggal akhir",
  soon: "Berakhir dalam 30 hari",
  undated: "Tanggal belum diisi",
} as const;

export function contractDeadline(endDate: string | undefined, today: string): keyof typeof contractFilters {
  if (!endDate || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) return "undated";
  const date = new Date(endDate);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== endDate) return "undated";
  if (endDate < today) return "overdue";
  return endDate <= addDays(today, 30) ? "soon" : "";
}

export function contractQueue<T extends { member: Member }>(
  rows: T[], profiles: Record<string, ContractProfile>, today: string,
) {
  return rows.flatMap(row => {
    const profile = profiles[row.member.id];
    if (employmentKind(row.member, profile) === "employee") return [];
    const deadline = contractDeadline(profile?.endDate, today);
    return [{ row, deadline, endDate: deadline === "undated" ? "" : profile.endDate }];
  }).sort((a, b) => (a.endDate || "9999-99-99").localeCompare(b.endDate || "9999-99-99") ||
    a.row.member.name.localeCompare(b.row.member.name, "id"));
}
