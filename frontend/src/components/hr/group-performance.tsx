import { monthName, statuses, type monthlyResults } from "@/lib/hr/overview";
import { completedOnTime, groupIdentity } from "@/lib/hr/follow-up";
import { Person, SectionTitle } from "@/components/app/parts";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Competency, Member, Task } from "@/lib/demo/types";

type Rows = ReturnType<typeof monthlyResults>;

function GroupMetrics({ rows, tasks, month }: { rows: Rows; tasks: Task[]; month: string }) {
  const ids = new Set(rows.map(row => row.member.id));
  const scores = rows.flatMap(row => row.score === null ? [] : [row.score]);
  const finished = tasks.filter(task => task.status === "selesai" && task.completedAt?.startsWith(month) && task.assignments.some(a => ids.has(a.memberId)));
  return <>
    <p>{scores.length} dari {rows.length} anggota memiliki penilaian lengkap.</p>
    <progress max={rows.length || 1} value={scores.length} aria-label="Cakupan penilaian" />
    <strong>{scores.length ? "Rata-rata " + Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) + " / 100" : "Belum ada skor lengkap"}</strong>
    <p>{finished.length} tugas selesai · {finished.length ? finished.filter(completedOnTime).length + " dari " + finished.length + " tepat waktu" : "Ketepatan waktu belum tersedia"}</p>
  </>;
}

export function GroupPerformance({ rows, tasks, by, month, selected, href, memberHref, competencies, allRows, development }: {
  rows: Rows; allRows: Rows; tasks: Task[]; by: "team" | "division"; month: string; selected: string;
  href: (key: string) => string; memberHref: (id: string) => string; competencies: Competency[];
  development: (key: string, people: Member[]) => ReactNode;
}) {
  const groups = new Map<string, { label: string; division?: string; rows: Rows }>();
  for (const row of rows) {
    const { key, label, division } = groupIdentity(row.member, by);
    const group = groups.get(key) ?? { label, division, rows: [] };
    group.rows.push(row);
    groups.set(key, group);
  }
  const detail = groups.get(selected);
  if (detail) {
    const detailRows = allRows.filter(row => groupIdentity(row.member, by).key === selected);
    const people = detailRows.map(row => row.member);
    const skills = competencies.map(skill => ({
      ...skill,
      count: people.filter(member => member.competencies.some(item => item.id === skill.id && item.level > 0)).length,
    })).filter(skill => skill.count > 0);
    return <>
      <Link className="button secondary spaced" href={href("")}>Kembali ke rekap</Link>
      <section className="card spaced"><SectionTitle title={detail.label} subtitle={[detail.division, monthName(month)].filter(Boolean).join(" · ")} />
        <GroupMetrics rows={detailRows} tasks={tasks} month={month} />
      </section>
      <section className="card spaced"><SectionTitle title="Anggota kelompok" />
        <div className="hr-people-grid">{detailRows.map(({ member, status }) => <Link key={member.id} href={memberHref(member.id)} className="hr-person-card">
          <Person member={member} /><span>{statuses[status]}</span>
        </Link>)}</div>
      </section>
      <section className="card spaced"><SectionTitle title="Kompetensi tercatat" />
        {skills.length ? <ul className="hr-skill-list">{skills.map(skill => <li key={skill.id}>{skill.name} <strong>{skill.count} anggota</strong></li>)}</ul> : <p>Belum ada kompetensi yang tercatat.</p>}
      </section>
      {development(selected, people)}
    </>;
  }
  return <div className="hr-people-grid spaced">{[...groups].map(([key, group]) => <Link className="hr-person-card" href={href(key)} key={key}>
    <h3>{group.label}</h3>
    <small>{[group.division, monthName(month), group.rows.length + " anggota"].filter(Boolean).join(" · ")}</small>
    <GroupMetrics rows={group.rows} tasks={tasks} month={month} />
    <span className="brand-text">Lihat anggota dan kompetensi</span>
  </Link>)}{!groups.size && <p>Tidak ada kelompok yang cocok.</p>}</div>;
}
