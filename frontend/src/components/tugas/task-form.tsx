"use client";

import { DatePicker } from "@/components/ui/date-picker";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CircleAlert, Save, Sparkles } from "lucide-react";
import { FlowSteps, PageHeading } from "@/components/app/parts";
import { Icon } from "@/components/ui";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { mockDna } from "@/lib/demo/mock-dna";
import { calendarScheduleError } from "@/lib/task-calendar";
import { NOW } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import type { Priority, Task } from "@/lib/demo/types";

interface Errors {
  title?: string;
  description?: string;
  dueDate?: string;
  startDate?: string;
  projectId?: string;
  form?: string;
}

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);

export function TaskForm({ initialProjectId }: { initialProjectId?: string }) {
  const params = useSearchParams();
  const [department, setDepartment] = useState<string | null>(null);
  const { departments = [], projects, tasks, period, today, dispatch } = useDemo();
  const router = useRouter();
  const defaultDue = period?.end && period.end >= today ? period.end : today;
  const [form, setForm] = useState({
    projectId: initialProjectId ?? "",
    title: "",
    description: "",
    startDate: today,
    dueDate: "",
    dueTime: "17:00",
    priority: "normal" as Priority,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [requiresReview, setRequiresReview] = useState(true);
  const [recurrence, setRecurrence] = useState("");

  const projectId = form.projectId && projects.some((p) => p.id === form.projectId) ? form.projectId : "";
  const dueDate = form.dueDate || defaultDue;

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
  };

  function validate(draft: boolean): Errors {
    const e: Errors = {};
    if (!form.title.trim()) e.title = "Tulis judul tugas.";
    if (DATA_MODE === "api" && !projectId) e.projectId = "Pilih pekerjaan.";
    if (!draft && form.description.trim().length < 20)
      e.description = "Deskripsi minimal 20 karakter supaya kebutuhan bisa diurai.";
    if (!dueDate) e.dueDate = "Pilih tenggat.";
    else if (dueDate < today) e.dueDate = "Tenggat sudah lewat. Pilih hari ini atau sesudahnya.";
    const scheduleError = calendarScheduleError(form.startDate, dueDate);
    if (scheduleError) e.startDate = scheduleError;
    return e;
  }

  async function submit(draft: boolean) {
    if (busy) return;
    const e = validate(draft);
    setErrors(e);
    if (Object.keys(e).length) return;

    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        const selectedDept = departments.find((h) => h.id === (department ?? params.get("dept")))?.id;
        const res = await api.tasks.create({
          projectId,
          departmentId: selectedDept,
          title: form.title.trim(),
          description: form.description.trim(),
          startDate: form.startDate || undefined,
          dueDate,
          dueTime: form.dueTime,
          priority: form.priority,
          draft,
        });
        dispatch({ type: "upsertTask", task: res.task });
        dispatch({ type: "startFlow", id: res.task.id, at: Date.now() });
        router.push(draft ? "/tugas?status=draf" : `/tugas/${res.task.id}/kebutuhan`);
      } catch (err) {
        setBusy(false);
        setErrors({ form: err instanceof ApiError ? err.message : "Gagal menyimpan tugas baru." });
      }
      return;
    }

    const next = Math.max(140, ...tasks.map((t) => Number(t.id.slice(4)) || 0)) + 1;
    const id = `TGS-${String(next).padStart(4, "0")}`;
    const task: Task = {
      id,
      projectId,
      title: form.title.trim(),
      description: form.description.trim(),
      startDate: form.startDate || undefined,
      dueDate,
      dueTime: form.dueTime,
      priority: form.priority,
      status: draft ? "draf" : "belum",
      assignments: [],
      remainingHours: 0,
      createdAt: NOW,
      competencyIds: [],
      requiresReview,
      recurrence: (recurrence || undefined) as Task["recurrence"],
      dna: draft ? undefined : mockDna(form.title, form.description, form.priority),
    };
    dispatch({ type: "createTask", task: { ...task, departmentId: departments.find(h => h.id === (department ?? params.get("dept")))?.id } });
    dispatch({ type: "startFlow", id, at: Date.now() });
    router.push(draft ? "/tugas?status=draf" : `/tugas/${id}/kebutuhan`);
  }

  const field = (key: keyof Errors) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${key}-error` : key === "description" ? "description-hint" : undefined,
  });

  return (
    <div className="page-enter">
      <PageHeading title="Tulis tugas" subtitle="Ceritakan pekerjaannya dan tentukan tenggat. Setelah ini kamu memeriksa kebutuhan sebelum memilih penerima." />
      <FlowSteps current={0} />
      <form
        className="card form-card"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit(false);
        }}
      >
        <label className="field"><span className="field-label" id="task-department-label">Departemen pemilik</span><select className="select" aria-labelledby="task-department-label" value={department ?? params.get("dept") ?? ""} onChange={event => setDepartment(event.target.value)}><option value="">Belum ditempatkan</option>{departments.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}</select></label>
        {errors.form && (
          <p className="login-alert spaced" role="alert">
            <Icon icon={CircleAlert} size={16} />
            {errors.form}
          </p>
        )}
        <div className="form-grid spaced">
          <label className="field full">
            <span className="field-label" id="task-title-label">Judul tugas</span>
            <input
              className="input"
              aria-labelledby="task-title-label"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Contoh: Siapkan kebutuhan seminar Jumat"
              {...field("title")}
            />
            {errors.title && (
              <span id="title-error" className="field-error">
                {errors.title}
              </span>
            )}
          </label>
          <label className="field full">
            <span className="field-label" id="task-description-label">Deskripsi</span>
            <textarea
              aria-labelledby="task-description-label"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Jelaskan hasil yang dibutuhkan, penerimanya, langkah penting, dan batasan pekerjaan."
              {...field("description")}
            />
            {errors.description ? (
              <span id="description-error" className="field-error">
                {errors.description}
              </span>
            ) : (
              <span className="field-hint" id="description-hint">
                Sebut hasil yang diharapkan dan batasan pekerjaan. Deskripsi minimal 20 karakter.
              </span>
            )}
          </label>
          <label className="field">
            <span className="field-label" id="task-project-label">Pekerjaan (opsional)</span>
            <select className="select" aria-labelledby="task-project-label" value={projectId} onChange={(e) => set("projectId", e.target.value)} {...field("projectId")}>
              <option value="">Tugas mandiri, tanpa kelompok</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {errors.projectId && (
              <span id="projectId-error" className="field-error">
                {errors.projectId}
              </span>
            )}
          </label>
          {DATA_MODE === "mock" && <><label className="field"><span className="field-label">Pengulangan</span><select className="select" aria-label="Pengulangan" value={recurrence} onChange={event => setRecurrence(event.target.value)}><option value="">Sekali saja</option><option value="daily">Setiap hari</option><option value="weekly">Setiap minggu</option><option value="monthly">Setiap bulan</option></select><span className="field-hint">Siklus berikutnya dibuat saat hasil selesai. Penerima dipilih ulang.</span></label><label className="check-row field full"><input type="checkbox" checked={requiresReview} onChange={event => setRequiresReview(event.target.checked)} /><span>Hasil perlu persetujuan manager sebelum selesai</span></label></>}
          <label className="field">
            <span className="field-label">Tanggal mulai</span>
            <DatePicker value={form.startDate} onChange={v => set("startDate", v)} {...field("startDate")} />
            <span className="field-hint">Jadwal mulai sampai tenggat ditampilkan sebagai bilah di kalender.</span>
            {errors.startDate && <span id="startDate-error" className="field-error">{errors.startDate}</span>}
          </label>
          <label className="field">
            <span className="field-label">Tenggat</span>
            <DatePicker min={today} value={dueDate} onChange={(v) => set("dueDate", v)} {...field("dueDate")} />
            {errors.dueDate && (
              <span id="dueDate-error" className="field-error">
                {errors.dueDate}
              </span>
            )}
          </label>
          <details className="disclosure field full"><summary>Prioritas {form.priority}, pukul {form.dueTime} WIB</summary><p className="small muted">Ubah bila tugas lebih mendesak atau perlu selesai pada jam tertentu.</p><div className="form-grid spaced">
          <label className="field">
            <span className="field-label" id="task-time-label">Jam tenggat (WIB)</span>
            <select className="select" aria-labelledby="task-time-label" aria-describedby="task-time-hint" value={form.dueTime} onChange={(e) => set("dueTime", e.target.value)}>
              {(TIME_OPTIONS.includes(form.dueTime) ? TIME_OPTIONS : [...TIME_OPTIONS, form.dueTime].sort()).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <span id="task-time-hint" className="field-hint">Anggota bisa minta tambahan waktu 2 jam sebelum tenggat.</span>
          </label>
          <fieldset className="field full">
            <legend className="field-label">Prioritas</legend>
            <div className="radio-pills">
              {(["rendah", "normal", "tinggi"] as Priority[]).map((p) => (
                <label key={p}>
                  <input type="radio" name="priority" checked={form.priority === p} onChange={() => set("priority", p)} />
                  {p[0].toUpperCase() + p.slice(1)}
                </label>
              ))}
            </div>
          </fieldset>
          </div></details>
        </div>
        <div className="form-actions">
          <button type="button" className="button secondary" disabled={busy} onClick={() => void submit(true)}>
            <Icon icon={Save} />
            Simpan draf
          </button>
          <button type="submit" className="button primary" disabled={busy}>
            <Icon icon={Sparkles} />
            {busy ? "Menyimpan..." : "Lanjut: periksa kebutuhan"}
          </button>
        </div>
      </form>
    </div>
  );
}
