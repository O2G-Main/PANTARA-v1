import { describe, expect, it } from "vitest";
import { MEMBERS } from "./demo/seed";
import { ROLE_LABELS, memberAccessForRole, roleForMember, roleFromAccess } from "./roles";

describe("empat peran frontend", () => {
  it("hanya menampilkan Manager, HR, Karyawan, dan Freelance", () => {
    expect(Object.values(ROLE_LABELS)).toEqual(["Manager", "HR", "Karyawan", "Freelance"]);
  });

  it("membedakan karyawan dan freelance berdasarkan hubungan kerja", () => {
    expect(roleForMember(MEMBERS.find(m => m.id === "bima")!)).toBe("karyawan");
    expect(roleForMember(MEMBERS.find(m => m.id === "hana")!)).toBe("freelance");
  });

  it("menggabungkan admin dan manajer lama tanpa mengubah kontrak API", () => {
    expect(roleFromAccess("admin")).toBe("manager");
    expect(roleFromAccess("manajer")).toBe("manager");
    expect(roleFromAccess("hr")).toBe("hr");
    expect(roleFromAccess("anggota", "freelancer")).toBe("freelance");
  });

  it("pilihan peran menyimpan hak akses dan hubungan kerja yang konsisten", () => {
    expect(memberAccessForRole("manager")).toEqual({ access: "admin", employmentType: "karyawan" });
    expect(memberAccessForRole("hr")).toEqual({ access: "hr", employmentType: "karyawan" });
    expect(memberAccessForRole("karyawan")).toEqual({ access: "anggota", employmentType: "karyawan" });
    expect(memberAccessForRole("freelance")).toEqual({ access: "anggota", employmentType: "freelancer" });
  });
});
