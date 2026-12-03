import { ClipboardList, Users } from "lucide-react";
import styles from "./graph-legend.module.css";

const GROUPS = [
  { label: "Pekerjaan dan tugas", icon: ClipboardList, items: [
    { tone: "crit", label: "Perlu perhatian" },
    { tone: "warn", label: "Belum selesai" },
    { tone: "ok", label: "Selesai" },
    { tone: "neutral", label: "Draf atau tanpa tugas" },
  ] },
  { label: "Kapasitas anggota", icon: Users, items: [
    { tone: "crit", label: "Penuh atau berlebih" },
    { tone: "warn", label: "Hampir penuh" },
    { tone: "ok", label: "Masih tersedia" },
    { tone: "neutral", label: "Jam belum diisi" },
  ] },
];

export function GraphLegend() {
  return <div className={styles.root} role="group" aria-label="Arti indikator peta">
    {GROUPS.map(group => <div key={group.label} role="group" aria-label={group.label}>
      <p className={styles.heading}><group.icon size={16} aria-hidden="true" />{group.label}</p>
      <ul className={styles.items}>{group.items.map(item => <li key={item.tone}><span className={`${styles.marker} ${styles[item.tone]}`} aria-hidden="true" />{item.label}</li>)}</ul>
    </div>)}
  </div>;
}
