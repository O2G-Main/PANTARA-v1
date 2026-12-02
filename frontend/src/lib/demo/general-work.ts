import type { DemoState } from "./store";
import type { Member, Task, WorkRequest } from "./types";
import { mockDna } from "./mock-dna";
import { NOW } from "./seed";

const skills = [
  { id: "event-planning", name: "Koordinasi kegiatan", category: "Operasional" },
  { id: "administration", name: "Administrasi dokumen", category: "Administrasi" },
  { id: "communication", name: "Komunikasi pemangku kepentingan", category: "Komunikasi" },
  { id: "content-planning", name: "Perencanaan konten", category: "Pemasaran" },
];
const people: Member[] = [
  { id: "rani", photo: "https://randomuser.me/api/portraits/women/65.jpg", name: "Rani Permata", initials: "RP", role: "Koordinator kegiatan", team: "Kegiatan", division: "Operasional", email: "rani@pantara.id", access: "anggota", availableHours: 32, weeklyLimit: 40, leaveDates: [], prefers: ["event-planning"], avoids: [], competencies: [{ id: "event-planning", level: 3, source: "verifikasi" }, { id: "communication", level: 2, source: "verifikasi" }] },
  { id: "sari", photo: "https://randomuser.me/api/portraits/women/45.jpg", name: "Sari Lestari", initials: "SL", role: "Administrasi operasional", team: "Administrasi", division: "Operasional", email: "sari@pantara.id", access: "anggota", availableHours: 32, weeklyLimit: 40, leaveDates: [], prefers: ["administration"], avoids: [], competencies: [{ id: "administration", level: 3, source: "verifikasi" }, { id: "event-planning", level: 2, source: "verifikasi" }, { id: "communication", level: 2, source: "verifikasi" }] },
  { id: "bagas", photo: "https://randomuser.me/api/portraits/men/54.jpg", name: "Bagas Wicaksono", initials: "BW", role: "Koordinator pemasaran", team: "Konten", division: "Pemasaran", email: "bagas@pantara.id", access: "anggota", availableHours: 32, weeklyLimit: 40, leaveDates: [], prefers: ["content-planning"], avoids: [], competencies: [{ id: "content-planning", level: 3, source: "verifikasi" }, { id: "communication", level: 3, source: "verifikasi" }, { id: "administration", level: 1, source: "klaim" }] },
];
const example = (id: string, projectId: string, title: string, description: string, status: Task["status"], memberId?: string): Task => ({
  id, projectId, title, description, dueDate: "2026-10-02", priority: "normal", status,
  assignments: memberId ? [{ memberId, hours: 3 }] : [], remainingHours: 3, createdAt: NOW,
  requiresReview: true, competencyIds: [], workStage: status === "berjalan" ? "doing" : "todo", dna: { ...mockDna(title, description, "normal"), confirmed: true },
});
const tasks: Task[] = [
  { ...example("TGS-0801", "seminar-tim", "Konfirmasi tempat dan peserta seminar", "Koordinasi kegiatan seminar dengan pengelola tempat. Konfirmasi daftar peserta serta kebutuhan acara.", "berjalan", "rani"), workStage: "blocked", blockedReason: "Menunggu daftar peserta final dari administrasi", blockerMemberId: "sari", checklist: [{ id: "venue", text: "Tempat dikonfirmasi", done: true }, { id: "participants", text: "Daftar peserta final diterima", done: false }] },
  { ...example("TGS-0802", "administrasi-rutin", "Rekap dokumen operasional mingguan", "Periksa kelengkapan dokumen administrasi mingguan dan susun rekap untuk penanggung jawab operasional.", "berjalan", "sari"), workStage: "review", actualHours: 2, recurrence: "weekly", resultNote: "Seluruh dokumen minggu ini sudah direkap dan diperiksa.", checklist: [{ id: "docs", text: "Dokumen lengkap dan rekap tersedia", done: true }] },
  example("TGS-0803", "kampanye-komunitas", "Susun rencana konten kegiatan komunitas", "Susun rencana konten dan komunikasi kegiatan komunitas. Sertakan jadwal publikasi dan pesan utama setiap konten.", "belum"),
];
const requests: WorkRequest[] = [{ id: "request-seminar", title: "Siapkan panduan peserta seminar", description: "Buat dokumen administrasi berisi jadwal acara, lokasi, dan informasi peserta seminar. Konfirmasi informasi dengan koordinator kegiatan.", projectId: "seminar-tim", dueDate: "2026-10-02", priority: "normal", requestedBy: "Rani Permata", requesterEmail: "rani@pantara.id", createdAt: NOW, status: "pending" }];

export function completeGeneralWork(state: DemoState): DemoState {
  // Lengkapi foto contoh pada sesi lama tanpa menimpa foto atau perubahan profil yang sudah tersimpan.
  const members = state.members.map(member => {
    const photo = !member.photo && people.find(person => person.id === member.id)?.photo;
    return photo ? { ...member, photo } : member;
  });
  if (members.some((member, index) => member !== state.members[index])) state = { ...state, members };
  if (state.generalWorkReady) return state;
  return { ...state, generalWorkReady: true,
    projects: [...state.projects, ...[
      { id: "seminar-tim", name: "Persiapan seminar komunitas", client: "Tim Operasional", kind: "activity" as const, dueDate: "2026-10-09" },
      { id: "administrasi-rutin", name: "Administrasi mingguan", client: "Tim Administrasi", kind: "operations" as const, dueDate: "" },
      { id: "kampanye-komunitas", name: "Kampanye komunitas", client: "Tim Pemasaran", kind: "project" as const, dueDate: "2026-10-16" },
    ].filter(project => !state.projects.some(existing => existing.id === project.id))],
    competencies: [...state.competencies, ...skills.filter(skill => !state.competencies.some(existing => existing.id === skill.id))],
    members: [...state.members, ...people.filter(member => !state.members.some(existing => existing.id === member.id))],
    tasks: [...tasks.filter(task => !state.tasks.some(existing => existing.id === task.id)), ...state.tasks],
    workRequests: [...(state.workRequests ?? []), ...requests.filter(request => !state.workRequests?.some(existing => existing.id === request.id))],
  };
}
