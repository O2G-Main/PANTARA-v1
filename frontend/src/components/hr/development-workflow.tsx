"use client";

import styles from "./development-timeline.module.css";
import { useState } from "react";
import { SectionTitle } from "@/components/app/parts";
import type { Level, Task } from "@/lib/demo/types";
import { LEVEL_LABEL } from "@/lib/engine/score";
import { date } from "@/lib/format";
import {
  developmentStatus, developmentStatuses, type DevelopmentAction, type DevelopmentProgress,
} from "@/lib/hr/development-cycle";

export function DevelopmentWorkflow({ progress, evidence, minimum, stale, ready, now, apply, allowObservation }: {
  progress?: DevelopmentProgress;
  evidence: Task[];
  minimum?: Level;
  allowObservation?: boolean;
  stale: boolean;
  ready: boolean;
  now: string;
  apply: (action: DevelopmentAction) => void;
}) {
  const status = developmentStatus(progress);
  const [taskId, setTaskId] = useState("");
  const [note, setNote] = useState("");
  const [observation, setObservation] = useState(false);
  const [level, setLevel] = useState("");
  const event = progress?.events.at(-1);
  const stages = ["Draf", "Kesepakatan", "Praktik", "Tinjauan", "Tervalidasi"];
  const currentStage = { draft: 0, agreement: 1, manager: 1, active: 2, returned: 2, review: 3, validated: 4 }[status];
  const task = evidence.find(item => item.id === event?.taskId);
  const useObservation = allowObservation && (observation || !evidence.length);

  return <section className="card spaced" id="progres-pengembangan">
    <SectionTitle title="Progres dan bukti" subtitle="Simulasi anggota dan manajer · tersimpan di sesi tab ini." />
    <ol className={styles.stages} aria-label="Tahapan pengembangan">
      {stages.map((stage, index) => <li key={stage} aria-current={!stale && index === currentStage ? "step" : undefined}
        data-complete={!stale && (index < currentStage || status === "validated")}>
        <span aria-hidden="true">{!stale && (index < currentStage || status === "validated") ? "✓" : index + 1}</span>{stage}
      </li>)}
    </ol>
    <p role="status"><strong>{stale ? "Perlu ditinjau" : developmentStatuses[status]}</strong></p>
    {stale ? <p className="muted">Tinjau tautan target sebelum melanjutkan rencana.</p> : <>
      {status === "draft" && !ready && <p>Isi kriteria keberhasilan di rencana sebelum meminta kesepakatan.</p>}
      {status === "draft" && <button disabled={!ready} className="button primary spaced" type="button"
        onClick={() => apply({ kind: "requestAgreement", at: now })}>Ajukan untuk disepakati</button>}
      {(status === "agreement" || status === "manager") && <form className="hr-follow-up-form spaced" onSubmit={event => {
        event.preventDefault();
        apply({ kind: status === "agreement" ? "memberInput" : "managerAgree", at: now, note });
      }}>
        {status === "manager" && <p>Masukan anggota · {event?.note}</p>}
        <label className="field"><span className="field-label">{status === "agreement" ? "Masukan anggota tentang sasaran dan dukungan" : "Kesepakatan waktu praktik dan kriteria bukti"}</span>
          <textarea required maxLength={500} value={note} onChange={event => setNote(event.target.value)} /></label>
        <button className="button primary" disabled={!note.trim()}>{status === "agreement" ? "Simulasikan masukan anggota" : "Simulasikan kesepakatan manajer"}</button>
      </form>}
      {(status === "active" || status === "returned") && (evidence.length || allowObservation ? <form className="hr-follow-up-form spaced"
        onSubmit={event => {
          event.preventDefault();
          if (useObservation) apply({ kind: "submitObservation", at: now, observation: note });
          else apply({ kind: "submit", at: now, taskId, note });
        }}>
        {allowObservation && evidence.length > 0 && <label className="field"><span className="field-label">Jenis bukti</span>
          <select className="input" value={observation ? "observation" : "task"} onChange={event => setObservation(event.target.value === "observation")}>
            <option value="task">Tugas selesai</option>
            <option value="observation">Catatan hasil praktik</option>
          </select>
        </label>}
        {!useObservation && <label className="field"><span className="field-label">Tugas selesai sebagai bukti</span>
          <select className="input" required value={taskId} onChange={event => setTaskId(event.target.value)}>
            <option value="">Pilih tugas</option>
            {evidence.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select></label>}
        <label className="field"><span className="field-label">{useObservation ? "Catatan hasil praktik" : "Penjelasan bukti"}</span>
          <textarea required maxLength={500} rows={3} value={note} onChange={event => setNote(event.target.value)} /></label>
        <button type="submit" className="button primary" disabled={(!useObservation && !taskId) || !note.trim()}>
          Simulasikan pengajuan bukti anggota
        </button>
      </form> : <p className="muted spaced">Belum ada tugas selesai milik anggota yang dapat ditautkan.</p>)}
      {status === "review" && <div className="hr-follow-up-form spaced">
        {task ? <p><strong>{task.title}</strong>{event?.note && " · " + event.note}</p>
          : event?.observation ? <p><strong>Catatan hasil praktik</strong> · {event.observation}</p>
          : <p role="status">Tugas bukti sudah tidak tersedia. Kembalikan rencana agar bukti bisa diganti.</p>}
        {minimum !== undefined && <label className="field"><span className="field-label">Level yang dikonfirmasi</span>
          <select className="input" value={level} onChange={event => setLevel(event.target.value)}>
            <option value="">Pilih level</option>
            {([1, 2, 3] as const).map(value => <option value={value} key={value}>{LEVEL_LABEL[value]}</option>)}
          </select>
          <span className="small muted">Level sasaran · {LEVEL_LABEL[minimum]}</span>
        </label>}
        <button type="button" className="button primary" disabled={(!task && !(allowObservation && event?.observation)) || (minimum !== undefined && (!level || Number(level) < minimum))}
          onClick={() => apply({ kind: "validate", at: now, level: level ? Number(level) as Level : undefined })}>
          Simulasikan validasi manajer
        </button>
        <form className="hr-follow-up-form" onSubmit={event => {
          event.preventDefault();
          apply({ kind: "return", at: now, note });
        }}>
          <label className="field"><span className="field-label">Alasan perbaikan</span>
            <textarea rows={2} required maxLength={500} value={note} onChange={event => setNote(event.target.value)} /></label>
          <button type="submit" className="button secondary" disabled={!note.trim()}>Kembalikan bukti</button>
        </form>
      </div>}
    </>}
    {status === "validated" && !stale && <p className="spaced">
      {task?.title ?? event?.observation ?? "Bukti tersimpan"}{event?.level !== undefined && " · Level " + LEVEL_LABEL[event.level]}
    </p>}
    {!!progress?.events.length && <details className={styles.history} open={progress.events.length <= 4}>
      <summary>Linimasa bukti · {progress.events.length} peristiwa</summary>
      <ol className={styles.timeline}>
        {progress.events.map((item, index) => <li key={index}>
          <details>
            <summary><strong>{developmentStatuses[item.status]}</strong> <time dateTime={item.at}>{date(item.at)}</time></summary>
            {item.actor && <p>{item.actor}</p>}
            {item.taskId && <p>{evidence.find(task => task.id === item.taskId)?.title ?? item.taskId}</p>}
            {item.level !== undefined && <p>Level {LEVEL_LABEL[item.level]}</p>}
            {item.observation && <p>Catatan hasil praktik · {item.observation}</p>}
            {item.note && <p>{item.note}</p>}
            {!item.taskId && !item.observation && !item.note && item.level === undefined && <p>Perubahan status tercatat.</p>}
          </details>
        </li>)}
      </ol>
    </details>}
  </section>;
}
