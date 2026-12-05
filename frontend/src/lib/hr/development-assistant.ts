import type { Competency } from "../demo/types";

export const approaches = {
  practice: "Praktik terarah", mentoring: "Pendampingan", training: "Pelatihan dan praktik",
} as const;
export type Approach = keyof typeof approaches;
export interface DevelopmentOption {
  id: Approach; action: string; support: string; evidence: string; reason: string;
}
export interface NeedsReading { competencyId?: string; question?: string }

/** Offline demo. The provider only receives a need and an approved catalogue. */
export function readDevelopmentNeed(need: string, catalogue: Competency[], selectedCompetencyId?: string): NeedsReading {
  const text = need.toLocaleLowerCase("id").trim();
  if (/\b(akses|izin sistem|otorisasi)\b/.test(text)) return { question: "Apakah hambatannya keterampilan atau akses sistem? Jelaskan kemampuan yang ingin dilatih." };
  if (selectedCompetencyId && catalogue.some(skill => skill.id === selectedCompetencyId)) return { competencyId: selectedCompetencyId };
  const matches = catalogue.filter(skill => text.includes(skill.name.toLocaleLowerCase("id")));
  if (matches.length === 1) return { competencyId: matches[0].id };
  return { question: "Kompetensi mana yang diperlukan? Pilih dari katalog atau perjelas hasil kerja yang diharapkan." };
}

/** A newer input or a closed editor invalidates both success and failure responses. */
export async function currentNeedReading(read: () => NeedsReading | Promise<NeedsReading>, isCurrent: () => boolean) {
  try {
    const result = await read();
    return isCurrent() ? result : undefined;
  } catch {
    return isCurrent() ? { question: "Pembacaan gagal. Isi kebutuhan dan pilih pendekatan sendiri." } : undefined;
  }
}

export function developmentOptions(goal: string, available: Approach[], competency?: string): DevelopmentOption[] {
  const context = competency ? "Kompetensi: " + competency : "Sasaran: " + goal;
  const options: Record<Approach, Omit<DevelopmentOption, "id">> = {
    practice: { action: "Kerjakan satu kasus latihan dan bandingkan hasilnya dengan contoh. " + context, support: "Contoh kasus dan kriteria pemeriksaan",
      evidence: "Hasil praktik beserta pemeriksaan terhadap kriteria.", reason: "Kesempatan praktik tersedia." },
    mentoring: { action: "Amati contoh dari pendamping, coba satu kasus, lalu bahas hasilnya. " + context, support: "Sesi contoh dan umpan balik pendamping",
      evidence: "Hasil praktik mandiri setelah menerima umpan balik.", reason: "Dukungan pendamping tersedia." },
    training: { action: "Pelajari materi yang tersedia dan terapkan pada satu kasus kerja. " + context, support: "Materi belajar dan kesempatan penerapan",
      evidence: "Hasil penerapan materi pada satu kasus kerja.", reason: "Materi dan kesempatan penerapan tersedia." },
  };
  return [...new Set(available)].map(id => ({ id, ...options[id] }));
}
