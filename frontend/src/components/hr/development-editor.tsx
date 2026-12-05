"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BookOpen, Check, ChevronRight, ClipboardCheck, Sparkles, Users } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { Modal } from "@/components/ui";
import { date } from "@/lib/format";
import { validDevelopmentLevel } from "@/lib/hr/development-cycle";
import type { DevelopmentDraft } from "@/lib/hr/follow-up";
import { LEVEL_LABEL } from "@/lib/engine/score";
import { approaches, currentNeedReading, developmentOptions, readDevelopmentNeed, type Approach } from "@/lib/hr/development-assistant";
import type { Competency, Level, Member } from "@/lib/demo/types";
import styles from "./development-editor.module.css";

const levels = ["", "Dasar", "Mandiri", "Mahir"];
const emptyDevelopment: DevelopmentDraft = { goal: "", evidence: "", action: "", reviewDate: "", competencyId: "", level: 2, target: 1 };
const resources: Record<Approach, string> = { practice: "Kesempatan praktik", mentoring: "Pendamping", training: "Materi dan kesempatan praktik" };

const approachCards = {
  practice: { icon: ClipboardCheck, flow: "Coba → Bandingkan → Tinjau" },
  mentoring: { icon: Users, flow: "Amati → Coba → Bahas" },
  training: { icon: BookOpen, flow: "Pelajari → Terapkan → Tinjau" },
};

interface EditorSelection { owner: string; targetKey: string; submit: boolean }
interface Preview { actual: number; baseline: number; contributions: number; projected: number; target: number }
interface TargetChoice { key: string; label: string; competencyId: string; level: Level }
const sources = { verifikasi: "Terverifikasi", riwayat: "Dari riwayat", klaim: "Klaim" } as const;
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
  targets?: (owner: string) => TargetChoice[];
  divisionSize?: (owner: string) => number;
  memberFor?: (owner: string) => Member | undefined;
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
  targets, targetKey, divisionSize, memberFor, preview, canSubmit, title, close, done }: Props & { title: string; close: () => void; done: () => void }) {
  const [owner, setOwner] = useState(initialOwner ?? "");
  const [target, setTarget] = useState(targetKey ?? "");
  const [plan, setPlan] = useState<DevelopmentDraft>(() => draft ?? {
    ...emptyDevelopment,
    ...(divisionSize ? { divisionPopulation: "employees" } : memberFor ? { kind: "competency" } : {}),
  });
  const [step, setStep] = useState(draft ? 3 : 1);
  const [assisted, setAssisted] = useState(false);
  const [available, setAvailable] = useState<Approach[]>([]);
  const [chosen, setChosen] = useState<Approach>();
  const [fillMessage, setFillMessage] = useState("");
  const activityField = useRef<HTMLTextAreaElement>(null);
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
  const choices = targets?.(owner) ?? [];
  const linked = choices.find(item => item.key === target);
  const effective = linked ? { ...plan, competencyId: linked.competencyId, level: linked.level } : plan;
  const skillName = competencies.find(item => item.id === effective.competencyId)?.name;
  const options = developmentOptions(plan.goal.trim(), available, skillName);
  const suggestion = options.find(option => option.id === chosen);
  const size = divisionSize?.(owner);
  const legacy = !demo;
  const career = plan.kind === "career";
  const profileSkill = memberFor?.(owner)?.competencies.filter(skill => skill.id === effective.competencyId)
    .sort((a, b) => b.level - a.level || Number(b.source === "verifikasi") - Number(a.source === "verifikasi"))[0];

  function needError(candidate: DevelopmentDraft) {
    if (owners && !owner) return division ? "Pilih divisi." : "Pilih anggota.";
    if (target && !linked) return "Pilih target divisi yang masih tersedia atau pilih Rencana mandiri.";
    if (division && size === 0 && !draft) return "Tambahkan karyawan di Tim & divisi sebelum membuat target.";
    if (!candidate.goal.trim() && !(division && draft && !draft.goal)) {
      return division ? "Isi kebutuhan bisnis atau operasional divisi." : "Isi sasaran yang ingin dicapai.";
    }
    const competency = linked?.competencyId ?? candidate.competencyId;
    const level = linked?.level ?? candidate.level;
    if ((division || candidate.kind === "competency") &&
        (!competencies.some(skill => skill.id === competency) || !validDevelopmentLevel(level))) {
      return "Pilih kompetensi dan level sasaran.";
    }
    if (division && (!Number.isInteger(candidate.target) || candidate.target < 1 ||
        (size !== undefined && candidate.target > size && candidate.target !== draft?.target))) {
      return size === undefined ? "Isi jumlah sasaran dengan angka bulat minimal satu." :
        `Isi sasaran antara 1 dan ${size} karyawan.`;
    }
    return "";
  }
  const validAction = !!plan.action.trim() && !!plan.reviewDate && (!startMonth || plan.reviewDate.slice(0, 7) >= startMonth);
  const coverage = preview?.(owner, effective, target);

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
    if (career || linked) {
      const issue = needError(plan);
      if (issue) setReading(issue);
      else { setReading(""); go(2); }
      return;
    }
    const result = await currentNeedReading(() => readDevelopmentNeed(plan.goal, competencies, plan.competencyId), () => current === version.current);
    if (!result || current !== version.current) return;
    const suggestedSkill = skillName ? undefined : result.competencyId;
    if (suggestedSkill) {
      setPlan(value => ({ ...value, competencyId: suggestedSkill })); setDirty(true);
    }
    if (result.question) {
      setReading(result.question);
      return;
    }
    const issue = needError({ ...plan, competencyId: suggestedSkill ?? plan.competencyId });
    if (issue) setReading(issue);
    else { setReading(""); go(2); }
  }

  function fillDraft() {
    if (!suggestion) return;
    if (plan.action.trim() && plan.support?.trim() && plan.evidence.trim()) {
      setFillMessage("Semua kolom sudah terisi.");
      return;
    }
    change({
      approach: suggestion.id,
      action: plan.action.trim() ? plan.action : suggestion.action,
      support: plan.support?.trim() ? plan.support : suggestion.support,
      evidence: plan.evidence.trim() ? plan.evidence : suggestion.evidence,
    });
    setFillMessage("Saran ditambahkan ke kolom yang kosong.");
  }

  async function finish(submit: boolean) {
    if (busy) return;
    const issue = needError(plan);
    if (issue) { go(1); setError(issue); return; }
    if (!validAction) { setError("Isi aktivitas dan tanggal tinjauan dalam siklus."); return; }
    const requiresCriteria = submit || (division && plan.divisionPopulation === "employees" && draft?.published === true);
    if (requiresCriteria && !plan.evidence.trim()) { setError("Isi kriteria keberhasilan sebelum meneruskan rencana."); return; }
    setBusy(true); setError("");
    try {
      const next = { ...effective, action: plan.action.trim(), goal: plan.goal.trim(), evidence: plan.evidence.trim(),
        ...(plan.lead !== undefined ? { lead: plan.lead.trim() } : {}) };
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
        const issue = step === 1 ? needError(plan) : "";
        if (issue) { setError(issue); return; }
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
          {memberFor && <label>Jenis rencana<select className="input" value={plan.kind ?? ""} onChange={event => {
            const kind = event.target.value === "career" ? "career" : "competency";
            if (kind === "career") {
              setTarget("");
              change({ kind, competencyId: "", level: 2 });
            } else change({ kind });
          }}>
            {!draft?.kind && draft && <option value="" disabled>Rencana lama</option>}
            <option value="competency">Kompetensi kerja</option><option value="career">Karier</option>
          </select></label>}
          <label>{division && demo ? "Kebutuhan bisnis atau operasional" : career ? "Arah karier dan capaian yang ingin ditunjukkan" : "Hasil kerja yang ingin dicapai"}
            <textarea rows={2} value={plan.goal} required={!division || !draft} onChange={event => change({ goal: event.target.value })} /></label>
          {targets && !career && <label>Target divisi terkait<select className="input" value={target} onChange={event => {
            setTarget(event.target.value); setDirty(true); setReading(""); setError(""); version.current++;
          }}>
            <option value="">Rencana mandiri</option>
            {target && !linked && <option value={target} disabled>Target lama perlu ditinjau</option>}
            {choices.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select></label>}
          {linked && <p className={styles.note}>{skillName ?? "Kompetensi tidak tersedia"} · Minimum {LEVEL_LABEL[linked.level]} dari target divisi</p>}
          {!linked && !career && (division || demo) && <label>Kompetensi {division ? "prioritas" : plan.kind ? "sasaran" : "(opsional)"}
            <select className="input" value={plan.competencyId} onChange={event => change({ competencyId: event.target.value })}>
              <option value="">Pilih kompetensi</option>{competencies.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>}
          {!career && !division && skillName && owner && <p className="small muted">Level profil · {profileSkill ?
            `${LEVEL_LABEL[profileSkill.level]} · ${sources[profileSkill.source]}` : "Belum tercatat"}</p>}
          {((division || plan.kind === "competency") && !linked) && <div className={styles.pair}>
            <label>{division ? "Level minimum" : "Level sasaran"}<select className="input" value={plan.level} onChange={event => change({ level: Number(event.target.value) as Level })}>
              {levels.slice(1).map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
            </select></label>
            {division && <label>{demo ? "Jumlah karyawan sasaran" : "Target anggota"}
              <input type="number" min={1} className="input" value={plan.target || ""} onChange={event => change({ target: Number(event.target.value) })} />
            </label>}
          </div>}
          {division && owner && size !== undefined && (size > 0 ?
            <p className="small muted">{size} karyawan di divisi ini</p> :
            <p role="status">Divisi ini belum punya karyawan. Tambahkan karyawan di Tim & divisi.</p>)}
          {demo && <div className={styles.buttons}><button type="button" className="button secondary" disabled={!plan.goal.trim()} onClick={read}>
            <Sparkles size={15} /> Sarankan pendekatan</button>
            <button type="button" className="text-link" onClick={() => { version.current++; setReading(""); setAssisted(false); }}>Isi sendiri</button></div>}
          {reading && <p role="status" className={styles.note}>{reading}</p>}
        </>}
        {step === 2 && <>
          {assisted && skillName && <p className={styles.note}>Kompetensi · {skillName}</p>}
          {demo && <><fieldset className={styles.resources}><legend>Dukungan yang tersedia</legend>{(Object.keys(resources) as Approach[]).map(key =>
            <label key={key}><input type="checkbox" checked={available.includes(key)} onChange={e => {
              if (!e.target.checked && chosen === key) setChosen(undefined);
              setFillMessage("");
              setAssisted(true); setAvailable(e.target.checked ? [...available, key] : available.filter(value => value !== key));
            }} />{resources[key]}</label>)}</fieldset>
            {options.length > 0 && <div className={styles.options}>{options.map(option => {
              const { icon: ApproachIcon, flow } = approachCards[option.id];
              return <button key={option.id} type="button" data-approach={option.id} aria-pressed={chosen === option.id}
                onClick={() => { setChosen(option.id); setFillMessage(""); }}>
                <ApproachIcon size={20} aria-hidden="true" />
                <strong>{approaches[option.id]}</strong><small>{flow}</small>
              </button>;
            })}</div>}
            {suggestion && <dl className={styles.suggestion}>
              <dt>Aktivitas</dt><dd>{suggestion.action}</dd>
              <dt>Dukungan</dt><dd>{suggestion.support}</dd>
              <dt>Bukti</dt><dd>{suggestion.evidence}</dd>
            </dl>}
            <div className={styles.fillActions}>
              <button type="button" className="button secondary" disabled={!suggestion} onClick={fillDraft}>
                <Sparkles size={15} aria-hidden="true" /> Bantu isi
              </button>
              <button type="button" className="text-link" onClick={() => activityField.current?.focus()}>Isi sendiri</button>
            </div>
            {!suggestion && <p className="small muted">{options.length ? "Pilih pendekatan untuk mengisi draf." : "Centang dukungan untuk melihat pendekatan."}</p>}
            {fillMessage && <p role="status" className="small muted">{fillMessage}</p>}
          </>}
          <label>Aktivitas praktik<textarea ref={activityField} required rows={2} value={plan.action} onChange={e => change({ action: e.target.value })} /></label>
          {divisionSize && <label>PIC pelaksana (opsional)<input className="input" value={plan.lead ?? ""} onChange={event => change({ lead: event.target.value })} /></label>}
          {!legacy && <label>Dukungan yang disepakati (opsional)<input className="input" value={plan.support ?? ""} onChange={e => change({ support: e.target.value })} /></label>}
          <label>{demo ? "Kriteria keberhasilan" : "Bukti keberhasilan"}<textarea rows={2} value={plan.evidence} onChange={e => change({ evidence: e.target.value })} /></label>
        </>}
        {step === 3 && <>
          <strong>{plan.goal || skillName}</strong>
          <label>Aktivitas praktik<textarea required rows={2} value={plan.action} onChange={e => change({ action: e.target.value })} /></label>
          {plan.support && <p>Dukungan · {plan.support}</p>}
          <label>{demo ? "Kriteria keberhasilan" : "Bukti keberhasilan"}<input className="input" value={plan.evidence} onChange={e => change({ evidence: e.target.value })} /></label>
          <div className="field"><span id={formId + "-date"}>Tanggal tinjauan</span>
            <DatePicker aria-labelledby={formId + "-date"} min={startMonth ? startMonth + "-01" : undefined} value={plan.reviewDate} onChange={reviewDate => change({ reviewDate })} /></div>
          {plan.lead && <p>PIC pelaksana · {plan.lead}</p>}
          {coverage && <div className={styles.preview}>
            <span>Cakupan awal<strong>{coverage.baseline} / {coverage.target}</strong></span>
            <span>Tambahan tervalidasi<strong>{coverage.contributions}</strong></span>
            <span>Cakupan aktual<strong>{coverage.actual} / {coverage.target}</strong></span>
            <span>Jika sasaran tervalidasi<strong>{coverage.projected} / {coverage.target}</strong></span>
          </div>}
          {target && <p>Target terkait · {choices.find(item => item.key === target)?.label ?? "Target lama sudah tidak tersedia. Ubah kebutuhan untuk memilih kembali."}</p>}
          <button className="text-link" type="button" onClick={() => go(1)}>Ubah kebutuhan</button>
          {demo && <small className="muted">Demo · Tersimpan di sesi tab ini{plan.reviewDate && " · Tinjauan " + date(plan.reviewDate)}</small>}
        </>}
        {error && <p role="alert" className="decision-banner warn">{error}</p>}
      </form>}
  </Modal>;
}
