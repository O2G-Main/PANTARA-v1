import { emptyFollowUps, groupIdentity, type DevelopmentDraft } from "@/lib/hr/follow-up";
import { automaticPerformance, DEFAULT_PERFORMANCE_CONFIG } from "@/lib/hr/performance";
import { inferDepartment, syncDepartments } from "./departments";
import { MEMBERS } from "./seed";
import type { DemoState } from "./store";
import type { Level, PerformanceReview, Task } from "./types";

interface Evidence {
  memberId: string;
  projectId: string;
  skill: string;
  title: string;
  due: string;
  completed: string;
  quality?: number;
}

const evidence: Evidence[] = [
  { memberId: "ayu", projectId: "internal", skill: "sql", title: "Indeks laporan mingguan", due: "2026-07-16", completed: "2026-07-17", quality: 82 },
  { memberId: "bima", projectId: "klinik", skill: "integrasi-api", title: "Sinkronisasi daftar poli", due: "2026-07-23", completed: "2026-07-23", quality: 79 },
  { memberId: "citra", projectId: "smk", skill: "react", title: "Formulir verifikasi pendaftaran", due: "2026-07-15", completed: "2026-07-17", quality: 81 },
  { memberId: "hana", projectId: "batik", skill: "uiux", title: "Konsep halaman koleksi batik", due: "2026-07-20", completed: "2026-07-21", quality: 83 },
  { memberId: "gita", projectId: "smk", skill: "qa", title: "Skenario validasi nomor pendaftaran", due: "2026-07-22", completed: "2026-07-22", quality: 78 },
  { memberId: "wulan", projectId: "klinik", skill: "technical-writing", title: "Panduan aktivasi akun klinik", due: "2026-07-28", completed: "2026-07-28", quality: 85 },
  { memberId: "ayu", projectId: "klinik", skill: "backend-api", title: "Endpoint jadwal layanan", due: "2026-08-18", completed: "2026-08-18", quality: 89 },
  { memberId: "bima", projectId: "koperasi", skill: "integrasi-api", title: "Pemetaan status pembayaran", due: "2026-08-14", completed: "2026-08-17", quality: 85 },
  { memberId: "hana", projectId: "batik", skill: "uiux", title: "Prototipe filter katalog", due: "2026-08-13", completed: "2026-08-13", quality: 89 },
  { memberId: "nadia", projectId: "klinik", skill: "design-system", title: "Pola formulir pendaftaran", due: "2026-08-19", completed: "2026-08-19", quality: 90 },
  { memberId: "gita", projectId: "smk", skill: "qa", title: "Uji alur verifikasi berkas", due: "2026-08-25", completed: "2026-08-26", quality: 86 },
  { memberId: "fajar", projectId: "internal", skill: "devops", title: "Pemulihan cadangan basis data", due: "2026-08-24", completed: "2026-08-24", quality: 88 },
  { memberId: "wulan", projectId: "klinik", skill: "technical-writing", title: "Panduan pemulihan akses staf", due: "2026-08-20", completed: "2026-08-21", quality: 86 },
  { memberId: "putri", projectId: "batik", skill: "react", title: "Navigasi koleksi musiman", due: "2026-09-16", completed: "2026-09-18" },
  { memberId: "rafi", projectId: "koperasi", skill: "e2e", title: "Uji regresi pengajuan pinjaman", due: "2026-09-17", completed: "2026-09-18" },
  { memberId: "fajar", projectId: "internal", skill: "devops", title: "Pemantauan kapasitas penyimpanan", due: "2026-09-22", completed: "2026-09-21", quality: 92 },
  { memberId: "wulan", projectId: "klinik", skill: "technical-writing", title: "Panduan validasi identitas pasien", due: "2026-09-23", completed: "2026-09-24", quality: 88 },
];

// Manual criteria are entered by the demo manager. The automatic score always comes from actual task evidence.
const reviewsByMonth: Record<string, Record<string, [number, number]>> = {
  "2026-07": { ayu: [82, 85], bima: [75, 80], citra: [78, 82], hana: [80, 84], gita: [74, 80], wulan: [82, 80] },
  "2026-08": { ayu: [86, 87], bima: [82, 83], hana: [86, 84], nadia: [90, 88], gita: [78, 84], fajar: [81, 85], wulan: [85, 84] },
  "2026-09": { ayu: [88, 91], bima: [84, 85], citra: [85, 89], dimas: [83, 87], yoga: [85, 84], putri: [80, 81], nadia: [91, 89], hana: [86, 90], rafi: [83, 80], gita: [85, 88], fajar: [83, 88], wulan: [87, 89] },
};

const divisionPriorities: { name: string; skill: string; level: Level; target: number; action: string }[] = [
  { name: "Teknis", skill: "backend-api", level: 3, target: 3, action: "Pasangkan pengembang backend untuk meninjau rancangan endpoint." },
  { name: "Desain", skill: "uiux", level: 2, target: 2, action: "Tinjau bersama hasil uji kegunaan alur pendaftaran." },
  { name: "Mutu", skill: "e2e", level: 2, target: 2, action: "Latih penulisan uji regresi dengan pendampingan QA." },
  { name: "Operasi", skill: "technical-writing", level: 2, target: 2, action: "Lakukan tinjauan sejawat pada panduan operasional berikutnya." },
];

export function completeHrDemoHistory(state: DemoState): DemoState {
  if (state.hrDemoHistoryReady) return state;
  const members = state.members.map(member => {
    const sample = MEMBERS.find(person => person.id === member.id);
    if (!sample) return member;
    const division = member.division?.trim() ? member.division : sample.division;
    const canFillTeam = !member.team?.trim() && division?.trim() === sample.division;
    const team = canFillTeam ? sample.team : member.team;
    return division === member.division && team === member.team ? member : { ...member, division, team };
  });
  const departments = syncDepartments(state.departments ?? [], state.divisions ?? [], members).map(hub =>
    state.departments?.some(existing => existing.id === hub.id) ? hub : { ...hub, guests: ["hr@pantara.id", "manager@pantara.id"] }
  );
  const memberIds = new Set(members.map(member => member.id));
  const projectIds = new Set(state.projects.map(project => project.id));
  const skillIds = new Set(state.competencies.map(skill => skill.id));
  const tasks = [...state.tasks];
  for (const item of evidence) {
    const month = item.completed.slice(0, 7);
    const id = `HR-${month}-${item.memberId}`;
    if (!memberIds.has(item.memberId) || !projectIds.has(item.projectId) || tasks.some(task => task.id === id)) continue;
    const task: Task = {
      id, projectId: item.projectId, title: item.title, description: item.title, priority: "normal",
      status: "selesai", workStage: "done", dueDate: item.due, completedAt: item.completed,
      createdAt: month + "-01T09:00:00+07:00", qualityScore: item.quality, remainingHours: 0,
      assignments: [{ memberId: item.memberId, hours: 0 }], competencyIds: skillIds.has(item.skill) ? [item.skill] : [],
    };
    tasks.push({ ...task, departmentId: inferDepartment(task, members, departments) });
  }
  const performanceReviews: PerformanceReview[] = [...(state.performanceReviews ?? [])];
  for (const [period, samples] of Object.entries(reviewsByMonth)) {
    for (const [memberId, manual] of Object.entries(samples)) {
      if (!memberIds.has(memberId) || performanceReviews.some(review => review.memberId === memberId && review.period === period)) continue;
      const automatic = automaticPerformance(tasks, memberId, period);
      if (automatic.onTime === null) continue;
      performanceReviews.push({
        id: `review-${period}-${memberId}`, memberId, period, note: "", author: "Krisna Panca",
        automaticWeight: DEFAULT_PERFORMANCE_CONFIG.automaticWeight,
        criteria: DEFAULT_PERFORMANCE_CONFIG.criteria.map(({ id, name, weight }, index) => ({ id, name, weight, score: manual[index] })),
        automaticScore: automatic.score, onTimeScore: automatic.onTime, qualityScore: automatic.quality,
      });
    }
  }

  const existing = state.hrFollowUps ?? emptyFollowUps;
  const contracts = { ...existing.contracts };
  if (memberIds.has("hana")) contracts.hana ??= { fixedTerm: false, endDate: "2026-10-30" };
  if (memberIds.has("putri")) contracts.putri ??= { fixedTerm: true, endDate: "2026-11-30" };
  const development: Record<string, DevelopmentDraft> = { ...existing.development };
  for (const priority of divisionPriorities) {
    const member = members.find(person => person.division === priority.name);
    if (!member || !skillIds.has(priority.skill)) continue;
    const key = JSON.stringify(["division", groupIdentity(member, "division").key, "2026-09"]);
    development[key] ??= { competencyId: priority.skill, level: priority.level, target: priority.target, action: priority.action, reviewDate: "2026-10-23", goal: "", evidence: "" };
  }
  return { ...state, hrDemoHistoryReady: true, departments, members, tasks, performanceReviews, hrFollowUps: { ...existing, contracts, development } };
}
