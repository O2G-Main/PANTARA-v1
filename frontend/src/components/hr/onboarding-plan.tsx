"use client";

import { useId, useRef, useState } from "react";
import { Modal } from "@/components/ui";
import styles from "./development-editor.module.css";
import { DatePicker } from "@/components/ui/date-picker";
import { date } from "@/lib/format";
import { onboardingDates, onboardingDays, onboardingOwners, onboardingTemplate,
  type OnboardingPlan, type OnboardingStep } from "@/lib/hr/onboarding";
import { Choice } from "./filter-combobox";

export function MemberOnboarding({ members, defaultMember, plans, onSave, triggerClassName = "secondary" }: {
  members: { id: string; name: string }[];
  defaultMember?: string;
  plans?: Record<string, OnboardingPlan>;
  triggerClassName?: string;
  onSave: (memberId: string, plan: OnboardingPlan) => void;
}) {
  const entry = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [memberId, setMemberId] = useState("");
  const [selection, setSelection] = useState("");
  const member = members.find(item => item.id === memberId);

  function close() {
    setOpen(false);
    requestAnimationFrame(() => entry.current?.focus());
  }

  return <>
    <button ref={entry} className={`button ${triggerClassName}`} type="button" disabled={!members.length} onClick={() => {
      setMemberId(defaultMember ?? "");
      setSelection("");
      setOpen(true);
    }}>{defaultMember ? plans?.[defaultMember] ? "Edit onboarding" : "Buat rencana onboarding" : "Onboarding 30/60/90"}</button>
    {open && (member ? <OnboardingEditor key={member.id} name={member.name} saved={plans?.[member.id]}
      onSave={plan => onSave(member.id, plan)} close={close} /> :
      <Modal title="Onboarding 30/60/90 hari" onClose={close}>
        <form className="hr-follow-up-form" onSubmit={event => { event.preventDefault(); setMemberId(selection); }}>
          <label className="field"><span className="field-label">Anggota</span>
            <select className="input" required value={selection} onChange={event => setSelection(event.target.value)}>
              <option value="">Pilih anggota</option>
              {members.map(item => <option key={item.id} value={item.id}>{item.name}{plans?.[item.id] ? " · Rencana tersimpan" : ""}</option>)}
            </select>
          </label>
          <button className="button primary" type="submit" disabled={!selection}>Lanjut</button>
        </form>
      </Modal>)}
  </>;
}

function OnboardingEditor({ name, saved, onSave, close }: {
  name: string; saved?: OnboardingPlan; onSave: (plan: OnboardingPlan) => void; close: () => void;
}) {
  const [draft, setDraft] = useState(saved ?? onboardingTemplate);
  const [discard, setDiscard] = useState(false);
  const formId = useId();
  const dates = onboardingDates(draft.startDate);

  function updateStep(day: (typeof onboardingDays)[number], patch: Partial<OnboardingStep>) {
    setDraft(current => ({
      ...current,
      steps: { ...current.steps, [day]: { ...current.steps[day], ...patch } },
    }));
  }

  return <Modal title={`Onboarding 30/60/90 hari · ${name}`} className={styles.dialog}
    onClose={() => draft === (saved ?? onboardingTemplate) ? close() : setDiscard(true)}
    footer={<div className={styles.buttons}>{discard ? <>
      <button className="button secondary" type="button" onClick={() => setDiscard(false)}>Lanjut mengisi</button>
      <button className="button danger" type="button" onClick={close}>Buang perubahan</button>
    </> : <button className="button primary" form={formId} type="submit" disabled={!dates}>Simpan rencana onboarding</button>}</div>}>
    {discard ? <p role="alert">Buang perubahan yang belum disimpan?</p> :
      <form id={formId} className="hr-follow-up-form" onSubmit={event => {
        event.preventDefault();
        if (!dates || onboardingDays.some(day => !draft.steps[day].goal.trim() || !draft.steps[day].action.trim())) return;
        onSave(draft);
        close();
      }}>
        <div className="field"><span className="field-label" id="onboarding-start">Tanggal mulai onboarding</span>
          <DatePicker value={draft.startDate} aria-labelledby="onboarding-start" onChange={startDate => {
            setDraft({ ...draft, startDate });
          }} />
        </div>
        <p className="small muted" aria-live="polite">{onboardingDays.filter(day => draft.steps[day].done).length} dari 3 tahap selesai</p>
        {onboardingDays.map(day => {
          const step = draft.steps[day];
          const stageId = `${formId}-${day}`;
          return <section key={day} aria-labelledby={stageId} className={`${styles.onboardingStage} hr-follow-up-form`}>
            <header className={styles.onboardingHeader}>
              <h3 id={stageId}>Hari ke-{day}</h3>
              {dates && <time className="small muted" dateTime={dates[day]}>{date(dates[day])}</time>}
            </header>
            <label className="field"><span className="field-label">Target tahap</span>
              <input className="input" value={step.goal} required maxLength={120} onChange={event => updateStep(day, { goal: event.target.value })} />
            </label>
            <label className="field"><span className="field-label">Aktivitas</span>
              <textarea value={step.action} required maxLength={500} rows={2} onChange={event => updateStep(day, { action: event.target.value })} />
            </label>
            <Choice label="Penanggung jawab" choices={onboardingOwners} value={step.owner} onChange={value => {
              if (Object.hasOwn(onboardingOwners, value)) updateStep(day, { owner: value as OnboardingStep["owner"] });
            }} />
            <label><input type="checkbox" checked={step.done} onChange={event => updateStep(day, { done: event.target.checked })} /> Tandai tahap selesai</label>
          </section>;
        })}
      </form>}
  </Modal>;
}
