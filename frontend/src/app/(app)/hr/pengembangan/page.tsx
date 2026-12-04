"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Building2, Users } from "lucide-react";
import { EmptyState, PageHeading, SectionTitle } from "@/components/app/parts";
import { MonthPicker } from "@/components/hr/month-picker";
import { DevelopmentWorkflow } from "@/components/hr/development-workflow";
import { DevelopmentFollowUp } from "@/components/hr/review-follow-up";
import { HrSectionNav } from "@/components/hr/section-nav";
import { DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import { date } from "@/lib/format";
import { LEVEL_LABEL } from "@/lib/engine/score";
import { developmentCoverage, developmentEvidence, developmentKey, developmentRelation, developmentStatus, developmentStatuses,
  cycleMatches, emptyDevelopmentCycles } from "@/lib/hr/development-cycle";
import { emptyFollowUps, groupIdentity, type DevelopmentDraft } from "@/lib/hr/follow-up";
import { monthName } from "@/lib/hr/overview";
import { updateQuery } from "@/lib/hr/query";
import { validCalendarMonth } from "@/lib/task-calendar";
import styles from "./development.module.css";

const editable = DATA_MODE === "mock";

export default function HrDevelopmentPage() {
  const params = useSearchParams();
  const { members, tasks, competencies, hrFollowUps = emptyFollowUps, hrDevelopment = emptyDevelopmentCycles,
    today, now, dispatch, loading, error } = useDemo();
  const drafts = hrFollowUps.development;
  const rawMonth = params.get("month") ?? "";
  const month = validCalendarMonth(rawMonth) ? rawMonth : today.slice(0, 7);
  const view = params.get("view") === "individual" ? "individual" : "division";
  const selectedDivision = params.get("division");
  const selectedMember = params.get("member");
  const query = params.get("q") ?? "";
  const term = query.trim().toLowerCase();
  const divisions = [...new Set(members.flatMap(member => member.division?.trim() || []))].sort();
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
  const memberHref = (id: string, division?: string) => getHref({
    view: "individual", member: id, fromDivision: division ?? null,
  });
  const divisionHref = (division: string) => getHref({ view: "division", division, member: null, fromDivision: null });
  const save = (key: string, draft: DevelopmentDraft) => dispatch({ type: "hrFollowUp", section: "development", key, draft });
  const division = divisions.find(name => name === selectedDivision);
  const member = eligible.find(item => item.id === selectedMember);
  const divisionKey = division ? developmentKey("division", JSON.stringify(division), month) : "";
  const divisionDraft = drafts[divisionKey];
  const cycle = hrDevelopment.targets[divisionKey];
  const people = members.filter(item => item.division?.trim() === division);
  const coverage = divisionDraft && cycle && cycleMatches(cycle, divisionDraft)
    ? developmentCoverage(people, month, cycle, hrDevelopment, drafts) : undefined;
  const linked = eligible.filter(item => hrDevelopment.plans[developmentKey("individual", item.id, month)]?.target?.key === divisionKey);
  const memberKey = member ? developmentKey("individual", member.id, month) : "";
  const memberDraft = drafts[memberKey];
  const progress = hrDevelopment.plans[memberKey];
  const relation = member ? developmentRelation(member, month, progress, hrDevelopment, drafts) : "independent";
  const memberDivision = member?.division?.trim();
  const ownTargetKey = member ? developmentKey("division", groupIdentity(member, "division").key, month) : "";
  const ownTarget = drafts[ownTargetKey];
  const fromDivision = params.get("fromDivision");

  return <div className="page-enter">
    <PageHeading title="Pengembangan" subtitle="Hubungkan rencana individu dengan kebutuhan kompetensi divisi."
      actions={<MonthPicker value={month} onChange={next => updateQuery({ month: next }, true)} />} />
    <HrSectionNav route="/hr/pengembangan" month={month} />
    {error && <p role="alert" className="decision-banner warn">{error}</p>}
    {loading && !members.length ? <p className="card" role="status">Memuat rencana pengembangan…</p> : <>
      <nav className="toggle" aria-label="Tampilan pengembangan">
        <Link className={`toggle-item ${view === "division" ? "selected" : ""}`} aria-current={view === "division" ? "page" : undefined}
          href={getHref({ view: "division", division: null, member: null, fromDivision: null })}>Divisi</Link>
        <Link className={`toggle-item ${view === "individual" ? "selected" : ""}`} aria-current={view === "individual" ? "page" : undefined}
          href={getHref({ view: "individual", division: null, member: null, fromDivision: null })}>Individu</Link>
      </nav>
      {view === "division" && (division ? <>
        <Link className="back-link spaced" href={getHref({ division: null })}>Kembali ke daftar divisi</Link>
        <section className="card spaced">
          <SectionTitle title={division} subtitle={monthName(month)} />
          {divisionDraft ? <>
            <p><strong>{skillName(divisionDraft.competencyId)}</strong> · Minimum {LEVEL_LABEL[divisionDraft.level]}</p>
            {divisionDraft.reviewDate && <p className="muted">Tinjauan {date(divisionDraft.reviewDate)}</p>}
            {coverage ? <div className={styles.metrics}>
              <p><strong>{coverage.baseline}</strong> Tercatat saat mulai</p>
              <p><strong>{coverage.contributions}</strong> Kontribusi tervalidasi</p>
              <p><strong>{coverage.total}/{divisionDraft.target}</strong> Cakupan target</p>
              <p><strong>{Math.max(0, divisionDraft.target - coverage.total)}</strong> Tambahan dibutuhkan</p>
            </div> : <p className="spaced muted">Target {divisionDraft.target} anggota. Cakupan awal dicatat saat rencana pertama ditautkan.</p>}
            {cycle && !coverage && <p role="status" className="spaced">Kompetensi atau level target berubah. Tinjau dan tautkan ulang rencana terkait.</p>}
          </> : <p>Divisi ini belum memiliki target untuk periode terpilih.</p>}
        </section>
        {coverage && <p className="small muted spaced">Cakupan awal berasal dari profil saat target pertama ditautkan. Kontribusi baru berasal dari validasi simulasi.</p>}
        <section className="card spaced">
          <SectionTitle title="Rencana individu terkait" />
          {linked.length ? <ul className={styles.list}>{linked.map(item => {
            const key = developmentKey("individual", item.id, month);
            const itemProgress = hrDevelopment.plans[key];
            return <li key={item.id}><Link href={memberHref(item.id, division)} className="text-link">{item.name}</Link>
              <span>{developmentRelation(item, month, itemProgress, hrDevelopment, drafts) === "stale"
                ? "Perlu ditinjau" : developmentStatuses[developmentStatus(itemProgress)]}</span></li>;
          })}</ul> : <p className="muted">Belum ada rencana tertaut.</p>}
          <Link className="button secondary spaced" href={getHref({ view: "individual", division, fromDivision: division, member: null, q: null })}>Pilih anggota divisi</Link>
        </section>
        {editable ? <DevelopmentFollowUp key={divisionKey} draft={divisionDraft} people={people} competencies={competencies}
          save={draft => save(divisionKey, draft)} demo showProfileCoverage={!cycle} /> :
          <Link className="button secondary spaced" href={"/hr/riwayat?" + new URLSearchParams({ month, group: "division", groupKey: JSON.stringify(division), section: "plan" })}>Buka rencana divisi</Link>}
      </> : <section className="card spaced">
        <SectionTitle title="Target divisi" />
        {selectedDivision && <p role="status">Divisi tersebut sudah tidak tersedia. Pilih divisi dari daftar.</p>}
        {divisions.length ? <ul className={styles.list}>{divisions.map(name => {
          const draft = drafts[developmentKey("division", JSON.stringify(name), month)];
          return <li key={name}><Link className="text-link" href={divisionHref(name)}>{name}</Link>
            <span>{draft ? skillName(draft.competencyId) + " · Target " + draft.target + " anggota" : "Belum ada target"}</span></li>;
        })}</ul> : <EmptyState icon={Building2} title="Belum ada divisi" text="Tambahkan divisi dan anggota untuk membuat target." />}
      </section>)}
      {view === "individual" && (member ? <>
        <Link className="back-link spaced" href={fromDivision ? divisionHref(fromDivision) : getHref({ member: null })}>
          {fromDivision ? "Kembali ke target divisi" : "Kembali ke daftar individu"}
        </Link>
        <section className="card spaced">
          <SectionTitle title={member.name} subtitle={`${memberDivision || "Divisi belum diisi"} · ${monthName(month)}`} />
          {memberDraft && <><p><strong>{memberDraft.goal}</strong></p>
            <p className="muted">{memberDraft.action}</p>{memberDraft.reviewDate && <p>Tinjauan {date(memberDraft.reviewDate)}</p>}</>}
          <p className="spaced">{relation === "stale" ? "Perlu ditinjau · target atau penempatan berubah" :
            relation === "linked" && memberDivision ? <Link className="text-link" href={divisionHref(memberDivision)}>Lihat target {memberDivision}</Link> : "Rencana mandiri"}</p>
          {relation === "linked" && ownTarget && <p className="muted">{skillName(ownTarget.competencyId)} · Minimum {LEVEL_LABEL[ownTarget.level]}</p>}
          {editable && memberDraft && <div className={styles.actions}>
            {memberDivision && ownTarget && relation !== "linked" && <button type="button" className="button primary" onClick={() => dispatch({
              type: "linkHrDevelopment", memberId: member.id, month, targetKey: ownTargetKey, cycleId: crypto.randomUUID(), at: now,
            })}>{relation === "stale" ? "Tautkan ulang target divisi" : "Tautkan ke target divisi"}</button>}
            {progress?.target && <button type="button" className="button secondary" onClick={() => dispatch({
              type: "linkHrDevelopment", memberId: member.id, month, cycleId: "", at: now,
            })}>Jadikan rencana mandiri</button>}
          </div>}
        </section>
        {editable && memberDraft && <DevelopmentWorkflow key={memberKey + developmentStatus(progress)}
          progress={progress} evidence={developmentEvidence(tasks, member.id)} stale={relation === "stale"} now={now}
          minimum={relation === "linked" ? ownTarget?.level : undefined}
          apply={step => dispatch({ type: "advanceHrDevelopment", memberId: member.id, month, step })} />}
        {editable ? <DevelopmentFollowUp key={memberKey} draft={memberDraft} competencies={competencies} save={draft => save(memberKey, draft)} demo /> :
          <Link className="button secondary spaced" href={"/hr/riwayat?" + new URLSearchParams({ month, member: member.id })}>Buka rencana individu</Link>}
      </> : <section className="card spaced">
        <SectionTitle title="Rencana individu" />
        {selectedMember && <p role="status">Anggota tersebut sudah tidak tersedia untuk pengembangan.</p>}
        <div className={styles.filters}>
          <label className="field"><span className="field-label">Cari anggota</span>
            <input className="input" value={query} onChange={event => updateQuery({ q: event.target.value })} /></label>
          <label className="field"><span className="field-label">Divisi</span>
            <select className="input" value={selectedDivision ?? ""} onChange={event => updateQuery({ division: event.target.value, fromDivision: "" })}>
              <option value="">Semua divisi</option>{divisions.map(name => <option key={name}>{name}</option>)}
            </select></label>
        </div>
        {(() => {
          const filtered = eligible.filter(item => (!selectedDivision || item.division?.trim() === selectedDivision) && item.name.toLowerCase().includes(term));
          return filtered.length ? <ul className={styles.list}>{filtered.map(item => {
            const key = developmentKey("individual", item.id, month);
            const itemProgress = hrDevelopment.plans[key];
            return <li key={item.id}><Link className="text-link" href={memberHref(item.id, fromDivision ?? undefined)}>{item.name}</Link>
              <span>{developmentRelation(item, month, itemProgress, hrDevelopment, drafts) === "stale"
                ? "Perlu ditinjau" : drafts[key] ? developmentStatuses[developmentStatus(itemProgress)] : "Belum ada rencana"}</span></li>;
          })}</ul> : <EmptyState icon={Users} title="Tidak ada anggota yang cocok" text="Pilih divisi lain atau ubah pencarian." />;
        })()}
      </section>)}
    </>}
  </div>;
}
