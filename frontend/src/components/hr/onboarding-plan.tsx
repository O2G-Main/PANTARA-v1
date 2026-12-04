"use client";

import { useState } from "react";
import { SectionTitle } from "@/components/app/parts";
import { DatePicker } from "@/components/ui/date-picker";
import { date } from "@/lib/format";
import { onboardingDates, onboardingDays, onboardingOwners, onboardingTemplate,
  type OnboardingPlan, type OnboardingStep } from "@/lib/hr/onboarding";
import { Choice } from "./filter-combobox";

export function MemberOnboarding({ saved, onSave }: { saved?: OnboardingPlan; onSave: (plan: OnboardingPlan) => void }) {
  const [draft, setDraft] = useState(saved);
  const [message, setMessage] = useState("");
  const dates = draft && onboardingDates(draft.startDate);

  function updateStep(day: (typeof onboardingDays)[number], patch: Partial<OnboardingStep>) {
    setDraft(current => current && {
      ...current,
      steps: { ...current.steps, [day]: { ...current.steps[day], ...patch } },
    });
    setMessage("");
  }

  return <section className="card spaced">
    <SectionTitle title="Onboarding 30/60/90 hari" subtitle="Rencana onboarding disimpan di sesi tab ini." />
    {!draft ? <button className="button secondary" type="button" onClick={() => setDraft(onboardingTemplate)}>Buat rencana onboarding</button> :
      <form className="hr-follow-up-form" onSubmit={event => {
        event.preventDefault();
        if (!dates || onboardingDays.some(day => !draft.steps[day].goal.trim() || !draft.steps[day].action.trim())) return;
        onSave(draft);
        setMessage("Rencana onboarding tersimpan.");
      }}>
        <div className="field"><span className="field-label" id="onboarding-start">Tanggal mulai onboarding</span>
          <DatePicker value={draft.startDate} aria-labelledby="onboarding-start" onChange={startDate => {
            setDraft({ ...draft, startDate });
            setMessage("");
          }} />
        </div>
        <p className="small muted" aria-live="polite">{onboardingDays.filter(day => draft.steps[day].done).length} dari 3 tahap selesai</p>
        {onboardingDays.map(day => {
          const step = draft.steps[day];
          return <fieldset key={day} className="card hr-follow-up-form">
            <legend>Hari ke-{day}{dates && " · " + date(dates[day])}</legend>
            <label className="field"><span className="field-label">Target hari ke-{day}</span>
              <input className="input" value={step.goal} required maxLength={120} onChange={event => updateStep(day, { goal: event.target.value })} />
            </label>
            <label className="field"><span className="field-label">Tindakan hari ke-{day}</span>
              <textarea value={step.action} required maxLength={500} rows={2} onChange={event => updateStep(day, { action: event.target.value })} />
            </label>
            <Choice label={`Penanggung jawab hari ke-${day}`} choices={onboardingOwners} value={step.owner} onChange={value => {
              if (Object.hasOwn(onboardingOwners, value)) updateStep(day, { owner: value as OnboardingStep["owner"] });
            }} />
            <label><input type="checkbox" checked={step.done} onChange={event => updateStep(day, { done: event.target.checked })} /> Hari ke-{day} selesai</label>
          </fieldset>;
        })}
        <button className="button primary" type="submit" disabled={!dates}>Simpan rencana onboarding</button>
        {message && <p role="status">{message}</p>}
      </form>}
  </section>;
}
