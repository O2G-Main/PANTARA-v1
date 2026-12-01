"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GroupPerformance } from "@/components/hr/group-performance";
import { MonthlySummary } from "@/components/hr/monthly-summary";
import { MonthPicker } from "@/components/hr/month-picker";
import { Choice, FilterCombobox } from "@/components/hr/filter-combobox";
import { PerformanceDetail } from "@/components/hr/performance-detail";
import { ContractFollowUp, DevelopmentFollowUp } from "@/components/hr/review-follow-up";
import { PageHeading, Person, SectionTitle } from "@/components/app/parts";
import { DATA_MODE } from "@/lib/api";
import { date } from "@/lib/format";
import { PERIOD } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { emptyFollowUps, employmentKind, employmentLabels } from "@/lib/hr/follow-up";
import { monthlyResults, monthName, statuses } from "@/lib/hr/overview";
import { updateQuery } from "@/lib/hr/query";

const views = { individual: "Individu", team: "Tim", division: "Divisi" };

export default function HrHistory() {
  const { members, tasks, competencies, performanceReviews = [], period, hrFollowUps = emptyFollowUps, dispatch } = useDemo();
  const params = useSearchParams();
  const rawMonth = params.get("month") ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(rawMonth) ? rawMonth : (period?.start || PERIOD.start).slice(0, 7);
  const query = params.get("q") ?? "";
  const division = params.get("division") ?? "";
  const team = params.get("team") ?? "";
  const kind = params.get("employment") ?? "";
  const status = params.get("status") ?? "";
  const group = params.get("group") ?? "individual";
  const groupKey = params.get("groupKey") ?? "";
  const contractView = params.get("contracts") === "1";
  const editable = DATA_MODE === "mock";
  const divisions = [...new Set(members.flatMap(member => member.division?.trim() || []))].sort();
  const teams = [...new Set(members.flatMap(member => (!division || member.division?.trim() === division) && member.team?.trim() || []))].sort();
  const results = monthlyResults(members, performanceReviews, month);
  const selected = results.find(row => row.member.id === params.get("member"));
  const completed = tasks.filter(task => task.status === "selesai" && task.completedAt?.startsWith(month));
  const scoped = results.filter(({ member }) => {
    const employment = employmentKind(member, hrFollowUps.contracts[member.id]);
    return (!division || member.division?.trim() === division) &&
      (!team || member.team?.trim() === team) &&
      (!kind || employment === kind) &&
      (!contractView || group !== "individual" || employment !== "employee") &&
      (member.name + " " + member.email).toLowerCase().includes(query.trim().toLowerCase());
  });
  const shown = scoped.filter(row => !status || row.status === status);
  const ids = new Set(scoped.map(row => row.member.id));
  const scopedTasks = completed.filter(task => task.assignments.some(a => ids.has(a.memberId)));

  function href(key: "member" | "groupKey", value: string) {
    const next = new URLSearchParams(params);
    next.set("month", month);
    if (value) next.set(key, value);
    else next.delete(key);
    return "/hr/riwayat?" + next;
  }

  return <div className="page-enter">
    <PageHeading title="Riwayat & performa" subtitle="Tinjau bukti kerja untuk evaluasi kontrak dan pengembangan anggota serta tim." />
    <section className="card"><div className="toolbar">
      <MonthPicker value={month} onChange={month => updateQuery({ month })} />
      {!selected && <>
        <FilterCombobox label="Anggota" placeholder="Cari nama atau email" options={members.map(member => ({ label: member.name, detail: member.email }))} value={query} onChange={q => updateQuery({ q, groupKey: "" })} />
        <FilterCombobox label="Divisi" placeholder="Semua divisi" options={divisions.map(label => ({ label }))} value={division} onChange={division => updateQuery({ division, team: "", groupKey: "" })} />
        <FilterCombobox label="Tim" placeholder="Semua tim" options={teams.map(label => ({ label }))} value={team} onChange={team => updateQuery({ team, groupKey: "" })} />
        <Choice label="Jenis hubungan kerja" choices={{ "": "Semua jenis", ...employmentLabels }} value={kind} onChange={employment => updateQuery({ employment, groupKey: "" })} />
        <Choice label="Status penilaian" choices={{ "": "Semua status", ...statuses }} value={status} onChange={status => updateQuery({ status, groupKey: "" })} />
      </>}
    </div></section>
    {selected ? <>
      <Link className="button secondary spaced" href={href("member", "")}>Kembali ke ringkasan</Link>
      <PerformanceDetail member={selected.member} month={month} reviews={performanceReviews} tasks={tasks} />
      {editable && <ContractFollowUp
        key={JSON.stringify(["contract", selected.member.id, month])}
        member={selected.member} profile={hrFollowUps.contracts[selected.member.id]}
        draft={hrFollowUps.renewals[JSON.stringify([selected.member.id, month])]}
        tasks={completed.filter(task => task.assignments.some(a => a.memberId === selected.member.id))}
        saveProfile={draft => dispatch({ type: "hrFollowUp", section: "contracts", key: selected.member.id, draft })}
        saveDraft={draft => dispatch({ type: "hrFollowUp", section: "renewals", key: JSON.stringify([selected.member.id, month]), draft })}
      />}
      {editable && selected.member.employmentType !== "freelancer" && <DevelopmentFollowUp
        key={JSON.stringify(["individual", selected.member.id, month])} competencies={competencies}
        draft={hrFollowUps.development[JSON.stringify(["individual", selected.member.id, month])]}
        save={draft => dispatch({ type: "hrFollowUp", section: "development", key: JSON.stringify(["individual", selected.member.id, month]), draft })}
      />}
    </> : <>
      <div className="toolbar spaced">
        <div className="toggle" role="group" aria-label="Tingkat rekap">{Object.entries(views).map(([key, label]) =>
          <button key={key} aria-pressed={group === key} className={group === key ? "selected" : ""} onClick={() => updateQuery({ group: key, groupKey: "", contracts: "" })}>{label}</button>
        )}</div>
        {group === "individual" && <button className="button secondary" aria-pressed={contractView} onClick={() => updateQuery({ contracts: contractView ? "" : "1", employment: "" })}>Tinjauan kontrak</button>}
      </div>
      {!groupKey && <MonthlySummary rows={scoped} tasks={scopedTasks} status={status} select={status => updateQuery({ status })} />}
      {group === "team" || group === "division" ? <GroupPerformance
        rows={shown} allRows={results} tasks={tasks} by={group} month={month} selected={groupKey}
        href={key => href("groupKey", key)} memberHref={id => href("member", id)} competencies={competencies}
        development={(key, people) => {
          const draftKey = JSON.stringify([group, key, month]);
          return editable && <DevelopmentFollowUp key={draftKey} people={people} competencies={competencies}
            draft={hrFollowUps.development[draftKey]}
            save={draft => dispatch({ type: "hrFollowUp", section: "development", key: draftKey, draft })} />;
        }}
      /> : <section className="card spaced">
        <SectionTitle title={contractView ? "Tinjauan kontrak" : "Ringkasan anggota"} subtitle={shown.length + " anggota · " + monthName(month)} />
        {shown.length ? <div className="hr-people-grid">{shown.map(({ member, status, score }) => {
          const profile = hrFollowUps.contracts[member.id];
          const employment = employmentKind(member, profile);
          const renewal = hrFollowUps.renewals[JSON.stringify([member.id, month])];
          return <Link key={member.id} className="hr-person-card" href={href("member", member.id)}>
            <Person member={member} />
            <p className="muted">{employmentLabels[employment]} · {member.division || "Divisi belum diisi"}{member.team && " · " + member.team}</p>
            {contractView && <p>Akhir kontrak {profile?.endDate ? date(profile.endDate) : "belum diisi"}{renewal && " · Draf tersimpan"}</p>}
            <p>{completed.filter(task => task.assignments.some(a => a.memberId === member.id)).length} tugas selesai</p>
            <div className="hr-card-result"><span data-status={status}>{statuses[status]}</span>{score !== null && <strong>{Math.round(score)} / 100</strong>}</div>
          </Link>;
        })}</div> : <p>Tidak ada anggota yang cocok dengan filter ini.</p>}
      </section>}
    </>}
  </div>;
}
