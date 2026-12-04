"use client";

import { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { date } from "@/lib/format";
import { SectionTitle } from "@/components/app/parts";
import type { Competency, Level, Member, Task } from "@/lib/demo/types";
import { competencyCoverage, employmentKind, employmentLabels, type ContractDraft, type ContractProfile, type DevelopmentDraft } from "@/lib/hr/follow-up";
import { Choice } from "./filter-combobox";

const outcomes = { "": "Pilih tindak lanjut", renew: "Lanjutkan", discuss: "Perlu diskusi", end: "Tidak dilanjutkan" };
const levels = { "1": "Dasar", "2": "Mandiri", "3": "Mahir" };
const emptyDevelopment: DevelopmentDraft = { goal: "", evidence: "", action: "", reviewDate: "", competencyId: "", level: 2, target: 1 };

export function ContractFollowUp({ member, profile, draft, tasks, saveProfile, saveDraft, secondary = false }: {
  member: Member; secondary?: boolean; profile?: ContractProfile; draft?: ContractDraft; tasks: Task[];
  saveProfile: (profile: ContractProfile) => void | Promise<void>; saveDraft: (draft: ContractDraft) => void | Promise<void>;
}) {
  const [fixedTermEdit, setFixedTerm] = useState<boolean>();
  const [endDateEdit, setEndDate] = useState<string>();
  const [renewalEdit, setRenewal] = useState<ContractDraft>();
  const fixedTerm = fixedTermEdit ?? profile?.fixedTerm ?? false;
  const endDate = endDateEdit ?? profile?.endDate ?? "";
  const renewal = renewalEdit ?? draft ?? { outcome: "", reason: "", evidence: "" };
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const kind = employmentKind(member, profile);
  const evidenceOptions = Object.fromEntries(tasks.map(task => [task.id, task.title]));
  if (renewal.evidence && !evidenceOptions[renewal.evidence]) evidenceOptions[renewal.evidence] = "Bukti sebelumnya · " + renewal.evidence;

  const form = <>
    <SectionTitle title={secondary ? "Data kontrak" : "Tinjauan kontrak"} subtitle={employmentLabels[kind] + " · Akhir kontrak " + (profile?.endDate ? date(profile.endDate) : "belum diisi")} />
    <form className="hr-follow-up-form" onSubmit={async event => {
      event.preventDefault();
      if (busy) return;
      setBusy(true); setMessage("");
      try {
        await saveProfile({ fixedTerm, endDate: fixedTerm || kind === "freelancer" ? endDate : "" });
        setMessage("Data kontrak tersimpan.");
      } catch (err) {
        setMessage(err instanceof Error ? err.message : "Gagal menyimpan data kontrak.");
      } finally {
        setBusy(false);
      }
    }}>
      {kind !== "freelancer" && <Choice label="Status kontrak" choices={{ employee: "Karyawan tanpa penanda kontrak", contract: "Karyawan kontrak" }} value={fixedTerm ? "contract" : "employee"} onChange={value => setFixedTerm(value === "contract")} />}
      {(fixedTerm || kind === "freelancer") && <div className="field">
        <span className="field-label" id="contract-end-date">Tanggal akhir kontrak (opsional)</span>
        <DatePicker aria-describedby="contract-end-date" value={endDate} onChange={setEndDate} />
        {endDate && <button className="text-link" type="button" onClick={() => setEndDate("")}>Kosongkan tanggal akhir</button>}
      </div>}
      <button className="button secondary" type="submit" disabled={busy}>{busy ? "Menyimpan..." : "Simpan data kontrak"}</button>
    </form>
    {kind !== "employee" && <form className="hr-follow-up-form spaced" onSubmit={async event => {
      event.preventDefault();
      if (busy || !renewal.outcome || !renewal.reason.trim()) return;
      setBusy(true); setMessage("");
      try {
        await saveDraft({ ...renewal, reason: renewal.reason.trim() });
        setMessage("Draf tinjauan kontrak tersimpan.");
      } catch (err) {
        setMessage(err instanceof Error ? err.message : "Gagal menyimpan draf kontrak.");
      } finally {
        setBusy(false);
      }
    }}>
      <Choice label="Rencana keputusan" choices={outcomes} value={renewal.outcome} onChange={outcome => setRenewal({ ...renewal, outcome })} />
      <Choice label="Tugas pendukung" choices={{ "": tasks.length ? "Pilih bukti (opsional)" : "Belum ada tugas untuk bulan ini", ...evidenceOptions }} value={renewal.evidence} onChange={evidence => setRenewal({ ...renewal, evidence })} />
      <label className="field"><span className="field-label">Alasan</span><textarea rows={3} required value={renewal.reason} onChange={event => setRenewal({ ...renewal, reason: event.target.value })} /></label>
      <button className="button primary" type="submit" disabled={busy || !renewal.outcome || !renewal.reason.trim()}>{busy ? "Menyimpan..." : "Simpan draf kontrak"}</button>
    </form>}
    {message && <p className="spaced" role="status">{message}</p>}
  </>;
  return secondary
    ? <details className="card spaced"><summary>Pengaturan kontrak</summary><div className="spaced">{form}</div></details>
    : <section className="card spaced">{form}</section>;
}

export function DevelopmentFollowUp({ draft, save, competencies, people, demo = false, showProfileCoverage = true }: {
  draft?: DevelopmentDraft; save: (draft: DevelopmentDraft) => void | Promise<void>; competencies: Competency[]; people?: Member[]; demo?: boolean; showProfileCoverage?: boolean;
}) {
  const [planEdit, setPlan] = useState<DevelopmentDraft>();
  const plan = planEdit ?? draft ?? emptyDevelopment;
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const coverage = showProfileCoverage && people && plan.competencyId ? competencyCoverage(people, plan.competencyId, plan.level) : null;
  const skill = competencies.find(item => item.id === plan.competencyId);
  const validTarget = !people || (Number.isInteger(plan.target) && plan.target > 0);
  const valid = validTarget && Boolean((people ? plan.competencyId : plan.goal.trim()) && plan.action.trim() && plan.reviewDate);

  function change(patch: Partial<DevelopmentDraft>) {
    setPlan({ ...plan, ...patch });
    setSaved("");
  }

  return <section className="card spaced" id="rencana-pengembangan">
    <SectionTitle title="Rencana pengembangan" subtitle={people ? "Tetapkan cakupan kompetensi yang dibutuhkan kelompok." : "Catat sasaran, bukti kerja, dan aksi yang disepakati."} />
    {demo && <p className="small muted">Draf disimpan di sesi tab ini.</p>}
    {coverage !== null && <p className="hr-score-card" aria-live="polite">
      <strong>{skill?.name ?? "Kompetensi terpilih"} · {levels[String(plan.level) as keyof typeof levels]}</strong><br />
      {coverage} dari {people?.length} anggota mencapai level ini.
      {validTarget && (coverage >= plan.target
        ? ` Target ${plan.target} anggota tercapai.`
        : ` Target ${plan.target} anggota, perlu ${plan.target - coverage} lagi.`)}
    </p>}
    <form className="hr-follow-up-form" onSubmit={async event => {
      event.preventDefault();
      if (busy || !valid) return;
      setBusy(true); setSaved("");
      try {
        await save({ ...plan, goal: plan.goal.trim(), evidence: plan.evidence.trim(), action: plan.action.trim() });
        setSaved("Draf pengembangan tersimpan.");
      } catch (err) {
        setSaved(err instanceof Error ? err.message : "Gagal menyimpan draf pengembangan.");
      } finally {
        setBusy(false);
      }
    }}>
      {people ? <>
        <Choice label="Kompetensi prioritas" choices={{ "": "Pilih kompetensi", ...Object.fromEntries(competencies.map(skill => [skill.id, skill.name])) }} value={plan.competencyId} onChange={competencyId => change({ competencyId })} />
        <Choice label="Level minimum" choices={levels} value={String(plan.level)} onChange={level => change({ level: Number(level) as Level })} />
        <label className="field"><span className="field-label">Target jumlah anggota</span><input className="input" type="number" min={1} step={1} required value={plan.target || ""} onChange={event => change({ target: Number(event.target.value) })} /></label>
      </> : <>
        <label className="field"><span className="field-label">Kompetensi atau sasaran</span><input className="input" value={plan.goal} required onChange={event => change({ goal: event.target.value })} /></label>
        <label className="field"><span className="field-label">Bukti pendukung</span><textarea rows={2} value={plan.evidence} onChange={event => change({ evidence: event.target.value })} /></label>
      </>}
      <label className="field"><span className="field-label">Aksi yang disepakati</span><textarea rows={3} value={plan.action} required onChange={event => change({ action: event.target.value })} /></label>
      <div className="field">
        <span className="field-label" id="development-review-date">Tanggal tinjauan</span>
        <DatePicker aria-describedby="development-review-date" value={plan.reviewDate} onChange={reviewDate => change({ reviewDate })} />
      </div>
      <button className="button primary" type="submit" disabled={busy || !valid}>{busy ? "Menyimpan..." : "Simpan draf pengembangan"}</button>
      {saved && <p role="status">{saved}</p>}
    </form>
  </section>;
}
