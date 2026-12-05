import Link from "next/link";
import { SectionTitle } from "@/components/app/parts";
import type { Competency, Member, Task } from "@/lib/demo/types";
import { shortDate, percent } from "@/lib/format";
import { divisionBaseline } from "@/lib/hr/development-cycle";
import { completedOnTime, type DevelopmentDraft } from "@/lib/hr/follow-up";
import styles from "./division-report.module.css";

export function TaskEvidence({ tasks, members, segment, href }: {
  tasks: Task[]; members: Member[]; segment: string; href: (segment: string) => string;
}) {
  const names = new Map(members.map(member => [member.id, member.name]));
  const filtered = tasks.filter(task => segment === "ontime" ? completedOnTime(task) : segment === "late" ? !completedOnTime(task) : true);
  const ontime = tasks.filter(completedOnTime).length;
  const segments = [{ key: "", label: "Semua", count: tasks.length }, { key: "ontime", label: "Tepat waktu", count: ontime }, { key: "late", label: "Terlambat", count: tasks.length - ontime }];
  return <section className="card" id="bukti-tugas"><SectionTitle title="Bukti tugas selesai" subtitle="Tugas anggota dalam cakupan terpilih, berdasarkan tanggal selesai." />
    <nav className={styles.pills} aria-label="Filter bukti tugas">{segments.map(item => <Link key={item.key} href={href(item.key)} scroll={false} aria-current={segment === item.key ? "true" : undefined}>{item.label} <b>{item.count}</b></Link>)}</nav>
    {filtered.length ? <div className="table-scroll stack-table"><table><thead><tr><th>Tugas</th><th>Penanggung jawab</th><th>Tenggat</th><th>Selesai</th><th>Kualitas</th></tr></thead>
      <tbody>{filtered.map(task => <tr key={task.id}><td>{task.title}</td><td data-label="Penanggung jawab">{[...new Set(task.assignments.map(a => a.memberId))].map(id => names.get(id) ?? id).join(", ")}</td>
        <td data-label="Tenggat">{shortDate(task.dueDate.slice(0, 10))}</td><td data-label="Selesai">{shortDate(task.completedAt!.slice(0, 10))}<small className={styles.dateLabel} data-late={!completedOnTime(task)}>{completedOnTime(task) ? "Tepat waktu" : "Terlambat"}</small></td>
        <td data-label="Kualitas">{task.qualityScore == null ? "Belum diisi" : percent(task.qualityScore / 100)}</td></tr>)}</tbody>
    </table></div> : <p className={styles.note}>Tidak ada tugas selesai yang cocok pada bulan ini.</p>}
  </section>;
}

const levels = ["", "Dasar", "Mandiri", "Mahir"];

export function CompetencyEvidence({ people, competencies, draft, planHref, editable }: {
  people: Member[]; competencies: Competency[]; draft?: DevelopmentDraft; planHref: string; editable: boolean;
}) {
  const skills = competencies.map(skill => {
    const counts = [0, 0, 0, 0];
    for (const person of people) {
      const level = Math.max(0, ...person.competencies.filter(item => item.id === skill.id).map(item => item.level));
      if (level > 0) counts[level]++;
    }
    return { ...skill, counts, total: counts[1] + counts[2] + counts[3] };
  }).filter(skill => skill.total || skill.id === draft?.competencyId).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "id"));
  const priority = draft?.competencyId && competencies.find(skill => skill.id === draft.competencyId);
  const current = draft ? divisionBaseline(draft, people).length : 0;
  const gap = draft ? Math.max(0, draft.target - current) : 0;
  return <section className="card"><SectionTitle title="Cakupan kompetensi" subtitle={"Profil saat ini · " + people.length + " anggota dalam kelompok"} />
    {draft && priority ? <div className={styles.target}>
      <div><small>Prioritas pengembangan</small><h3>{priority.name}</h3><p>Level minimum {levels[draft.level]?.toLowerCase() || draft.level}</p></div>
      <div><b>{current} / {draft.target}</b><p>{draft.divisionPopulation === "employees" ? "Karyawan terverifikasi di profil saat ini" : gap ? "Perlu " + gap + " anggota lagi" : "Target tercapai"}</p></div>
    </div> : <p className={styles.note}>Belum ada target kompetensi untuk periode ini.{editable && <> <Link className="text-link" href={planHref}>Tetapkan target</Link></>}</p>}
    {skills.length ? <div className="table-scroll stack-table"><table><thead><tr><th>Kompetensi</th>{levels.slice(1).map(label => <th key={label}>{label}</th>)}<th>Total anggota</th></tr></thead>
      <tbody>{skills.map(skill => <tr key={skill.id}><td>{skill.name}</td>{skill.counts.slice(1).map((count, i) => <td key={i} data-label={levels[i + 1]}><span className={styles.heat} data-populated={count > 0}>{count}</span></td>)}<td data-label="Total anggota"><strong>{skill.total}</strong></td></tr>)}</tbody>
    </table></div> : <p className={styles.note}>Belum ada kompetensi tercatat untuk kelompok ini.</p>}
  </section>;
}
