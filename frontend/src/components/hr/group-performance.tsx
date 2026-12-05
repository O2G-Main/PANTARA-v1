import { date, percent } from "@/lib/format";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Person, SectionTitle } from "@/components/app/parts";
import type { Competency, Member, PerformanceReview, Task } from "@/lib/demo/types";
import { divisionComparison, finishedForPeople, teamChoices, type ReviewRows } from "@/lib/hr/division-report";
import { groupIdentity, type DevelopmentDraft } from "@/lib/hr/follow-up";
import { monthName, statuses } from "@/lib/hr/overview";
import { developmentSchedule } from "@/lib/hr/development-queue";
import { updateQuery } from "@/lib/hr/query";
import { Choice } from "./filter-combobox";
import { DivisionComparison, DivisionTrend, ReviewDonut, type DetailHref } from "./division-charts";
import { CompetencyEvidence, TaskEvidence } from "./division-evidence";
import styles from "./division-report.module.css";

interface ReportProps {
  rows: ReviewRows;
  allRows: ReviewRows;
  tasks: Task[];
  month: string;
  selected: string;
  teamKey: string;
  section: string;
  segment: string;
  filtered: boolean;
  href: DetailHref;
  memberHref: (id: string, period?: string) => string;
  competencies: Competency[];
  reviews: PerformanceReview[];
  drafts: Record<string, DevelopmentDraft>;
  development: (by: "team" | "division", key: string, people: Member[]) => ReactNode;
}

export function GroupPerformance({ rows, allRows, tasks, month, selected, teamKey, section, segment, filtered, href, memberHref, competencies, reviews, drafts, development }: ReportProps) {
  const divisionRows = allRows.filter(row => groupIdentity(row.member, "division").key === selected);
  if (!divisionRows.length) {
    if (!rows.length) return <section className="card spaced"><SectionTitle title="Belum ada divisi dalam cakupan ini" /><p className="muted">Ubah filter untuk melihat anggota dan tugas divisi lain.</p></section>;
    const groups = divisionComparison(rows, tasks, month);
    const people = rows.map(row => row.member);
    const plans = developmentSchedule(people, drafts).filter(item => item.scope !== "individual" && item.month === month);
    return <div className={styles.report}>
      <p className={styles.scope}>{monthName(month)} · {filtered ? "Divisi dan anggota sesuai filter" : "Seluruh divisi"}</p>
      {plans.length > 0 && <section className="card">
        <SectionTitle title="Jadwal tinjauan pengembangan" />
        <ul className={styles.planList}>{plans.map(plan => <li key={plan.key}>
          <Link className="text-link" href={plan.href}>{plan.label}</Link>
          <span>Draf tersimpan · Tinjauan {date(plan.reviewDate)}</span>
        </li>)}</ul>
      </section>}
      <div className={styles.grid}>
        <ReviewDonut rows={rows} href={status => href("", { group: "individual", status, contracts: "", teamKey: "", section: "", segment: "" })} />
        <DivisionTrend people={people} reviews={reviews} month={month} memberHref={memberHref} />
        <DivisionComparison groups={groups} href={href} metric="reviews" total={people.length} />
        <DivisionComparison groups={groups} href={href} metric="tasks" total={finishedForPeople(tasks, people, month).length} />
      </div>
    </div>;
  }
  const division = groupIdentity(divisionRows[0].member, "division");
  const choices = teamChoices(divisionRows.map(row => row.member), selected, month, drafts, teamKey);
  const team = Object.hasOwn(choices, teamKey) ? teamKey : "";
  const inTeam = (member: Member) => !team || groupIdentity(member, "team").key === team;
  const fullPeople = divisionRows.map(row => row.member).filter(inTeam);
  const scopedRows = rows.filter(row => groupIdentity(row.member, "division").key === selected && inTeam(row.member));
  const people = scopedRows.map(row => row.member);
  const group = team ? "team" : "division";
  const groupKey = team || selected;
  const plan = development(group, groupKey, fullPeople);
  const savedDraft = drafts[JSON.stringify([group, groupKey, month])];
  const sections = { summary: "Ringkasan", members: "Anggota", skills: "Kompetensi", ...(plan ? { plan: "Rencana pengembangan" } : {}) };
  const active = Object.hasOwn(sections, section) ? section : "summary";
  const to = (section: string, segment = "") => href(selected, { section, segment, teamKey: team });
  const memberSegment = Object.hasOwn(statuses, segment) ? segment : "";
  const membersShown = scopedRows.filter(row => !memberSegment || row.status === memberSegment);
  return <div className={styles.report}>
    <div><Link href={href("", { section: "", segment: "", teamKey: "" })} className="back-link"><ChevronLeft size={16} aria-hidden="true" /> Kembali ke divisi</Link></div>
    <section className="card">
      <div className={styles.detailTitle}><SectionTitle title={division.label} subtitle={monthName(month) + " · " + (team ? choices[team] : "Seluruh divisi") + " · " + fullPeople.length + " anggota"} />
        <Choice label="Tim dalam divisi" value={team} choices={choices} onChange={key => updateQuery({ group: "division", groupKey: selected, teamKey: key, segment: "" }, true)} /></div>
      {savedDraft && <p className="small muted">Draf tersimpan{savedDraft.reviewDate && " · Tinjauan " + date(savedDraft.reviewDate)}</p>}
      <nav className={styles.sections} aria-label="Detail divisi">{Object.entries(sections).map(([key, label]) => <Link href={to(key)} scroll={false} key={key} aria-current={active === key ? "page" : undefined}>{label}</Link>)}</nav>
    </section>
    {filtered && <p className={styles.scope}>{active === "skills" || active === "plan" ? "Kompetensi dan target pengembangan mencakup seluruh anggota kelompok terpilih." : people.length + " dari " + fullPeople.length + " anggota kelompok sesuai filter aktif."}</p>}
    {active === "summary" && <>
      <div className={styles.grid}>
        <ReviewDonut rows={scopedRows} href={status => to("members", status)} />
        <DivisionTrend people={people} reviews={reviews} month={month} memberHref={memberHref} />
      </div>
      <TaskEvidence members={allRows.map(row => row.member)} tasks={finishedForPeople(tasks, people, month)} segment={segment === "ontime" || segment === "late" ? segment : ""} href={key => to("summary", key)} />
    </>}
    {active === "members" && <section className="card" id="anggota-divisi"><SectionTitle title="Anggota dan penilaian" subtitle={monthName(month)} />
      <nav className={styles.pills} aria-label="Filter anggota menurut status">{Object.entries({ "": "Semua", ...statuses }).map(([key, label]) =>
        <Link key={key} href={to("members", key)} scroll={false} aria-current={memberSegment === key ? "true" : undefined}>{label} <b>{scopedRows.filter(row => !key || row.status === key).length}</b></Link>)}</nav>
      {membersShown.length ? <div className="hr-people-grid">{membersShown.map(({ member, status, score }) => <Link key={member.id} href={memberHref(member.id)} className="hr-person-card">
        <Person member={member} /><div className="hr-card-result"><span data-status={status}>{statuses[status]}</span>{score !== null && <strong>{percent(score / 100)}</strong>}</div>
      </Link>)}</div> : <p className={styles.note}>Tidak ada anggota dengan status ini dalam cakupan terpilih.</p>}
    </section>}
    {active === "skills" && <CompetencyEvidence people={fullPeople} competencies={competencies} draft={drafts[JSON.stringify([group, groupKey, month])]} editable={Boolean(plan)} planHref={to("plan")} />}
    {active === "plan" && plan}
  </div>;
}
