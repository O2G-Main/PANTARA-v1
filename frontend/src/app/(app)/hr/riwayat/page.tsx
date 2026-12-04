"use client";

import Link from "next/link";
import { useState } from "react";
import { Building2, ListFilter, Users, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { GroupPerformance } from "@/components/hr/group-performance";
import { MonthlySummary } from "@/components/hr/monthly-summary";
import { MonthPicker } from "@/components/hr/month-picker";
import { Choice, FilterCombobox } from "@/components/hr/filter-combobox";
import { MemberOnboarding } from "@/components/hr/onboarding-plan";
import { PerformanceDetail } from "@/components/hr/performance-detail";
import { developmentRecords } from "@/lib/hr/development-records";
import { DevelopmentFollowUp } from "@/components/hr/development-editor";
import { ContractFollowUp } from "@/components/hr/review-follow-up";
import { EmptyState, PageHeading, Person, SectionTitle } from "@/components/app/parts";
import { api, DATA_MODE } from "@/lib/api";
import { date, percent } from "@/lib/format";
import { PERIOD } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { contractFilters, contractQueue } from "@/lib/hr/contract-queue";
import { emptyFollowUps, employmentKind, employmentLabels } from "@/lib/hr/follow-up";
import { monthlyResults, monthName, statuses } from "@/lib/hr/overview";
import { finishedForPeople } from "@/lib/hr/division-report";
import { historyHref, historyMemberHref, historyParams } from "@/lib/hr/history-navigation";
import styles from "./history.module.css";

const overview = { groupKey: "", teamKey: "", section: "", segment: "" };
const clearFilters = { q: "", division: "", team: "", status: "", employment: "" };

export default function HrHistory() {
  const account = useSession();
  const { members, tasks, competencies, performanceReviews = [], period, hrDemoHistoryReady, hrFollowUps = emptyFollowUps, hrOnboarding, dispatch, loading, error, today } = useDemo();
  const params = historyParams(useSearchParams());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const rawMonth = params.get("month") ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(rawMonth) ? rawMonth : (period?.start || PERIOD.start).slice(0, 7);
  const query = params.get("q") ?? "";
  const division = params.get("division") ?? "";
  const team = params.get("team") ?? "";
  const kind = params.get("employment") ?? "";
  const status = params.get("status") ?? "";
  const group = params.get("group") === "division" ? "division" : "individual";
  const groupKey = params.get("groupKey") ?? "";
  const contractView = group === "individual" && params.get("contracts") === "1";
  const rawDeadline = params.get("contractDeadline") ?? "";
  const deadline = contractView && Object.hasOwn(contractFilters, rawDeadline) ? rawDeadline : "";
  const editable = DATA_MODE === "mock" || account?.role === "hr";
  const divisions = [...new Set(members.flatMap(member => member.division?.trim() || []))].sort();
  const teams = [...new Set(members.flatMap(member => (!division || member.division?.trim() === division) && member.team?.trim() || []))].sort();
  const results = monthlyResults(members, performanceReviews, month);
  const selected = results.find(row => row.member.id === params.get("member"));
  const completed = finishedForPeople(tasks, members, month);
  const matching = results.filter(({ member }) => {
    const employment = employmentKind(member, hrFollowUps.contracts[member.id]);
    return (!division || member.division?.trim() === division) &&
      (!team || member.team?.trim() === team) &&
      (!kind || employment === kind) &&
      (member.name + " " + member.email).toLowerCase().includes(query.trim().toLowerCase());
  });
  const contracts = contractView ? contractQueue(matching, hrFollowUps.contracts, today) : [];
  const scoped = contractView ? contracts.filter(item => !deadline || item.deadline === deadline).map(item => item.row) : matching;
  const shown = scoped.filter(row => !status || row.status === status);
  const contractByMember = new Map(contracts.map(item => [item.row.member.id, item]));
  const ids = new Set(shown.map(row => row.member.id));
  const scopedTasks = completed.filter(task => task.assignments.some(a => ids.has(a.memberId)));

  const filters = [
    { key: "q", label: "Anggota", value: query },
    { key: "division", label: "Divisi", value: division },
    { key: "team", label: "Tim", value: team },
    { key: "employment", label: "Hubungan kerja", value: employmentLabels[kind as keyof typeof employmentLabels] },
    { key: "status", label: "Penilaian", value: statuses[status as keyof typeof statuses] },
  ].filter(item => item.value);
  const href = (changes: Record<string, string>) => historyHref(params, { month, ...changes });
  const change = (changes: Record<string, string>) => window.history.replaceState(null, "", href(changes));
  const groupHref = (key: string, patch: Record<string, string> = {}) =>
    href({ ...overview, group: "division", groupKey: key, ...(key && key === groupKey ? {
      teamKey: params.get("teamKey") ?? "", section: params.get("section") ?? "", segment: params.get("segment") ?? "",
    } : {}), ...patch });
  const memberHref = (member: string, period = month) => historyMemberHref(params, month, member, period);

  const isContract = selected && employmentKind(selected.member, hrFollowUps.contracts[selected.member.id]) !== "employee";
  const contract = selected && (
    <ContractFollowUp
        key={JSON.stringify(["contract", selected.member.id, month])}
        secondary={!isContract}
        member={selected.member} profile={hrFollowUps.contracts[selected.member.id]}
        draft={hrFollowUps.renewals[JSON.stringify([selected.member.id, month])]}
        tasks={completed.filter(task => task.assignments.some(a => a.memberId === selected.member.id))}
        saveProfile={async draft => {
          if (DATA_MODE === "api") {
            await api.hr.saveContractFollowUp(selected.member.id, draft);
          }
          dispatch({ type: "hrFollowUp", section: "contracts", key: selected.member.id, draft });
        }}
        saveDraft={async draft => {
          const key = JSON.stringify([selected.member.id, month]);
          if (DATA_MODE === "api") {
            await api.hr.saveRenewalFollowUp(key, draft);
          }
          dispatch({ type: "hrFollowUp", section: "renewals", key, draft });
        }}
      />
  );
  const plans = developmentRecords(hrFollowUps.development, month);
  const planLink = (view: "individual" | "division", owner: string) => <Link className="button secondary spaced" href={
    "/hr/pengembangan?" + new URLSearchParams({ view, month, [view === "division" ? "division" : "member"]: owner, edit: "1" })
  }>Buka rencana pengembangan</Link>;
  const development = selected && selected.member.employmentType !== "freelancer" && (
    DATA_MODE === "mock" ? planLink("individual", selected.member.id) : <DevelopmentFollowUp
        key={JSON.stringify(["individual", selected.member.id, month])} competencies={competencies}
        draft={hrFollowUps.development[JSON.stringify(["individual", selected.member.id, month])]}
        save={async draft => {
          const key = JSON.stringify(["individual", selected.member.id, month]);
          if (DATA_MODE === "api") {
            await api.hr.saveDevelopmentFollowUp(key, draft);
          }
          dispatch({ type: "hrFollowUp", section: "development", key, draft });
        }}
      />
  );

  return <div className="page-enter">
    <PageHeading title="Riwayat & performa" subtitle="Tinjau penilaian, bukti kerja, dan kebutuhan pengembangan anggota."
      actions={<MonthPicker value={month} onChange={month => change({ month })} />} />
    {error && <p className="decision-banner warn" role="alert">{error}</p>}
    {loading && !members.length && <p className="card" role="status">Memuat riwayat &amp; performa…</p>}
    {(!loading || members.length > 0) && <>{!selected && <>
      <div className={styles.controls}>
        <div className="toggle" role="group" aria-label="Tingkat rekap">
          <button type="button" aria-pressed={group === "individual"} className={group === "individual" ? "selected" : ""} onClick={() => change({ ...overview, group: "individual", contracts: "", contractDeadline: "" })}><Users size={16} />Individu</button>
          <button type="button" aria-pressed={group === "division"} className={group === "division" ? "selected" : ""} onClick={() => change({ ...overview, group: "division", contracts: "", contractDeadline: "" })}><Building2 size={16} />Divisi</button>
        </div>
        <div className={styles.tools}>
          {group === "individual" && <button className="button secondary" aria-pressed={contractView} onClick={() => change({ contracts: contractView ? "" : "1", contractDeadline: "", employment: "" })}>Tinjauan kontrak</button>}
          <button className="button secondary" type="button" aria-expanded={filtersOpen} aria-controls="hr-history-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
            <ListFilter size={16} />Filter{filters.length > 0 && <span className={styles.badge}>{filters.length}</span>}
          </button>
        </div>
      </div>
      <div id="hr-history-filters" hidden={!filtersOpen} className={styles.filters}>
        <FilterCombobox label="Anggota" placeholder="Cari nama atau email" options={members.map(member => ({ label: member.name, detail: member.email }))} value={query} onChange={q => change({ ...overview, q })} />
        <FilterCombobox label="Divisi" placeholder="Semua divisi" options={divisions.map(label => ({ label }))} value={division} onChange={division => change({ ...overview, division, team: "" })} />
        <FilterCombobox label="Tim" placeholder="Semua tim" options={teams.map(label => ({ label }))} value={team} onChange={team => change({ ...overview, team })} />
        <Choice label="Jenis hubungan kerja" choices={{ "": "Semua jenis", ...employmentLabels }} value={kind} onChange={employment => change({ ...overview, employment, ...(employment === "employee" ? { contracts: "", contractDeadline: "" } : {}) })} />
        <Choice label="Status penilaian" choices={{ "": "Semua status", ...statuses }} value={status} onChange={status => change({ ...overview, status })} />
        {filters.length > 0 && <button className="text-link" type="button" onClick={() => change({ ...overview, ...clearFilters, contractDeadline: "" })}>Hapus filter</button>}
      </div>
      {contractView && <div className={styles.contractFilter}><Choice label="Tanggal akhir kontrak" choices={contractFilters} value={deadline}
        onChange={contractDeadline => change({ contractDeadline })} /></div>}
      {filters.length > 0 && <div className={styles.applied} aria-label="Filter aktif">
        {filters.map(filter => <button type="button" key={filter.key} aria-label={`Hapus filter ${filter.label} ${filter.value}`}
          onClick={() => change({ ...overview, [filter.key]: "", ...(filter.key === "division" ? { team: "" } : {}) })}>
          {filter.label} · {filter.value}<X size={13} />
        </button>)}
      </div>}
      {DATA_MODE === "mock" && !hrDemoHistoryReady && <aside className={styles.demo}>
        <p>Tambahkan contoh riwayat Juli sampai September 2026 ke sesi ini.</p>
        <button className="button secondary" onClick={() => dispatch({ type: "completeHrDemoHistory" })}>Lengkapi data demo</button>
      </aside>}
    </>}
    {selected ? <>
      <Link className="button secondary" href={memberHref("")}>{group === "division" && groupKey ? "Kembali ke divisi" : "Kembali ke ringkasan"}</Link>
      <PerformanceDetail member={selected.member} month={month} reviews={performanceReviews} tasks={tasks}
        followUp={editable && <>{DATA_MODE === "mock" && <p className="small muted spaced">Draf tindak lanjut disimpan di sesi tab ini.</p>}
          {isContract && contract}
          <div id="rencana-pengembangan">{development}</div>
          {DATA_MODE === "mock" && account?.role === "hr" && selected.member.employmentType !== "freelancer" && (
            <MemberOnboarding key={selected.member.id} saved={hrOnboarding?.[selected.member.id]}
              onSave={plan => dispatch({ type: "saveHrOnboarding", memberId: selected.member.id, plan })} />
          )}
          {!isContract && contract}
        </>} />
    </> : <>
      {group === "individual" && <MonthlySummary rows={scoped} members={members} tasks={scopedTasks} status={status} segment={params.get("segment") ?? ""} href={href} />}
      {group === "division" ? <GroupPerformance
        rows={shown} allRows={results} tasks={tasks} reviews={performanceReviews} month={month} selected={groupKey}
        teamKey={params.get("teamKey") ?? ""} section={params.get("section") ?? ""} segment={params.get("segment") ?? ""}
        filtered={filters.length > 0} href={groupHref} memberHref={memberHref} competencies={competencies} drafts={hrFollowUps.development}
        development={(by, key, people) => {
          const draftKey = JSON.stringify([by, key, month]);
          if (DATA_MODE === "mock" && by === "division" && people[0]?.division?.trim()) return planLink("division", people[0].division.trim());
          return editable && <DevelopmentFollowUp demo={DATA_MODE === "mock"} key={draftKey} people={people} competencies={competencies}
            draft={hrFollowUps.development[draftKey]}
            save={async draft => {
              if (DATA_MODE === "api") {
                await api.hr.saveDevelopmentFollowUp(draftKey, draft);
              }
              dispatch({ type: "hrFollowUp", section: "development", key: draftKey, draft });
            }} />;
        }}
      /> : <section className="card spaced">
        <SectionTitle title={contractView ? "Tinjauan kontrak" : "Ringkasan anggota"} subtitle={shown.length + " anggota · " + monthName(month)} />
        {shown.length ? <div className="hr-people-grid">{shown.map(({ member, status, score }) => {
          const profile = hrFollowUps.contracts[member.id];
          const employment = employmentKind(member, profile);
          const contractInfo = contractByMember.get(member.id);
          const plan = plans.find(row => row.scope === "individual" && row.owner === member.id)?.draft;
          const renewal = hrFollowUps.renewals[JSON.stringify([member.id, month])];
          return <Link key={member.id} className="hr-person-card" href={memberHref(member.id)}>
            <Person member={member} />
            <p className="muted">{employmentLabels[employment]} · {member.division || "Divisi belum diisi"}{member.team && " · " + member.team}</p>
            {contractView && <p>Akhir kontrak {contractInfo?.endDate ? date(contractInfo.endDate) : "belum diisi"}{contractInfo?.deadline && " · " + contractFilters[contractInfo.deadline]}{renewal && " · Draf tersimpan"}</p>}
            {plan && <p>Rencana pengembangan tersimpan{plan.reviewDate && " · Tinjauan " + date(plan.reviewDate)}</p>}
            <p>{completed.filter(task => task.assignments.some(a => a.memberId === member.id)).length} tugas selesai</p>
            <div className="hr-card-result"><span data-status={status}>{statuses[status]}</span>{score !== null && <strong>{percent(score / 100)}</strong>}</div>
          </Link>;
        })}</div> : <EmptyState icon={Users}
          title={filters.length || deadline ? "Tidak ada anggota yang cocok" : contractView ? "Belum ada anggota kontrak" : "Belum ada anggota"}
          text={filters.length || deadline ? "Ubah pilihan atau hapus filter untuk melihat hasil lain." : contractView ? "Freelancer dan karyawan bertanda kontrak akan muncul di sini." : "Tambahkan anggota dari halaman Anggota untuk memulai."}
          action={filters.length || deadline ? <button type="button" className="button secondary" onClick={() => change({ ...overview, ...clearFilters, contractDeadline: "" })}>Hapus filter</button> : undefined} />}
      </section>}
    </>}</>}
  </div>;
}
