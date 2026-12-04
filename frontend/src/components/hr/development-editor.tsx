"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronRight, Sparkles } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { Modal } from "@/components/ui";
import { date } from "@/lib/format";
import { competencyCoverage, type DevelopmentDraft } from "@/lib/hr/follow-up";
import { approaches, currentNeedReading, developmentOptions, readDevelopmentNeed, type Approach } from "@/lib/hr/development-assistant";
import type { Competency, Level, Member } from "@/lib/demo/types";
import styles from "./development-editor.module.css";

const levels = ["", "Dasar", "Mandiri", "Mahir"];
const emptyDevelopment: DevelopmentDraft = { goal: "", evidence: "", action: "", reviewDate: "", competencyId: "", level: 2, target: 1 };
const resources: Record<Approach, string> = { practice: "Kesempatan praktik", mentoring: "Pendamping", training: "Materi dan kesempatan praktik" };

interface EditorSelection { owner: string; targetKey: string; submit: boolean }
interface Preview { actual: number; projected: number; target: number }
interface Props {
  draft?: DevelopmentDraft;
  save: (draft: DevelopmentDraft, selection: EditorSelection) => void | Promise<void>;
  competencies: Competency[];
  people?: Member[];
  demo?: boolean;
  label?: string;
  triggerClassName?: string;
  month?: string;
  startMonth?: string;
  owners?: { id: string; name: string }[];
  owner?: string;
  targets?: (owner: string) => { key: string; label: string }[];
  targetKey?: string;
  preview?: (owner: string, plan: DevelopmentDraft, target: string) => Preview | undefined;
  autoOpen?: boolean;
  onClose?: () => void;
  canSubmit?: boolean;
}

export function DevelopmentFollowUp(props: Props) {
  const [open, setOpen] = useState(!!props.autoOpen);
  const [saved, setSaved] = useState(false);
  const title = props.label ?? (props.people
    ? props.draft ? "Edit target divisi" : "Tambah target divisi"
    : props.draft ? "Edit rencana individu" : "Tambah rencana individu");
  function close() { setOpen(false); props.onClose?.(); }
  return <div>
    <button className={`button ${props.triggerClassName ?? "secondary"}`} type="button" onClick={() => { setSaved(false); setOpen(true); }}>{title}</button>
    {saved && <p role="status">Rencana pengembangan tersimpan.</p>}
    {open && <DevelopmentDialog {...props} title={title} close={close} done={() => { setSaved(true); close(); }} />}
  </div>;
}

function DevelopmentDialog({ draft, save, competencies, people, demo, month, startMonth = month, owners, owner: initialOwner,
  targets, targetKey, preview, canSubmit, title, close, done }: Props & { title: string; close: () => void; done: () => void }) {
  const [owner, setOwner] = useState(initialOwner ?? "");
  const [target, setTarget] = useState(targetKey ?? "");
  const [plan, setPlan] = useState<DevelopmentDraft>(draft ?? emptyDevelopment);
  const [step, setStep] = useState(draft ? 3 : 1);
  const [assisted, setAssisted] = useState(false);
  const [available, setAvailable] = useState<Approach[]>([]);
  const [reading, setReading] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const version = useRef(0);
  useEffect(() => () => { version.current++; }, []);
  const formId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const division = !!people;
  const ownerName = owners?.find(item => item.id === owner)?.name;
  const options = developmentOptions(plan.goal.trim(), available);
  const choices = targets?.(owner) ?? [];
  const skillName = competencies.find(item => item.id === plan.competencyId)?.name;
  const validNeed = (!owners || !!owner) && (division ? !!skillName && Number.isInteger(plan.target) && plan.target > 0 : !!plan.goal.trim());
  const validAction = !!plan.action.trim() && !!plan.reviewDate && (!startMonth || plan.reviewDate.slice(0, 7) >= startMonth);
  const coverage = preview?.(owner, plan, target);
  const legacy = !demo;

  function change(patch: Partial<DevelopmentDraft>) {
    version.current++;
    setPlan(value => ({ ...value, ...patch })); setDirty(true); setError(""); setReading("");
  }
  function go(next: number) {
    version.current++; setStep(next); setError("");
    requestAnimationFrame(() => heading.current?.focus());
  }
  async function read() {
    const current = ++version.current;
    setAssisted(true); setReading("Membaca kebutuhan…");
    const result = await currentNeedReading(() => readDevelopmentNeed(plan.goal, competencies), () => current === version.current);
    if (!result || current !== version.current) return;
    const suggestedSkill = result.competencyId;
    if (suggestedSkill) {
      setPlan(value => ({ ...value, competencyId: suggestedSkill })); setDirty(true);
    }
    if (result.question) {
      setReading(result.question);
      return;
    }
    const ready = (!owners || !!owner) && (!division ||
      (!!(suggestedSkill || skillName) && Number.isInteger(plan.target) && plan.target > 0));
    if (ready) {
      setReading("");
      go(2);
    } else {
      setReading("Lengkapi anggota atau divisi dan kebutuhan yang masih kosong, lalu pilih Lanjut.");
    }
  }
  async function finish(submit: boolean) {
    if (busy) return;
    if (!validNeed) { go(1); setError("Lengkapi pemilik, sasaran, dan kompetensi target."); return; }
    if (!validAction) { setError("Isi aktivitas dan tanggal tinjauan dalam siklus."); return; }
    if (target && !choices.some(item => item.key === target)) { go(1); setError("Pilih target yang tersedia atau rencana mandiri."); return; }
    if (submit && !plan.evidence.trim()) { setError("Isi bukti keberhasilan sebelum mengajukan rencana."); return; }
    setBusy(true); setError("");
    try {
      const next = { ...plan, action: plan.action.trim(), goal: plan.goal.trim(), evidence: plan.evidence.trim() };
      if (division && demo) next.published = submit || (draft ? draft.published !== false : false);
      await save(next, { owner, targetKey: target, submit }); done();
    } catch (e) { setError(e instanceof Error ? e.message : "Rencana gagal disimpan. Coba lagi."); setBusy(false); }
  }
  const stepNames = ["Kebutuhan", "Pendekatan", "Tinjauan"];
  const closeSafely = () => { if (!busy) { if (dirty) setDiscard(true); else close(); } };
  return <Modal title={title} className={styles.dialog} onClose={closeSafely}
    footer={discard ? <div className={styles.buttons}><button type="button" className="button secondary" onClick={() => setDiscard(false)}>Lanjut mengisi</button>
      <button type="button" className="button danger" onClick={close}>Buang perubahan</button></div> :
      <div className={styles.buttons}>
        {step > 1 && <button type="button" className="button secondary" disabled={busy} onClick={() => go(step - 1)}>Kembali</button>}
        {step < 3 ? <button form={formId} className="button primary">Lanjut <ChevronRight size={16} /></button> : <>
          <button form={formId} className="button secondary" disabled={busy}>{draft ? "Simpan perubahan" : "Simpan draf"}</button>
          {canSubmit && <button type="button" className="button primary" disabled={busy} onClick={() => finish(true)}>
            {division ? "Terbitkan target" : "Ajukan untuk disepakati"}</button>}
        </>}
      </div>}>
    {discard ? <p role="alert">Buang perubahan yang belum disimpan?</p> :
      <form id={formId} className={styles.form} onSubmit={event => {
        event.preventDefault();
        if (step === 1 && !validNeed) { setError("Lengkapi kebutuhan dan pemilik rencana."); return; }
        if (step === 2 && !plan.action.trim()) { setError("Tentukan aktivitas untuk sasaran ini."); return; }
        if (step < 3) go(step + 1); else void finish(false);
      }}>
        <ol className={styles.steps}>{stepNames.map((name, i) => <li key={name} aria-current={step === i + 1 ? "step" : undefined}>
          <span>{step > i + 1 ? <Check size={12} /> : i + 1}</span>{name}</li>)}</ol>
        <h3 ref={heading} tabIndex={-1}>{["Tentukan kebutuhan", "Pilih pendekatan", "Tinjau rencana"][step - 1]}</h3>
        {(ownerName || month) && <p className="small muted">{[ownerName, month].filter(Boolean).join(" · ")}</p>}
        {step === 1 && <>
          {owners && !initialOwner && <label>{division ? "Divisi" : "Anggota"}<select aria-label={division ? "Divisi" : "Anggota"} required className="input" value={owner} onChange={event => {
            setOwner(event.target.value); setTarget(""); setDirty(true); version.current++; setReading("");
          }}><option value="">Pilih {division ? "divisi" : "anggota"}</option>{owners.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
          <label>Hasil kerja yang ingin dicapai<textarea rows={2} value={plan.goal} required={!division || !draft} onChange={event => change({ goal: event.target.value })} /></label>
          {demo && <div className={styles.buttons}><button type="button" className="button secondary" disabled={!plan.goal.trim()} onClick={read}>
            <Sparkles size={15} /> Sarankan pendekatan</button>
            <button type="button" className="text-link" onClick={() => { version.current++; setReading(""); setAssisted(false); }}>Isi sendiri</button></div>}
          {reading && <p role="status" className={styles.note}>{reading}</p>}
          {(division || demo) && <label>Kompetensi {division ? "prioritas" : "(opsional)"}<select className="input" required={division} value={plan.competencyId} onChange={event => change({ competencyId: event.target.value })}>
            <option value="">Pilih kompetensi</option>{competencies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
          {division && <div className={styles.pair}><label>Level minimum<select className="input" value={plan.level} onChange={e => change({ level: Number(e.target.value) as Level })}>
            {levels.slice(1).map((name, i) => <option key={name} value={i + 1}>{name}</option>)}</select></label>
            <label>Target anggota<input type="number" min={1} required className="input" value={plan.target || ""} onChange={e => change({ target: Number(e.target.value) })} /></label></div>}
          {targets && <label>Target divisi terkait<select className="input" value={target} onChange={e => { setTarget(e.target.value); setDirty(true); }}>
            <option value="">Rencana mandiri</option>{choices.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label>}
        </>}
        {step === 2 && <>
          {assisted && skillName && <p className={styles.note}>Kompetensi · {skillName}</p>}
          {demo && <><fieldset className={styles.resources}><legend>Dukungan yang tersedia</legend>{(Object.keys(resources) as Approach[]).map(key =>
            <label key={key}><input type="checkbox" checked={available.includes(key)} onChange={e => {
              if (!e.target.checked && plan.approach === key) change({ approach: undefined });
              setAssisted(true); setAvailable(e.target.checked ? [...available, key] : available.filter(value => value !== key));
            }} />{resources[key]}</label>)}</fieldset>
            {assisted && !options.length && <p className="small muted">Centang dukungan yang tersedia untuk menampilkan rekomendasi, atau tulis aktivitas sendiri.</p>}
            {assisted && <div className={styles.options}>{options.map(option => <button key={option.id} type="button" aria-pressed={plan.approach === option.id}
              onClick={() => change({ approach: option.id, action: option.action, evidence: option.evidence, support: option.support })}>
              <strong>{approaches[option.id]}</strong><span>{option.reason}</span><span>{option.action}</span><small>Dukungan · {option.support}</small><small>Bukti · {option.evidence}</small></button>)}</div>}</>}
          <label>Aktivitas praktik<textarea required rows={2} value={plan.action} onChange={e => change({ action: e.target.value })} /></label>
          {!legacy && <label>Dukungan yang disepakati<input className="input" value={plan.support ?? ""} onChange={e => change({ support: e.target.value })} /></label>}
          <label>Bukti keberhasilan<textarea rows={2} value={plan.evidence} onChange={e => change({ evidence: e.target.value })} /></label>
        </>}
        {step === 3 && <>
          <strong>{plan.goal || skillName}</strong>
          <label>Aktivitas praktik<textarea required rows={2} value={plan.action} onChange={e => change({ action: e.target.value })} /></label>
          {plan.support && <p>Dukungan · {plan.support}</p>}
          <label>Bukti keberhasilan<input className="input" value={plan.evidence} onChange={e => change({ evidence: e.target.value })} /></label>
          <div className="field"><span id={formId + "-date"}>Tanggal tinjauan</span>
            <DatePicker aria-labelledby={formId + "-date"} min={startMonth ? startMonth + "-01" : undefined} value={plan.reviewDate} onChange={reviewDate => change({ reviewDate })} /></div>
          {coverage ? <div className={styles.preview}><span>Saat ini<strong>{coverage.actual} / {coverage.target}</strong></span>
            <span>Jika sasaran tervalidasi<strong>{coverage.projected} / {coverage.target}</strong></span></div> :
            people && skillName && <p className={styles.note}>Profil yang memenuhi level · {competencyCoverage(people, plan.competencyId, plan.level)} orang</p>}
          {target && <p>Target terkait · {choices.find(item => item.key === target)?.label ?? "Target lama sudah tidak tersedia. Ubah kebutuhan untuk memilih kembali."}</p>}
          <button className="text-link" type="button" onClick={() => go(1)}>Ubah kebutuhan</button>
          {demo && <small className="muted">Demo · Tersimpan di sesi tab ini{plan.reviewDate && " · Tinjauan " + date(plan.reviewDate)}</small>}
        </>}
        {error && <p role="alert" className="decision-banner warn">{error}</p>}
      </form>}
  </Modal>;
}
