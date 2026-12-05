import { describe, expect, it } from "vitest";
import { MEMBERS } from "./demo/seed";
import { ROLE_LABELS, roleForMember, roleFromAccess } from "./roles";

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

  it("mengembalikan jenis pekerja dari data HR setelah akses administratif dicabut", () => {
    const freelancer = MEMBERS.find(m => m.id === "hana")!;
    expect(roleForMember({ ...freelancer, access: "admin" })).toBe("manager");
    expect(roleForMember({ ...freelancer, access: "hr" })).toBe("hr");
    expect(roleForMember({ ...freelancer, access: "anggota" })).toBe("freelance");
    const employee = MEMBERS.find(m => m.id === "bima")!;
    expect(roleForMember({ ...employee, access: "anggota" })).toBe("karyawan");
  });
});
