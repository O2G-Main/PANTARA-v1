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

export function ContractFollowUp({ member, profile, draft, tasks, saveProfile, saveDraft }: {
  member: Member; profile?: ContractProfile; draft?: ContractDraft; tasks: Task[];
  saveProfile: (profile: ContractProfile) => void; saveDraft: (draft: ContractDraft) => void;
}) {
  const [fixedTermEdit, setFixedTerm] = useState<boolean>();
  const [endDateEdit, setEndDate] = useState<string>();
  const [renewalEdit, setRenewal] = useState<ContractDraft>();
  const fixedTerm = fixedTermEdit ?? profile?.fixedTerm ?? false;
  const endDate = endDateEdit ?? profile?.endDate ?? "";
  const renewal = renewalEdit ?? draft ?? { outcome: "", reason: "", evidence: "" };
  const [message, setMessage] = useState("");
  const kind = employmentKind(member, profile);
  const evidenceOptions = Object.fromEntries(tasks.map(task => [task.id, task.title]));
  if (renewal.evidence && !evidenceOptions[renewal.evidence]) evidenceOptions[renewal.evidence] = "Bukti sebelumnya · " + renewal.evidence;

  return <section className="card spaced">
    <SectionTitle title="Tinjauan kontrak" subtitle={employmentLabels[kind] + " · Akhir kontrak " + (profile?.endDate ? date(profile.endDate) : "belum diisi")} />
    <form className="hr-follow-up-form" onSubmit={event => {
      event.preventDefault();
      saveProfile({ fixedTerm, endDate: fixedTerm || kind === "freelancer" ? endDate : "" });
      setMessage("Data kontrak tersimpan di sesi ini.");
    }}>
      {kind !== "freelancer" && <Choice label="Status kontrak" choices={{ employee: "Karyawan tanpa penanda kontrak", contract: "Karyawan kontrak" }} value={fixedTerm ? "contract" : "employee"} onChange={value => setFixedTerm(value === "contract")} />}
      {(fixedTerm || kind === "freelancer") && <div className="field">
        <span id="contract-end-date">Tanggal akhir kontrak (opsional)</span>
        <DatePicker aria-describedby="contract-end-date" value={endDate} onChange={setEndDate} />
        {endDate && <button className="text-link" type="button" onClick={() => setEndDate("")}>Kosongkan tanggal akhir</button>}
      </div>}
      <button className="button secondary" type="submit">Simpan data kontrak</button>
    </form>
    {kind !== "employee" && <form className="hr-follow-up-form spaced" onSubmit={event => {
      event.preventDefault();
      if (!renewal.outcome || !renewal.reason.trim()) return;
      saveDraft({ ...renewal, reason: renewal.reason.trim() });
      setMessage("Draf tinjauan kontrak tersimpan di sesi ini.");
    }}>
      <Choice label="Rencana keputusan" choices={outcomes} value={renewal.outcome} onChange={outcome => setRenewal({ ...renewal, outcome })} />
      <Choice label="Tugas pendukung" choices={{ "": tasks.length ? "Pilih bukti (opsional)" : "Belum ada tugas untuk bulan ini", ...evidenceOptions }} value={renewal.evidence} onChange={evidence => setRenewal({ ...renewal, evidence })} />
      <label className="field">Alasan<textarea rows={3} required value={renewal.reason} onChange={event => setRenewal({ ...renewal, reason: event.target.value })} /></label>
      <button className="button primary" type="submit" disabled={!renewal.outcome || !renewal.reason.trim()}>Simpan draf kontrak</button>
    </form>}
    {message && <p className="spaced" role="status">{message}</p>}
  </section>;
}

export function DevelopmentFollowUp({ draft, save, competencies, people }: {
  draft?: DevelopmentDraft; save: (draft: DevelopmentDraft) => void; competencies: Competency[]; people?: Member[];
}) {
  const [planEdit, setPlan] = useState<DevelopmentDraft>();
  const plan = planEdit ?? draft ?? emptyDevelopment;
  const [saved, setSaved] = useState(false);
  const coverage = people && plan.competencyId ? competencyCoverage(people, plan.competencyId, plan.level) : null;
  const validTarget = !people || (Number.isInteger(plan.target) && plan.target > 0);
  const valid = validTarget && Boolean((people ? plan.competencyId : plan.goal.trim()) && plan.action.trim() && plan.reviewDate);

  function change(patch: Partial<DevelopmentDraft>) {
    setPlan({ ...plan, ...patch });
    setSaved(false);
  }

  return <section className="card spaced">
    <SectionTitle title="Rencana pengembangan" subtitle={people ? "Tetapkan cakupan kompetensi yang dibutuhkan kelompok." : "Catat sasaran, bukti kerja, dan aksi yang disepakati."} />
    <form className="hr-follow-up-form" onSubmit={event => {
      event.preventDefault();
      if (!valid) return;
      save({ ...plan, goal: plan.goal.trim(), evidence: plan.evidence.trim(), action: plan.action.trim() });
      setSaved(true);
    }}>
      {people ? <>
        <Choice label="Kompetensi prioritas" choices={{ "": "Pilih kompetensi", ...Object.fromEntries(competencies.map(skill => [skill.id, skill.name])) }} value={plan.competencyId} onChange={competencyId => change({ competencyId })} />
        <Choice label="Level minimum" choices={levels} value={String(plan.level)} onChange={level => change({ level: Number(level) as Level })} />
        <label className="field"><span className="field-label">Target jumlah anggota</span><input className="input" type="number" min={1} step={1} required value={plan.target || ""} onChange={event => change({ target: Number(event.target.value) })} /></label>
        {coverage !== null && <p aria-live="polite">{coverage} dari {people.length} anggota tercatat mencapai level sasaran. {validTarget && ("Kekurangan terhadap target " + Math.max(0, plan.target - coverage) + " anggota.")}</p>}
      </> : <>
        <label className="field"><span className="field-label">Kompetensi atau sasaran</span><input className="input" value={plan.goal} required onChange={event => change({ goal: event.target.value })} /></label>
        <label className="field">Bukti pendukung<textarea rows={2} value={plan.evidence} onChange={event => change({ evidence: event.target.value })} /></label>
      </>}
      <label className="field">Aksi yang disepakati<textarea rows={3} value={plan.action} required onChange={event => change({ action: event.target.value })} /></label>
      <div className="field">
        <span id="development-review-date">Tanggal tinjauan</span>
        <DatePicker aria-describedby="development-review-date" value={plan.reviewDate} onChange={reviewDate => change({ reviewDate })} />
      </div>
      <button className="button primary" type="submit" disabled={!valid}>Simpan draf pengembangan</button>
      {saved && <p role="status">Draf pengembangan tersimpan di sesi ini.</p>}
    </form>
  </section>;
}
