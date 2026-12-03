import type { Factors } from "./engine/score";

/** Shared wording for every surface that explains assignment recommendations. */
export const MATCH_FACTORS: { key: keyof Factors; label: string; description: string; risk?: boolean }[] = [
  { key: "k", label: "Kesesuaian keahlian", description: "Keahlian anggota dibandingkan dengan kebutuhan tugas dan sumber datanya." },
  { key: "c", label: "Ruang beban kerja", description: "Semakin tinggi, semakin longgar kapasitas setelah tugas ini diberikan." },
  { key: "a", label: "Waktu sebelum tenggat", description: "Kecukupan jam kosong untuk mengerjakan tugas sebelum tenggat, setelah cuti dan tugas lain dihitung." },
  { key: "r", label: "Pengalaman dan minat", description: "Gabungan pengalaman tugas sejenis (70%) dan minat kerja (30%)." },
  { key: "f", label: "Risiko benturan tenggat", description: "Semakin tinggi, semakin banyak tenggat berdekatan. Faktor ini mengurangi kecocokan.", risk: true },
];
