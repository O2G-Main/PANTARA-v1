"use client";

import { useState } from "react";
import { Modal } from "@/components/ui";
import { DatePicker } from "@/components/ui/date-picker";
import { competencyCoverage, type DevelopmentDraft } from "@/lib/hr/follow-up";
import type { Competency, Level, Member } from "@/lib/demo/types";
import { Choice } from "./filter-combobox";
import styles from "./development-editor.module.css";

const levels = { "1": "Dasar", "2": "Mandiri", "3": "Mahir" };
const emptyDevelopment: DevelopmentDraft = { goal: "", evidence: "", action: "", reviewDate: "", competencyId: "", level: 2, target: 1 };

interface Props {
  draft?: DevelopmentDraft; save: (draft: DevelopmentDraft) => void | Promise<void>; competencies: Competency[]; people?: Member[]; demo?: boolean; showProfileCoverage?: boolean;
  label?: string;
}
export function DevelopmentFollowUp(props: Props) {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const title = props.label ?? (props.people
    ? props.draft ? "Edit target divisi" : "Tambah target divisi"
    : props.draft ? "Edit rencana individu" : "Tambah rencana individu");
  return <div className="spaced" id="rencana-pengembangan">
    <button className="button secondary" type="button" onClick={() => { setSaved(false); setOpen(true); }}>{title}</button>
    {saved && <p role="status">Rencana pengembangan tersimpan.</p>}
    {open && <DevelopmentDialog {...props} title={title} close={() => setOpen(false)} done={() => { setSaved(true); setOpen(false); }} />}
  </div>;
}

function DevelopmentDialog({ draft, save, competencies, people, demo, showProfileCoverage = true, title, close, done }: Props & {
  title: string; close: () => void; done: () => void;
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

  return <Modal title={title} className={styles.dialog} onClose={() => { if (!busy && (!planEdit || window.confirm("Buang perubahan yang belum disimpan?"))) close(); }}>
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
        done();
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
  </Modal>;
}
