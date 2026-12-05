"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Building2, CalendarDays, Search, Target, Users } from "lucide-react";
import { EmptyState, PageHeading, Person, SectionTitle } from "@/components/app/parts";
import { Choice } from "@/components/hr/filter-combobox";
import { Badge, Icon, type Tone } from "@/components/ui";
import { CoverageBar } from "./coverage-bar";
import { MonthPicker } from "@/components/hr/month-picker";
import { DevelopmentWorkflow } from "@/components/hr/development-workflow";
import { MemberOnboarding } from "@/components/hr/onboarding-plan";
import { DevelopmentFollowUp } from "@/components/hr/development-editor";
import { DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import { date } from "@/lib/format";
import { LEVEL_LABEL } from "@/lib/engine/score";
import { developmentCoverage, developmentEvidence, developmentKey, developmentRelation, developmentStatus, developmentStatuses,
  cycleMatches, divisionBaseline, divisionEmployees, emptyDevelopmentCycles, targetBelongsToMember } from "@/lib/hr/development-cycle";
import { approaches, type Approach } from "@/lib/hr/development-assistant";
import { developmentRecords, recordIdentity } from "@/lib/hr/development-records";
import { emptyFollowUps, type DevelopmentDraft } from "@/lib/hr/follow-up";
import { monthName } from "@/lib/hr/overview";
import { updateQuery } from "@/lib/hr/query";
import { validCalendarMonth } from "@/lib/task-calendar";
import styles from "./development.module.css";

const editable = DATA_MODE === "mock";
const planLabels = {
  none: "Belum ada rencana", ...developmentStatuses, stale: "Perlu ditinjau", unknown: "Progres belum tersedia",
};
type PlanStatus = keyof typeof planLabels;
const planTones: Partial<Record<PlanStatus, Tone>> = {
  validated: "ok", review: "warn", stale: "warn", returned: "crit",
};

function PlanDetails({ draft }: { draft: DevelopmentDraft }) {
  const fields = [
    ["Aktivitas", draft.action], ["PIC pelaksana", draft.lead],
    ["Dukungan", draft.support], ["Kriteria keberhasilan", draft.evidence],
  ].filter(([, value]) => value);
  if (!fields.length) return null;
  return <details className={styles.disclosure}>
    <summary>Detail rencana</summary>
    <dl className={styles.planFields}>{fields.map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </details>;
}

export default function HrDevelopmentPage() {
  const params = useSearchParams();
  const { members, divisions: savedDivisions, tasks, competencies, hrFollowUps, hrOnboarding, hrDevelopment = emptyDevelopmentCycles,
    today, now, dispatch, loading, error } = useDemo();
  const drafts = hrFollowUps?.development ?? emptyFollowUps.development;
  const rawMonth = params.get("month") ?? "";
  const month = validCalendarMonth(rawMonth) ? rawMonth : today.slice(0, 7);
  const records = developmentRecords(drafts, month);
  const selectedGoal = params.get("goal");
  const selectedTarget = params.get("target");
  const view = params.get("view") === "individual" ? "individual" : "division";
  const selectedDivision = params.get("division");
  const selectedMember = params.get("member");
  const query = params.get("q") ?? "";
  const term = query.trim().toLowerCase();
  const divisions = [...new Set([...(savedDivisions ?? []), ...members.flatMap(member => member.division?.trim() || [])])].sort();
  const eligible = members.filter(member => member.employmentType !== "freelancer");
  const skillName = (id: string) => competencies.find(skill => skill.id === id)?.name ?? "Kompetensi belum tersedia";
  const getHref = (values: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    next.set("month", month);
    for (const [key, value] of Object.entries(values)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    return "/hr/pengembangan?" + next.toString();
  };
  const memberHref = (id: string, division?: string, goal?: string) => getHref({
    month: goal && !records.some(row => row.key === goal) ? recordIdentity(goal)?.start ?? month : month,
    fromMonth: division ? params.get("fromMonth") ?? month : null,
    view: "individual", member: id, goal: goal ?? null, fromDivision: division ?? null,
  });
  const divisionHref = (division: string, target?: string) => getHref({ view: "division", division, target: target ?? null, month: params.get("fromMonth") ?? month, member: null, fromMonth: null, fromDivision: null });
  const division = divisions.find(name => name === selectedDivision);
  const member = eligible.find(item => item.id === selectedMember);
  const targetsOf = (name: string) => records.filter(row => row.scope === "division" && row.owner === JSON.stringify(name));
  const goalsOf = (id: string) => records.filter(row => row.scope === "individual" && row.owner === id);
  function divisionReport(name: string, selection?: string | null) {
    const targets = targetsOf(name);
    const key = (targets.find(row => row.key === selection) ?? targets[0])?.key ?? developmentKey("division", JSON.stringify(name), month);
    const draft = drafts[key];
    const cycle = hrDevelopment.targets[key];
    const people = members.filter(item => item.division?.trim() === name);
    const coverage = draft && cycle && cycleMatches(cycle, draft)
      ? developmentCoverage(people, month, cycle, hrDevelopment, drafts) : undefined;
    return { key, draft, cycle, people, coverage };
  }
  const selected = division ? divisionReport(division, selectedTarget) : undefined;
  const divisionKey = selected?.key ?? "";
  const divisionDraft = selected?.draft;
  const cycle = selected?.cycle;
  const coverage = selected?.coverage;
  const linkedGoals = Object.entries(hrDevelopment.plans).flatMap(([key, progress]) => {
    const identity = recordIdentity(key);
    if (!identity || identity.start > month || !drafts[key] || progress.target?.key !== divisionKey) return [];
    const row = { ...identity, key, draft: drafts[key] };
    const item = eligible.find(person => person.id === row.owner);
    const target = hrDevelopment.plans[row.key]?.target;
    return item && row.scope === "individual" && target?.key === divisionKey ? [{ item, row }] : [];
  });
  const goals = member ? goalsOf(member.id) : [];
  const memberKey = member ? (goals.find(row => row.key === selectedGoal) ?? goals[0])?.key
    ?? developmentKey("individual", member.id, month) : "";
  const memberDraft = drafts[memberKey];
  const progress = hrDevelopment.plans[memberKey];
  const relation = member ? developmentRelation(member, month, progress, hrDevelopment, drafts) : "independent";
  const memberDivision = member?.division?.trim();
  const ownTargets = member && memberDivision && memberDraft?.kind !== "career" ?
    targetsOf(memberDivision).filter(row => targetBelongsToMember(member, row.key, row.draft, month)) : [];
  const ownTargetKey = (ownTargets.find(row => row.key === selectedTarget) ??
    ownTargets.find(row => row.key === progress?.target?.key) ?? ownTargets[0])?.key ?? "";
  const ownTarget = drafts[ownTargetKey];
  const fromDivision = params.get("fromDivision");

  function editor(scope: "division" | "individual", owner?: string, editKey?: string, label?: string) {
    const forDivision = scope === "division";
    const owners = forDivision ? divisions.map(name => ({ id: name, name })) : eligible;
    if (!editable || !owners.length) return null;
    const existing = editKey ? drafts[editKey] : undefined;
    const linkedTarget = editKey ? hrDevelopment.plans[editKey]?.target?.key : undefined;
    const targets = (id: string) => targetsOf(eligible.find(person => person.id === id)?.division?.trim() ?? "")
      .filter(row => row.draft.published !== false)
      .map(({ key, draft }) => ({ key, label: draft.goal || skillName(draft.competencyId), competencyId: draft.competencyId, level: draft.level }));
    return <DevelopmentFollowUp key={JSON.stringify([scope, owner, editKey, label, month])}
      draft={existing} competencies={competencies} label={label}
      triggerClassName={`${styles.actionTile} ${existing ? styles.editAction : styles.createAction}`} people={forDivision ? selected?.people ?? [] : undefined}
      month={month} startMonth={editKey ? recordIdentity(editKey)?.start : month} owner={owner} owners={owners} demo targets={forDivision ? undefined : targets}
      divisionSize={forDivision ? id => divisionEmployees(members.filter(item => item.division?.trim() === id)).length : undefined}
      memberFor={forDivision ? undefined : id => eligible.find(item => item.id === id)}
      targetKey={linkedTarget} canSubmit={forDivision ? !existing || existing.published === false :
        !existing || developmentStatus(hrDevelopment.plans[editKey!]) === "draft"}
      autoOpen={!!editKey && params.get("edit") === "1"} onClose={() => { if (params.get("edit")) updateQuery({ edit: "" }); }}
      preview={(id, plan, targetKey) => {
        const name = forDivision ? id : eligible.find(item => item.id === id)?.division?.trim();
        if (!name || (!forDivision && !targetKey)) return;
        const report = divisionReport(name, forDivision ? editKey : targetKey);
        const targetDraft = forDivision ? plan : drafts[targetKey];
        if (!targetDraft?.competencyId) return;
        const sameCycle = (!forDivision || !!existing) && report.cycle && cycleMatches(report.cycle, targetDraft);
        const existingCoverage = sameCycle ? report.coverage : undefined;
        const baseline = sameCycle && report.cycle ? report.cycle.baseline : divisionBaseline(targetDraft, report.people);
        const actual = existingCoverage?.total ?? baseline.length;
        let projected = existingCoverage?.projected ?? actual;
        if (!forDivision) {
          const person = eligible.find(item => item.id === id);
          const inBaseline = baseline.includes(id);
          const alreadyLinked = person && Object.entries(hrDevelopment.plans).some(([key, state]) =>
            recordIdentity(key)?.owner === id && state.target?.key === targetKey &&
            developmentRelation(person, month, state, hrDevelopment, drafts) === "linked");
          if (!inBaseline && !alreadyLinked) projected++;
        }
        return { actual, baseline: baseline.length, contributions: existingCoverage?.contributions ?? 0, projected, target: targetDraft.target };
      }}
      save={(draft, selection) => {
        const id = selection.owner;
        const current = forDivision ? targetsOf(id) : goalsOf(id);
        const start = forDivision ? month : current.find(row => row.key === memberKey)?.start ?? current[0]?.start ?? month;
        const ownerKey = forDivision ? JSON.stringify(id) : id;
        const primary = developmentKey(scope, ownerKey, start);
        const key = editKey ?? (drafts[primary] ? JSON.stringify([scope, ownerKey, start, crypto.randomUUID()]) : primary);
        dispatch({ type: "saveDevelopmentGoal", key, draft, targetKey: selection.targetKey || undefined,
          submit: selection.submit, month, cycleId: crypto.randomUUID(), at: now });
        updateQuery(forDivision ? { division: id, target: key, edit: "" } : { member: id, goal: key, edit: "" }, !editKey);
      }} />;
  }

  function decisions(key: string) {
    const history = hrDevelopment.decisions?.[key];
    if (!history?.length) return null;
    return <details className={styles.disclosure}><summary>Keputusan HR · {history.length}</summary>
      <ol className={styles.list}>{history.map((event, i) => <li key={i}>
        <strong>{date(event.at)} · {event.submitted ? (division && view === "division" ? "Target diterbitkan" : "Sasaran diajukan") : "Disimpan"}</strong>
        <span>{event.draft.goal} · {approaches[event.draft.approach as Approach] ?? "Pendekatan mandiri"}</span>
        <span>{event.draft.action}</span>{event.draft.support && <span>Dukungan · {event.draft.support}</span>}
        <span>Bukti · {event.draft.evidence || "Belum diisi"} · Tinjauan {date(event.draft.reviewDate)}</span>
      </li>)}</ol></details>;
  }

  const rawStatus = params.get("status");
  const selectedStatus = rawStatus && Object.hasOwn(planLabels, rawStatus) ? rawStatus as PlanStatus : undefined;
  const matching = eligible.filter(item => (!selectedDivision || item.division?.trim() === selectedDivision)
    && [item.name, item.role, item.team, item.division].some(value => value?.toLowerCase().includes(term))).map(item => {
    const statuses = goalsOf(item.id).map(({ key }): PlanStatus => {
      const plan = hrDevelopment.plans[key];
      if (!editable && !plan) return "unknown";
      if (developmentRelation(item, month, plan, hrDevelopment, drafts) === "stale") return "stale";
      return developmentStatus(plan);
    });
    const priority: PlanStatus[] = ["stale", "review", "returned", "agreement", "manager", "active", "draft", "unknown", "validated"];
    const status = priority.find(value => statuses.includes(value)) ?? "none";
    return { item, status };
  });
  const filtered = selectedStatus ? matching.filter(row => row.status === selectedStatus) : matching;

  return <div className="page-enter">
    <PageHeading title="Pengembangan" subtitle="Hubungkan rencana individu dengan kebutuhan kompetensi divisi."
      actions={<MonthPicker label="Bulan pengembangan" value={month} onChange={next => updateQuery({ month: next }, true)} />} />
    {error && <p role="alert" className="decision-banner warn">{error}</p>}
    {loading && !members.length ? <p className="card" role="status">Memuat rencana pengembangan…</p> : !editable && !hrFollowUps?.development ? (
      <p className="card" role="status">Data rencana pengembangan belum tersedia dari ruang kerja.</p>
    ) : <>
      <div className={styles.planningBar}>
        <nav className="toggle" aria-label="Tampilan pengembangan">
          <Link className={`toggle-item ${view === "division" ? "selected" : ""}`} aria-current={view === "division" ? "page" : undefined}
            href={getHref({ view: "division", division: null, member: null, fromDivision: null })}>Divisi</Link>
          <Link className={`toggle-item ${view === "individual" ? "selected" : ""}`} aria-current={view === "individual" ? "page" : undefined}
            href={getHref({ view: "individual", division: null, member: null, fromDivision: null })}>Individu</Link>
        </nav>
        <div className={styles.actionGrid} role="group" aria-label="Aksi perencanaan">
          {editable ? <>
            {view === "division" ? <>
              {divisionDraft && editor("division", division, undefined, "Tambah target divisi")}
              {editor("division", division, division ? divisionKey : undefined)}
              {division && <Link className={`button ${styles.actionTile} ${styles.contextAction}`} href={getHref({ view: "individual", division, fromDivision: division, member: null, q: null, status: null })}>Pilih anggota divisi</Link>}
            </> : <>
              {memberDraft && editor("individual", member?.id, undefined, "Tambah sasaran individu")}
              {editor("individual", member?.id, member ? memberKey : undefined)}
            </>}
            {view === "individual" && <MemberOnboarding triggerClassName={`${styles.actionTile} ${styles.onboardingAction}`} members={eligible} defaultMember={member?.id} plans={hrOnboarding}
              onSave={(memberId, plan) => dispatch({ type: "saveHrOnboarding", memberId, plan })} />}
          </> : view === "division" && division ?
            <Link className={`button ${styles.actionTile} ${styles.contextAction}`} href={"/hr/riwayat?" + new URLSearchParams({ month, group: "division", groupKey: JSON.stringify(division), section: "plan" })}>Buka rencana divisi</Link> :
            view === "individual" && member &&
            <Link className={`button ${styles.actionTile} ${styles.contextAction}`} href={"/hr/riwayat?" + new URLSearchParams({ month, member: member.id })}>Buka rencana individu</Link>}
        </div>
      </div>
      {view === "division" && (division ? <>
        <Link className="back-link spaced" href={getHref({ division: null })}>Kembali ke daftar divisi</Link>
        {targetsOf(division).length > 1 && <nav className={styles.actions} aria-label="Target divisi">
          {targetsOf(division).map(row => <Link className="button secondary" aria-current={row.key === divisionKey ? "page" : undefined}
            href={divisionHref(division, row.key)} key={row.key}>{row.draft.goal || skillName(row.draft.competencyId)}</Link>)}
        </nav>}
        <section className="card spaced">
          <SectionTitle title={division} subtitle={monthName(month)} />
          {divisionDraft ? <>
            <div className={styles.summaryTiles}>
              <div><Target size={18} aria-hidden="true" /><span>Kompetensi</span>
                <strong>{skillName(divisionDraft.competencyId)}</strong><Badge>{LEVEL_LABEL[divisionDraft.level]}</Badge></div>
              <div><Users size={18} aria-hidden="true" /><span>Target</span>
                <strong>{divisionDraft.target} anggota</strong>{divisionDraft.published === false && <Badge>Draf</Badge>}</div>
              {divisionDraft.reviewDate && <div><CalendarDays size={18} aria-hidden="true" /><span>Tinjauan</span>
                <strong>{date(divisionDraft.reviewDate)}</strong></div>}
            </div>
            {divisionDraft.goal && <p className="spaced">{divisionDraft.goal}</p>}
            <div className={styles.coveragePanel}>
              <CoverageBar target={divisionDraft.target} coverage={coverage} />
              {coverage && <p className="small muted">Jika semua sasaran tertaut tervalidasi · {coverage.projected} dari {divisionDraft.target} anggota</p>}
            </div>
            <PlanDetails draft={divisionDraft} />
            {!!coverage?.contributions && <details className={styles.disclosure}>
              <summary>Kontribusi tervalidasi · {coverage.contributions}</summary>
              <ul className={styles.list}>{eligible.filter(item => coverage.contributorIds.includes(item.id)).map(item =>
                <li key={item.id}><Link className="text-link" href={memberHref(item.id, division, linkedGoals.find(({ row }) => row.owner === item.id && hrDevelopment.plans[row.key]?.target?.cycleId === cycle?.id && developmentStatus(hrDevelopment.plans[row.key]) === "validated")?.row.key) + "#progres-pengembangan"}>{item.name} · Lihat bukti</Link></li>
              )}</ul>
            </details>}
            {decisions(divisionKey)}
            {cycle && !coverage && <p role="status" className="spaced">Kompetensi atau level target berubah. Tinjau dan tautkan ulang rencana terkait.</p>}
          </> : <p>{selected && !divisionEmployees(selected.people).length ?
            "Tambahkan karyawan di Tim & divisi sebelum membuat target." : "Divisi ini belum memiliki target untuk periode terpilih."}</p>}
        </section>
        <section className="card spaced">
          <SectionTitle title="Rencana individu terkait" />
          {linkedGoals.length ? <ul className={styles.list}>{linkedGoals.map(({ item, row }) => {
            const key = row.key;
            const itemProgress = hrDevelopment.plans[key];
            const state = developmentRelation(item, month, itemProgress, hrDevelopment, drafts) === "stale"
              ? "stale" : developmentStatus(itemProgress);
            return <li key={key}><Link href={memberHref(item.id, division, key)} className="text-link">{item.name} · {row.draft.goal}</Link>
              <Badge tone={planTones[state]}>{planLabels[state]}</Badge></li>;
          })}</ul> : <p className="muted">Belum ada rencana tertaut.</p>}
        </section>
      </> : <section className="card spaced">
        <SectionTitle title="Target divisi" />
        {selectedDivision && <p role="status">Divisi tersebut sudah tidak tersedia. Pilih divisi dari daftar.</p>}
        {divisions.length ? <div className={styles.cards}>{divisions.map(name => {
          const { draft, coverage } = divisionReport(name);
          return <Link key={name} className={styles.divisionCard} data-empty={!draft} href={editable && !draft ? getHref({ view: "division", division: name, target: null, edit: "1" }) : divisionHref(name)}>
            <span className={styles.cardTitle}><span className={styles.divisionIcon}><Building2 size={18} aria-hidden="true" /></span><strong>{name}</strong><ArrowUpRight size={16} aria-hidden="true" /></span>
            {draft ? <>
              <span className={styles.tags}><Badge>{skillName(draft.competencyId)}</Badge><Badge>{LEVEL_LABEL[draft.level]}</Badge>{draft.published === false && <Badge>Draf</Badge>}</span>
              <CoverageBar target={draft.target} coverage={coverage} compact />
            </> : <><span>Belum ada target</span><span className="text-link">{editable ? "Tetapkan target" : "Lihat divisi"}</span></>}
          </Link>;
        })}</div> : <EmptyState icon={Building2} title="Belum ada divisi" text="Tambahkan divisi dan anggota untuk membuat target." />}
      </section>)}
      {view === "individual" && (member ? <>
        <Link className="back-link spaced" href={fromDivision ? divisionHref(fromDivision, progress?.target?.key ?? selectedTarget ?? undefined) : getHref({ member: null })}>
          {fromDivision ? "Kembali ke target divisi" : "Kembali ke daftar individu"}
        </Link>
        {goals.length > 1 && <nav aria-label="Sasaran individu" className={styles.actions}>
          {goals.map(row => <Link key={row.key} className="button secondary" aria-current={row.key === memberKey ? "page" : undefined}
            href={memberHref(member.id, fromDivision ?? undefined, row.key)}>{row.draft.goal}</Link>)}
        </nav>}
        <section className="card spaced">
          <SectionTitle title={member.name} subtitle={`${memberDivision || "Divisi belum diisi"} · ${monthName(month)}`} />
          {memberDraft && <>
            {memberDraft.kind && <Badge>{memberDraft.kind === "career" ? "Karier" : "Kompetensi kerja"}</Badge>}
            <p><strong>{memberDraft.goal}</strong></p>
            <PlanDetails draft={memberDraft} />
            {relation === "independent" && memberDraft.kind === "competency" &&
              <p>{skillName(memberDraft.competencyId)} · Sasaran {LEVEL_LABEL[memberDraft.level]}</p>}
            {memberDraft.reviewDate && <p>Tinjauan {date(memberDraft.reviewDate)}</p>}</>}
          <p className="spaced">{!memberDraft ? "Belum ada rencana" : !editable ? "Progres validasi belum tersedia" : relation === "stale" ? "Perlu ditinjau · target atau penempatan berubah" :
            relation === "linked" && memberDivision ? <Link className="text-link" href={divisionHref(memberDivision, progress?.target?.key)}>Lihat target {memberDivision}</Link> : "Rencana mandiri"}</p>
          {relation === "linked" && progress?.target && <p className="muted">{skillName(drafts[progress.target.key].competencyId)} · Minimum {LEVEL_LABEL[drafts[progress.target.key].level]}</p>}
          {decisions(memberKey)}
          {editable && memberDraft && <div className={styles.actions}>
            {ownTargets.length > 1 && <label className="field"><span>Target untuk sasaran ini</span>
              <select className="input" value={ownTargetKey} onChange={event => updateQuery({ target: event.target.value })}>
                {ownTargets.map(row => <option key={row.key} value={row.key}>{row.draft.goal || skillName(row.draft.competencyId)}</option>)}
              </select></label>}
            {memberDivision && ownTarget && (relation !== "linked" || progress?.target?.key !== ownTargetKey) && <button type="button" className="button secondary" onClick={() => dispatch({
              type: "linkHrDevelopment", memberId: member.id, month, goalKey: memberKey, targetKey: ownTargetKey, cycleId: crypto.randomUUID(), at: now,
            })}>{relation === "stale" ? "Tautkan ulang target divisi" : "Tautkan ke target divisi"}</button>}
            {progress?.target && <button type="button" className="button secondary" onClick={() => dispatch({
              type: "linkHrDevelopment", memberId: member.id, month, goalKey: memberKey, cycleId: "", at: now,
            })}>Jadikan rencana mandiri</button>}
          </div>}
        </section>
        {editable && memberDraft && <DevelopmentWorkflow key={memberKey + developmentStatus(progress)}
          progress={progress} ready={!!memberDraft.evidence.trim()} evidence={developmentEvidence(tasks, member.id)} stale={relation === "stale"} now={now}
          minimum={relation === "linked" && progress?.target ? drafts[progress.target.key].level :
            memberDraft.kind === "competency" ? memberDraft.level : undefined}
          allowObservation={memberDraft.kind === "career" && !progress?.target}
          apply={step => dispatch({ type: "advanceHrDevelopment", memberId: member.id, month, goalKey: memberKey, step })} />}
      </> : <section className="card spaced">
        <SectionTitle title="Rencana individu" />
        {selectedMember && <p role="status">Anggota tersebut sudah tidak tersedia untuk pengembangan.</p>}
        <div className="toolbar">
          <label className="search-field"><Icon icon={Search} size={16} /><span className="sr-only">Cari anggota</span>
            <input value={query} onChange={event => updateQuery({ q: event.target.value })} placeholder="Cari nama, jabatan, tim, atau divisi" />
          </label>
          <Choice label="Divisi" choices={{ "": "Semua divisi", ...Object.fromEntries(divisions.map(name => [name, name])) }}
            value={selectedDivision ?? ""} onChange={division => updateQuery({ division, fromDivision: "" })} />
          <Choice label="Status rencana" choices={{ "": "Semua status", ...planLabels }}
            value={selectedStatus ?? ""} onChange={status => updateQuery({ status })} />
          {(query || selectedDivision || selectedStatus) && <button type="button" className="text-link"
            onClick={() => updateQuery({ q: "", division: "", fromDivision: "", status: "" })}>Hapus filter</button>}
        </div>
        <p className="small muted" role="status">{filtered.length} anggota</p>
        {filtered.length ? <div className="table-scroll stack-table spaced">
          <table aria-label="Daftar rencana individu">
            <thead><tr><th scope="col">Anggota</th><th scope="col">Tim</th><th scope="col">Divisi</th><th scope="col">Status rencana</th><th scope="col">Aksi</th></tr></thead>
            <tbody>{filtered.map(({ item, status }) => <tr key={item.id}>
              <td><Person member={item} /></td>
              <td data-label="Tim">{item.team || "Belum diisi"}</td>
              <td data-label="Divisi">{item.division || "Belum diisi"}</td>
              <td data-label="Status rencana"><Badge tone={planTones[status]}>{planLabels[status]}</Badge></td>
              <td><Link className="button secondary" aria-label={`Lihat rencana ${item.name}`}
                href={memberHref(item.id, fromDivision ?? undefined)}>Lihat rencana</Link></td>
            </tr>)}</tbody>
          </table>
        </div> : <EmptyState icon={Users} title="Tidak ada anggota yang cocok" text="Ubah pencarian, divisi, atau status." />}
      </section>)}
    </>}
  </div>;
}
