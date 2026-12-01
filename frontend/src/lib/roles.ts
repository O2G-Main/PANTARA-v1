import type { ServerRole } from "./api";
import type { Employment, Member } from "./demo/types";

export const ROLE_LABELS = { manager: "Manager", hr: "HR", karyawan: "Karyawan", freelance: "Freelance" } as const;
export type AccessRole = keyof typeof ROLE_LABELS;

/** Kontrak backend lama tetap dipetakan ke empat peran tampilan. */
export function roleFromAccess(access: ServerRole, employment?: Employment): AccessRole {
  if (access === "admin" || access === "manajer") return "manager";
  if (access === "hr") return "hr";
  return employment === "freelancer" ? "freelance" : "karyawan";
}

export function roleForMember(member: Member): AccessRole {
  return roleFromAccess(member.access, member.employmentType);
}

export function memberAccessForRole(role: AccessRole): Pick<Member, "access" | "employmentType"> {
  return {
    access: role === "manager" ? "admin" : role === "hr" ? "hr" : "anggota",
    employmentType: role === "freelance" ? "freelancer" : "karyawan",
  };
}
