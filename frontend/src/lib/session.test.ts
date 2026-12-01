import { describe, expect, it } from "vitest";
import { authenticate, authUserToAccount } from "./session";

describe("authenticate", () => {
  it("menyediakan empat peran dengan halaman dan profil kerja yang sesuai", () => {
    expect(authenticate("manager@pantara.id", "pantara2026")).toMatchObject({ role: "manager", home: "/dashboard" });
    expect(authenticate("hr@pantara.id", "pantara2026")).toMatchObject({ role: "hr", home: "/hr" });
    expect(authenticate("karyawan@pantara.id", "pantara2026")).toMatchObject({ role: "karyawan", memberId: "bima", home: "/saya" });
    expect(authenticate("freelance@pantara.id", "pantara2026")).toMatchObject({ role: "freelance", memberId: "hana", home: "/saya" });
  });

  it("akun lama tetap memakai empat peran yang baru", () => {
    expect(authenticate("krisna@pantara.id", "pantara2026")?.role).toBe("manager");
    expect(authenticate("manajer@pantara.id", "pantara2026")?.role).toBe("manager");
    expect(authenticate("bima@pantara.id", "pantara2026")?.role).toBe("karyawan");
  });

  it("tidak membedakan huruf besar dan spasi di email", () => {
    expect(authenticate("  Krisna@Pantara.ID ", "pantara2026")?.name).toBe("Krisna Panca");
  });

  it("menolak sandi salah dan akun lama", () => {
    expect(authenticate("krisna@pantara.id", "salah")).toBeNull();
    expect(authenticate("krisna@arunika.id", "pantara2026")).toBeNull();
  });

  it("tidak membawa sandi keluar dari modul", () => {
    expect(authenticate("bima@pantara.id", "pantara2026")).not.toHaveProperty("password");
  });

  it("memetakan AuthUser dari API menjadi Account lengkap", () => {
    const acc = authUserToAccount({
      id: "usr-1",
      organizationId: "org-1",
      memberId: "bima",
      email: "bima@pantara.id",
      name: "Bima Pradana",
      role: "anggota",
      home: "/saya",
      isActive: true,
      notifyPrefs: { assigned: true, rejected: true, reminder: true },
    });
    expect(acc).toMatchObject({
      id: "usr-1",
      organizationId: "org-1",
      initials: "BP",
      role: "karyawan",
      home: "/saya",
      memberId: "bima",
    });

    const hrAcc = authUserToAccount({
      id: "usr-hr",
      organizationId: "org-1",
      email: "hr@pantara.id",
      name: "Nadia Putri",
      role: "hr",
      home: "/hr",
      isActive: true,
      notifyPrefs: { assigned: true, rejected: true, reminder: true },
    });
    expect(hrAcc).toMatchObject({
      role: "hr",
      home: "/hr",
      title: "HR",
    });
  });
});

it("maps an API member to Freelance when employment data is available", () => {
  expect(authUserToAccount({
    id: "u", organizationId: "o", memberId: "hana", email: "hana@example.com",
    name: "Hana", role: "anggota", home: "/saya", isActive: true,
    notifyPrefs: { assigned: true, rejected: true, reminder: true },
  }, "freelancer").role).toBe("freelance");
});
