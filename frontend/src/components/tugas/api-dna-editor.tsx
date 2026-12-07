"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import { EmptyState, PageHeading } from "@/components/app/parts";
import { Badge } from "@/components/ui";
import { api, ApiError, type ApiTaskDna } from "@/lib/api";
import { buildConfirmTaskDnaPayload } from "@/lib/task-dna-contract";
import { useDemo } from "@/lib/demo/store";
import type { Task } from "@/lib/demo/types";

const HOURS = { S: 3, M: 6, L: 12, XL: 20 } as const;
const LEVELS = ["Dasar", "Mandiri", "Mahir"] as const;
const COMPLEXITIES = ["Rendah", "Sedang", "Tinggi"] as const;

export function ApiDnaEditor({ task }: { task: Task }) {
  const { competencies, tasks, reload } = useDemo();
  const [proposal, setProposal] = useState<ApiTaskDna | null>(null);
  const [requirements, setRequirements] = useState<ApiTaskDna["requirements"]>([]);
  const [dependencies, setDependencies] = useState<ApiTaskDna["dependencies"]>([]);
  const [complexity, setComplexity] = useState<ApiTaskDna["complexity"]>(null);
  const [effortSize, setEffortSize] = useState<ApiTaskDna["effortSize"]>(null);
  const [adding, setAdding] = useState("");
  const [dependencyToAdd, setDependencyToAdd] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [warning, setWarning] = useState("");
  const [saved, setSaved] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const requestInFlight = useRef(false);
  const disabled = busy || saving || saved;
  const dependencyOptions = tasks.filter((item) => item.projectId === task.projectId && item.id !== task.id && !dependencies.some((dependency) => dependency.taskId === item.id));
  const taskName = (id: string) => tasks.find((item) => item.id === id)?.title ?? id;

  async function analyze() {
    if (disabled || requestInFlight.current) return;
    requestInFlight.current = true;
    setBusy(true); setWarning(""); setReviewed(false);
    try {
      const result = await api.tasks.analyzeDna(task.id);
      setProposal(result); setRequirements(result.requirements); setDependencies(result.dependencies);
      setComplexity(result.complexity); setEffortSize(result.effortSize); setSaved(result.confirmed);
    } catch (error) { setWarning(error instanceof ApiError ? error.message : error instanceof Error ? error.message : "Analisis kebutuhan gagal."); }
    finally { requestInFlight.current = false; setBusy(false); }
  }

  async function confirm() {
    if (!proposal || complexity === null || effortSize === null || !reviewed || disabled || requestInFlight.current) return;
    requestInFlight.current = true;
    setSaving(true); setWarning("");
    try {
      await api.tasks.confirmDna(task.id, buildConfirmTaskDnaPayload(proposal, requirements, complexity, effortSize, dependencies));
      setSaved(true);
      await reload?.();
    } catch (error) { setWarning(error instanceof ApiError ? error.message : error instanceof Error ? error.message : "Konfirmasi kebutuhan gagal."); }
    finally { requestInFlight.current = false; setSaving(false); }
  }

  const updateRequirement = (competencyId: string, level: 1 | 2 | 3) => setRequirements((current) => {
    const existing = current.find((item) => item.competencyId === competencyId);
    return existing ? current.map((item) => item.competencyId === competencyId ? { ...item, level } : item) : [...current, { competencyId, level, p: null, reviewRequired: false }];
  });

  return <div className="page-enter">
    <PageHeading title="Periksa kebutuhan tugas" subtitle={task.title} actions={<button type="button" className="button secondary" disabled={disabled} onClick={() => void analyze()}>{proposal ? "Analisis ulang" : "Mulai analisis"}</button>} />
    {warning && <div className="decision-banner warn" role="alert"><CircleAlert size={18} /><span>{warning}</span></div>}
    {busy && <section className="card" role="status" aria-busy="true"><h2>Menganalisis kebutuhan tugas</h2><div className="answer-skeleton"><div /><div /><div /></div></section>}
    {!busy && !proposal && <EmptyState icon={CircleAlert} title="Analisis belum dijalankan" text="Mulai analisis untuk membuat usulan kebutuhan, atau coba lagi bila koneksi sebelumnya gagal." action={<button type="button" className="button primary" onClick={() => void analyze()}>Mulai analisis</button>} />}
    {!busy && proposal && <section className="card spaced" aria-busy={saving}>
      <h2>{proposal.status === "manual_required" ? "Isi kebutuhan secara manual" : "Usulan kebutuhan"}</h2>
      <p className="small muted">{proposal.status === "manual_required" ? "Analisis tidak tersedia. Nilai tetap kosong sampai dipilih Manager." : `Model ${proposal.model ?? "tidak tercatat"} · prompt ${proposal.prompt}`}</p>
      {requirements.map((item) => <div className="dna-row" key={item.competencyId}><div><h3>{competencies.find((skill) => skill.id === item.competencyId)?.name ?? item.competencyId}</h3><p className="small muted">{item.p === null ? "Dipilih Manager" : `Keyakinan ${Math.round(item.p * 100)}%`}{item.reviewRequired ? " · Perlu ditinjau" : ""}</p><div className="level-select" role="group" aria-label={`Level ${item.competencyId}`}>{([1, 2, 3] as const).map((level) => <button disabled={disabled} type="button" key={level} className={item.level === level ? "selected" : ""} aria-pressed={item.level === level} onClick={() => updateRequirement(item.competencyId, level)}>{LEVELS[level - 1]}</button>)}</div></div><button disabled={disabled} type="button" className="row-link" onClick={() => setRequirements((current) => current.filter((row) => row.competencyId !== item.competencyId))}>Hapus</button></div>)}
      <div className="toolbar start spaced"><label className="filter-select"><span className="sr-only">Tambah kompetensi</span><select disabled={disabled} value={adding} onChange={(event) => setAdding(event.target.value)}><option value="">Tambah kompetensi</option>{competencies.filter((skill) => !requirements.some((item) => item.competencyId === skill.id)).map((skill) => <option key={skill.id} value={skill.id}>{skill.name}</option>)}</select></label><button type="button" className="button secondary" disabled={disabled || !adding} onClick={() => { updateRequirement(adding, 1); setAdding(""); }}>Tambah</button></div>
      <h3 className="spaced">Kompleksitas</h3><div className="level-select" role="group" aria-label="Kompleksitas">{([1, 2, 3] as const).map((level) => <button disabled={disabled} type="button" key={level} className={complexity === level ? "selected" : ""} aria-pressed={complexity === level} onClick={() => setComplexity(level)}>{COMPLEXITIES[level - 1]}</button>)}</div>
      <h3 className="spaced">Ukuran upaya</h3><div className="level-select" role="group" aria-label="Ukuran upaya">{(Object.keys(HOURS) as (keyof typeof HOURS)[]).map((size) => <button disabled={disabled} type="button" key={size} className={effortSize === size ? "selected" : ""} aria-pressed={effortSize === size} onClick={() => setEffortSize(size)}>{size} · {HOURS[size]} jam</button>)}</div>
      <h3 className="spaced">Pekerjaan prasyarat</h3>{dependencies.length ? dependencies.map((dependency) => <div className="dna-row" key={dependency.taskId}><span>{taskName(dependency.taskId)}{dependency.p === null ? " · dipilih Manager" : ` · ${Math.round(dependency.p * 100)}%`}</span><button disabled={disabled} type="button" className="row-link" onClick={() => setDependencies((current) => current.filter((item) => item.taskId !== dependency.taskId))}>Hapus</button></div>) : <p className="small muted">Tidak ada prasyarat terpilih.</p>}
      <div className="toolbar start spaced"><label className="filter-select"><span className="sr-only">Tambah pekerjaan prasyarat</span><select disabled={disabled} value={dependencyToAdd} onChange={(event) => setDependencyToAdd(event.target.value)}><option value="">Tambah prasyarat</option>{dependencyOptions.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label><button type="button" className="button secondary" disabled={disabled || !dependencyToAdd} onClick={() => { setDependencies((current) => [...current, { taskId: dependencyToAdd, p: null, status: "required" }]); setDependencyToAdd(""); }}>Tambah</button></div>
      <div className="spaced"><Badge tone="neutral">Jev hanya memberi usulan. Manager menentukan hasil akhir.</Badge></div>
      <label className="spaced"><input type="checkbox" checked={reviewed} disabled={disabled} onChange={(event) => setReviewed(event.target.checked)} /> Saya sudah meninjau kebutuhan, upaya, dan prasyarat tugas.</label>
      {saved && <p role="status">DNA tersimpan dan dikonfirmasi.</p>}
      <div className="dialog-actions"><button type="button" className="button primary" disabled={disabled || !proposal || !reviewed || complexity === null || effortSize === null} onClick={() => void confirm()}>{saving ? "Menyimpan..." : saved ? "Sudah dikonfirmasi" : "Konfirmasi kebutuhan"}</button>{saved && <Link className="button secondary" href="/tugas">Kembali ke Tugas</Link>}</div>
    </section>}
  </div>;
}
