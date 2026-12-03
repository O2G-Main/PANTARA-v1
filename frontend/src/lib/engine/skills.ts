import type { Competency, Member, Task } from "@/lib/demo/types";
import { memberLevel } from "./score";

/** Level minimum dianggap "menguasai": Mandiri (bisa mengerjakan tanpa didampingi). */
const MASTERY = 2;

/** Pemakaian katalog: kebutuhan tugas aktif, dan semua referensi yang harus dipertahankan saat menghapus. */
export function competencyUsage(id: string, members: Member[], tasks: Task[]) {
  const related = tasks.filter(task => task.dna?.requirements.some(item => item.competencyId === id) || task.competencyIds?.includes(id));
  return {
    holders: members.filter(member => memberLevel(member, id) > 0),
    activeTasks: related.filter(task => task.status !== "selesai" && task.status !== "draf"),
    canDelete: !related.length && !members.some(member => member.competencies.some(item => item.id === id) || member.prefers.includes(id) || member.avoids.includes(id)),
  };
}

export interface AtRiskSkill { competency: Competency; holders: Member[] }

/**
 * Kompetensi rawan: dikuasai paling banyak satu karyawan di level Mandiri ke atas
 * (konsentrasi pengetahuan / truck factor, 01-PRD R4). Yang belum dikuasai siapa pun didahulukan.
 */
export function atRiskCompetencies(competencies: Competency[], members: Member[]): AtRiskSkill[] {
  return competencies
    .map(competency => ({ competency, holders: members.filter(m => memberLevel(m, competency.id) >= MASTERY) }))
    .filter(r => r.holders.length <= 1)
    .sort((a, b) => a.holders.length - b.holders.length);
}
