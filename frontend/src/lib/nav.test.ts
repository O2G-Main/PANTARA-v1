import { describe, expect, it } from "vitest";
import { EMPLOYEE_NAVIGATION, SUBNAV, activeNav, activeSub, canAccess, isActive, matchPage, navigationForRole, subnavFor, trailOf } from "./nav";

describe("isActive", () => {
  it("menandai link aktif pada halamannya sendiri", () => {
    expect(isActive("/tugas", "/tugas")).toBe(true);
  });

  it("menandai link aktif pada sub-halaman", () => {
    expect(isActive("/tugas/TGS-0142/kandidat", "/tugas")).toBe(true);
  });

  it("tidak menandai rute lain yang hanya berawalan sama", () => {
    expect(isActive("/tugasku", "/tugas")).toBe(false);
  });
});

describe("matchPage", () => {
  it("mencocokkan rute statis", () => {
    expect(matchPage("/kapasitas")?.id).toBe("P21");
  });

  it("mencocokkan rute dengan param dinamis", () => {
    expect(matchPage("/tugas/TGS-0142/kandidat")?.id).toBe("P14");
  });

  it("mendahulukan segmen statis bila panjangnya sama", () => {
    expect(matchPage("/tugas/baru")?.id).toBe("P12");
    expect(matchPage("/tim/kompetensi")?.id).toBe("P30");
    expect(matchPage("/tim/keahlian")?.id).toBe("P40");
    expect(matchPage("/tim/graf")?.id).toBe("P41");
  });

  it("mengembalikan undefined untuk rute yang tidak ada", () => {
    expect(matchPage("/tidak-ada")).toBeUndefined();
  });
});

describe("activeNav", () => {
  it("memilih menu paling spesifik", () => {
    expect(activeNav("/tugas/massal")).toBe("/tugas");
    expect(activeNav("/tugas/TGS-0142/kandidat")).toBe("/tugas");
    expect(activeNav("/keputusan")).toBe("/laporan");
    expect(activeNav("/penilaian")).toBe("/laporan");
  });

  it("tidak menandai apa pun untuk halaman di luar menu", () => {
    expect(activeNav("/saya")).toBeUndefined();
  });

  it("memakai menu karyawan bila diberikan", () => {
    expect(activeNav("/saya/tugas/TGS-0142", EMPLOYEE_NAVIGATION)).toBe("/saya");
    expect(activeNav("/akun", EMPLOYEE_NAVIGATION)).toBe("/akun");
    expect(matchPage("/akun")?.label).toBe("Akun");
    expect(activeNav("/saya/cuti", EMPLOYEE_NAVIGATION)).toBe("/saya");
  });

  it("menggabungkan halaman kerja karyawan ke satu menu induk", () => {
    expect(SUBNAV["/saya"]?.map(item => item.href)).toEqual(["/saya", "/saya/ketersediaan", "/saya/cuti"]);
    expect(matchPage("/saya")?.navLabel).toBe("Kerja");
    expect(EMPLOYEE_NAVIGATION.flatMap(group => group.routes)).toEqual(["/saya", "/hub", "/permintaan", "/akun"]);
  });

  it("menyembunyikan pengajuan cuti dari freelance", () => {
    expect(subnavFor("karyawan", "/saya")?.map(item => item.href)).toEqual(["/saya", "/saya/ketersediaan", "/saya/cuti"]);
    expect(subnavFor("freelance", "/saya")?.map(item => item.href)).toEqual(["/saya", "/saya/ketersediaan"]);
    expect(canAccess("karyawan", "/saya/cuti")).toBe(true);
    expect(canAccess("freelance", "/saya/cuti")).toBe(false);
  });

  it("menandai menu induk HR pada setiap tab", () => {
    const navigation = navigationForRole("hr");
    expect(navigation[0].routes).toEqual(["/hr", "/hr/inbox", "/hr/anggota", "/hr/riwayat", "/hub", "/hr/pengaturan"]);
    expect(activeNav("/hr", navigation)).toBe("/hr");
    expect(activeNav("/hr/inbox", navigation)).toBe("/hr/inbox");
    expect(activeNav("/permintaan", navigation)).toBe("/hr/inbox");
    expect(activeNav("/cuti", navigation)).toBe("/hr/inbox");
    expect(activeNav("/cuti", navigationForRole("manager"))).toBe("/kapasitas");
    expect(activeNav("/hr/anggota", navigation)).toBe("/hr/anggota");
    expect(activeNav("/hr/tim", navigation)).toBe("/hr/anggota");
    expect(activeNav("/hr/riwayat", navigation)).toBe("/hr/riwayat");
    expect(activeNav("/hr/pengembangan", navigation)).toBe("/hr/riwayat");
    for (const role of ["karyawan", "freelance"] as const) {
      expect(activeNav("/permintaan", navigationForRole(role))).toBe("/permintaan");
    }
    expect(activeNav("/permintaan", navigationForRole("manager"))).toBe("/proyek");
  });
});

describe("canAccess", () => {
  it("menjaga akses Dashboard HR, Pengembangan, dan Permintaan pekerjaan", () => {
    expect(matchPage("/hr")?.label).toBe("Dashboard HR");
    expect(canAccess("hr", "/hr/pengembangan")).toBe(true);
    expect(canAccess("hr", "/hr")).toBe(true);
    expect(canAccess("hr", "/permintaan")).toBe(true);
    expect(canAccess("hr", "/cuti")).toBe(true);
    expect(canAccess("manager", "/cuti")).toBe(true);
    expect(canAccess("karyawan", "/cuti")).toBe(false);
    expect(canAccess("freelance", "/cuti")).toBe(false);
    for (const role of ["manager", "karyawan", "freelance"] as const) {
      expect(canAccess(role, "/hr")).toBe(false);
      expect(canAccess(role, "/hr/pengembangan")).toBe(false);
      expect(canAccess(role, "/permintaan")).toBe(true);
    }
  });

  it("menampilkan laporan dan pengaturan langsung tanpa pembungkus Lainnya", () => {
    const navigation = navigationForRole("manager");
    expect(navigation[0].routes).toEqual(["/dashboard", "/proyek", "/tugas", "/kapasitas", "/tim", "/laporan", "/pengaturan"]);
    expect(matchPage(navigation[0].routes[0])?.label).toBe("Dashboard");
    expect(navigation.some(group => group.group === "Lainnya")).toBe(false);
    expect(navigation.flatMap(group => group.routes)).not.toContain("/tugas/massal");
    expect(activeSub("/keputusan")).toBe("/keputusan");
  });
  it("membatasi karyawan ke area /saya dan halaman akun", () => {
    expect(canAccess("karyawan", "/saya/tugas/TGS-0142")).toBe(true);
    expect(canAccess("karyawan", "/notifikasi")).toBe(true);
    expect(canAccess("karyawan", "/dashboard")).toBe(false);
    expect(canAccess("karyawan", "/tugas/TGS-0142/kandidat")).toBe(false);
  });

  it("Manager mengelola operasi dan pengaturan, HR tetap terpisah", () => {
    expect(canAccess("manager", "/pengaturan/tagihan")).toBe(true);
    expect(canAccess("manager", "/pengaturan/anggota")).toBe(true);
    expect(canAccess("manager", "/dashboard")).toBe(true);
    expect(canAccess("manager", "/akun")).toBe(true);
    expect(canAccess("manager", "/saya")).toBe(false);
    expect(canAccess("manager", "/hr/inbox")).toBe(false);
    expect(canAccess("hr", "/hr/inbox")).toBe(true);
    expect(canAccess("hr", "/dashboard")).toBe(false);
    expect(canAccess("hr", "/pengaturan")).toBe(false);
  });

  it("Freelance hanya mengakses pekerjaannya sendiri dan halaman akun", () => {
    expect(canAccess("freelance", "/saya")).toBe(true);
    expect(canAccess("freelance", "/saya/tugas/TGS-0138")).toBe(true);
    expect(canAccess("freelance", "/akun")).toBe(true);
    for (const path of ["/dashboard", "/pengaturan", "/tugas/baru", "/hr/inbox"]) {
      expect(canAccess("freelance", path)).toBe(false);
    }
    expect(navigationForRole("freelance").flatMap(group => group.routes)).toContain("/akun");
    expect(navigationForRole("freelance").flatMap(group => group.routes)).not.toContain("/saya/profil");
    expect(navigationForRole("manager").flatMap(group => group.routes)).toContain("/pengaturan");
  });
});

describe("activeSub", () => {
  it("membuka submenu HR yang sesuai dengan rute langsung", () => {
    for (const route of ["/hr/riwayat", "/hr/pengembangan"]) {
      expect(activeSub(route)).toBe(route);
    }
  });

  it("memilih sub-menu Tim paling spesifik", () => {
    expect(activeSub("/tim/keahlian")).toBe("/tim/keahlian");
    expect(activeSub("/tim/kompetensi")).toBe("/tim/kompetensi");
  });

  it("profil karyawan termasuk sub-menu Karyawan", () => {
    expect(activeSub("/tim")).toBe("/tim");
    expect(activeSub("/tim/bima")).toBe("/tim");
  });

  it("memilih sub-menu Pengaturan", () => {
    expect(activeSub("/pengaturan")).toBe("/pengaturan");
    expect(activeSub("/pengaturan/tagihan")).toBe("/pengaturan/tagihan");
  });

  it("tidak ada sub-menu aktif di luar Tim", () => {
    expect(activeSub("/dashboard")).toBeUndefined();
  });
});

describe("trailOf", () => {
  it("halaman tingkat atas tanpa induk", () => {
    expect(trailOf("/tugas")).toEqual({ trail: [{ label: "Ruang kerja" }, { label: "Tugas" }], back: undefined });
    expect(trailOf("/tugas/massal").back).toBeUndefined();
  });

  it("menampilkan nama grup dan tab pada breadcrumb HR tanpa tombol kembali", () => {
    expect(trailOf("/hr/anggota", "hr").trail).toEqual([
      { label: "Ruang kerja" }, { label: "Organisasi" }, { label: "Anggota" },
    ]);
    expect(trailOf("/hr/pengembangan", "hr").trail[1]).toEqual({ label: "Performa & pengembangan", href: "/hr/riwayat" });
    expect(trailOf("/permintaan", "hr")).toEqual({ trail: [
      { label: "Ruang kerja" }, { label: "Inbox & permintaan", href: "/hr/inbox" }, { label: "Permintaan pekerjaan" },
    ] });
    expect(trailOf("/permintaan", "manager").trail).toEqual([
      { label: "Ruang kerja" }, { label: "Permintaan pekerjaan" },
    ]);
  });

  it("Buat tugas berinduk Tugas", () => {
    const { trail, back } = trailOf("/tugas/baru");
    expect(trail.map(c => c.label)).toEqual(["Ruang kerja", "Tugas", "Buat tugas"]);
    expect(back).toEqual({ label: "Tugas", href: "/tugas" });
  });

  it("langkah alur tugas berinduk detail tugas yang berinduk Tugas", () => {
    const { trail, back } = trailOf("/tugas/TGS-0143/kandidat");
    expect(trail.map(c => c.label)).toEqual(["Ruang kerja", "Tugas", "TGS-0143", "Pilih penerima"]);
    expect(back?.href).toBe("/tugas/TGS-0143");
    expect(trailOf("/tugas/TGS-0143").trail.at(-1)?.label).toBe("Detail tugas");
  });

  it("detail tugas berinduk Tugas, bukan dirinya sendiri", () => {
    const { trail, back } = trailOf("/tugas/TGS-0143");
    expect(trail.map(c => c.label)).toEqual(["Ruang kerja", "Tugas", "Detail tugas"]);
    expect(back).toEqual({ label: "Tugas", href: "/tugas" });
  });

  it("profil karyawan dan detail proyek membawa entitasnya", () => {
    expect(trailOf("/tim/ayu").trail.at(-1)?.entity).toEqual({ kind: "tim", id: "ayu" });
    expect(trailOf("/proyek/klinik").back?.href).toBe("/proyek");
  });

  it("tab sub-menu tampil di jejak tapi tanpa tombol kembali", () => {
    const { trail, back } = trailOf("/tim/keahlian");
    expect(trail.map(c => c.label)).toEqual(["Ruang kerja", "Tim", "Peta keahlian"]);
    expect(back).toBeUndefined();
    expect(trailOf("/pengaturan/rekomendasi").back).toBeUndefined();
  });
});

it("menyediakan Hub untuk keempat peran", () => {
  for (const role of ["manager", "hr", "karyawan", "freelance"] as const) {
    expect(canAccess(role, "/hub")).toBe(true);
    const roots=navigationForRole(role).flatMap(group=>group.routes);
    expect(roots.flatMap(route=>[route,...(SUBNAV[route] ?? []).map(item=>item.href)])).toContain("/hub");
  }
});

it("tidak lagi menyediakan halaman pengajuan umum ke HR pada menu semua peran",()=>{
  for (const role of ["manager","hr","karyawan","freelance"] as const) {
    expect(navigationForRole(role).flatMap(group=>group.routes)).not.toContain("/pengajuan-hr");
  }
  expect(matchPage("/pengajuan-hr")).toBeUndefined();
});

it("menandai Tugas sebagai induk Hub pada Manager dan mempertahankan menu Hub peran lain",()=>{
  const manager=navigationForRole("manager");
  expect(manager.flatMap(group=>group.routes)).not.toContain("/hub");
  expect(activeNav("/hub",manager)).toBe("/tugas");
  expect(activeSub("/hub")).toBe("/hub");
  for (const role of ["karyawan","freelance"] as const) {
    expect(navigationForRole(role).flatMap(group=>group.routes)).toContain("/hub");
    expect(activeNav("/hub",navigationForRole(role))).toBe("/hub");
    expect(canAccess(role,"/hub")).toBe(true);
  }
});

it("menempatkan permintaan pekerjaan pada induk Pekerjaan untuk Manager",()=>{
  const manager=navigationForRole("manager");
  expect(manager.flatMap(group=>group.routes)).not.toContain("/permintaan");
  expect(activeNav("/permintaan",manager)).toBe("/proyek");
  expect(activeSub("/permintaan")).toBe("/permintaan");
  expect(activeNav("/proyek",manager)).toBe("/proyek");
  expect(activeSub("/proyek")).toBe("/proyek");
  expect(activeNav("/permintaan", navigationForRole("hr"))).toBe("/hr/inbox");
  expect(canAccess("hr", "/permintaan")).toBe(true);
  for (const role of ["karyawan","freelance"] as const) {
    expect(navigationForRole(role).flatMap(group=>group.routes)).toContain("/permintaan");
    expect(activeNav("/permintaan",navigationForRole(role))).toBe("/permintaan");
    expect(canAccess(role,"/permintaan")).toBe(true);
  }
});
