"use client";

import { updateQuery } from "@/lib/hr/query";
import { Paged } from "@/components/ui/pager";
import { DatePicker } from "@/components/ui/date-picker";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useState } from "react";
import { ArrowRight, CircleAlert, FolderPlus, Pencil, Trash2 } from "lucide-react";
import { EmptyState, PageHeading, Person, PriorityBadge, SectionTitle, StatusBadge } from "@/components/app/parts";
import { ConfirmRemoval, Icon, Modal } from "@/components/ui";
import { GlassFolder } from "@/components/ui/glass-folder";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import type { Project } from "@/lib/demo/types";
import { hours, shortDate } from "@/lib/format";
import { WorkGraph } from "./work-graph";
import { ProjectStatus } from "./project-status";
import { WORK_KINDS } from "@/lib/demo/work-management";
import { TaskViews } from "@/components/tugas/task-views";

const ProjectCanvas = dynamic(()=>import("@/components/canvas/project-canvas").then(module=>module.ProjectCanvas),{loading:()=> <p className="card spaced" role="status">Membuka kanvas…</p>});

export function Projects({ initialCreate = false }: { initialCreate?: boolean }) {
  const router = useRouter();
  const { projects, tasks, today, dispatch } = useDemo();
  const [adding, setAdding] = useState(initialCreate);

  const handleCreate = async (name: string, client: string, dueDate: string, kind: NonNullable<Project["kind"]>) => {
    if (DATA_MODE === "api") {
      const res = await api.projects.create({ name, client, dueDate });
      dispatch({ type: "upsertProject", project: res.project });
      setAdding(false);
      router.push(`/proyek/${res.project.id}`);
      return;
    }
    const projectId = name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + crypto.randomUUID().slice(0, 6);
    dispatch({
      type: "addProject",
      project: { id: projectId, name, client, dueDate, kind },
    });
    setAdding(false);
    router.push(`/proyek/${projectId}`);
  };

  return (
    <div className="page-enter">
      <PageHeading
        title="Pekerjaan"
        subtitle="Kelola proyek, kegiatan, dan operasional rutin. Buka pekerjaan untuk melihat papan, progres, dan timnya."
        actions={
          <button className="button primary" onClick={() => setAdding(true)}>
            <Icon icon={FolderPlus} />
            Buat pekerjaan
          </button>
        }
      />
      {!projects.length && <EmptyState icon={FolderPlus} title="Mulai pekerjaan pertamamu" text="Buat wadah untuk proyek, kegiatan, atau operasional tim. Tugas juga bisa dibuat tanpa wadah." action={<button className="button secondary" onClick={() => setAdding(true)}>Buat pekerjaan</button>} />}
      <div className="project-folders">
        {[...projects].sort((a, b) => Number(!a.kind) - Number(!b.kind)).map((p, i) => {
          const own = tasks.filter((t) => t.projectId === p.id);
          const open = own.filter((t) => t.status !== "selesai").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
          return (
            <div key={p.id} className="project-folder">
              <div className="project-folder-art">
                <GlassFolder
                  label={p.name}
                  meta={`${open.length} tugas terbuka${p.dueDate ? ` · ${shortDate(p.dueDate)}` : ""}`}
                  seed={i * 7 + 3}
                  art={i % 2 ? "streak" : "marble"}
                  files={open.map((t) => ({ name: t.title, meta: shortDate(t.dueDate), href: `/tugas/${t.id}` }))}
                  menu={[
                    { label: "Buka pekerjaan", href: `/proyek/${p.id}` },
                    { label: "Buat tugas", href: `/tugas/baru?proyek=${encodeURIComponent(p.id)}` },
                  ]}
                />
                <Link className="project-folder-cover" href={`/proyek/${p.id}`} aria-hidden="true" tabIndex={-1} />
              </div>
              <div className="project-folder-caption">
                <strong>{p.name}</strong>
                <span>
                  {WORK_KINDS[p.kind ?? "project"]} · {open.length} tugas terbuka
                </span>
              </div>
              <div className="project-folder-info">
                <span>{p.client}</span>
                <Link className="text-link" href={`/proyek/${p.id}`}>
                  Buka pekerjaan
                  <Icon icon={ArrowRight} size={14} />
                </Link>
              </div>
              <ProjectStatus tasks={own} today={today} />
            </div>
          );
        })}
      </div>
      {adding && <ProjectFormModal title="Buat pekerjaan" submitLabel="Buat pekerjaan" today={today} onClose={() => { setAdding(false); if (initialCreate) router.replace("/proyek"); }} onSave={handleCreate} />}
    </div>
  );
}

function ProjectFormModal({
  title,
  submitLabel,
  today,
  initial,
  onClose,
  onSave,
}: {
  title: string;
  submitLabel: string;
  today: string;
  initial?: Project;
  onClose: () => void;
  onSave: (name: string, client: string, due: string, kind: NonNullable<Project["kind"]>) => Promise<void> | void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [client, setClient] = useState(initial?.client ?? "");
  const [due, setDue] = useState(initial?.dueDate ?? today);
  const [kind, setKind] = useState<NonNullable<Project["kind"]>>(initial?.kind ?? "project");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (name.trim().length < 3) return setError("Tulis nama pekerjaan minimal 3 karakter.");
    if (!initial && due && due < today) return setError("Tenggat sudah lewat.");
    setBusy(true);
    try {
      await onSave(name.trim(), client.trim() || "Internal", due, kind);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menyimpan pekerjaan.");
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form noValidate onSubmit={(e) => void submit(e)}>
        <div className="form-grid">
          <label className="field full">
            <span className="field-label">Nama pekerjaan</span>
            <input
              className="input"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="Contoh: Persiapan seminar atau Administrasi harian"
              required
              autoFocus
              data-autofocus
            />
          </label>
          {DATA_MODE === "mock" && <label className="field full"><span className="field-label">Jenis pekerjaan</span><select className="select" aria-label="Jenis pekerjaan" value={kind} onChange={event => setKind(event.target.value as NonNullable<Project["kind"]>)}>{Object.entries(WORK_KINDS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>}
          <label className="field">
            <span className="field-label">Tim atau pemohon (opsional)</span>
            <input
              className="input"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="Contoh: Tim Operasional"
            />
          </label>
          <label className="field">
            <span className="field-label">Target selesai</span>
            <DatePicker
              value={due}
              onChange={(v) => {
                setDue(v);
                setError("");
              }}
            />
            {kind === "operations" && DATA_MODE === "mock" && <button className="text-link" type="button" onClick={() => setDue("")}>Tanpa tanggal akhir</button>}
          </label>
        </div>
        {error && (
          <p className="field-error spaced" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? "Menyimpan..." : submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { projectById, tasks, memberById, today, loading, dispatch } = useDemo();
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const search = useSearchParams();
  const requestedView = search.get("view") ?? "board";
  const view = ["board", "list", "calendar", "people", "graph", "canvas"].includes(requestedView) ? requestedView : "board";

  const project = projectById(id);
  if (loading && !project) {
    return (
      <section className="card">
        <div className="answer-skeleton" aria-busy="true">
          <div />
          <div />
          <div />
        </div>
      </section>
    );
  }
  if (!project) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="Pekerjaan tidak ditemukan"
        text="Pekerjaan ini tidak ada."
        action={
          <Link className="button secondary" href="/proyek">
            Kembali ke Pekerjaan
          </Link>
        }
      />
    );
  }

  const own = tasks.filter((t) => t.projectId === id);

  const handleUpdate = async (name: string, client: string, dueDate: string, kind: NonNullable<Project["kind"]>) => {
    if (DATA_MODE === "api") {
      const res = await api.projects.update(id, { name, client, dueDate });
      dispatch({ type: "upsertProject", project: res.project });
      setEditing(false);
      return;
    }
    dispatch({ type: "upsertProject", project: { id, name, client, dueDate, kind } });
    setEditing(false);
  };

  const handleDelete = async () => {
    if (busy || own.length > 0) return;
    setError("");
    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        await api.projects.delete(id);
        dispatch({ type: "removeProject", id });
        router.push("/proyek");
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal menghapus pekerjaan.");
        setBusy(false);
      }
      return;
    }
    dispatch({ type: "removeProject", id });
    router.push("/proyek");
  };

  return (
    <div className="page-enter">
      <PageHeading
        title={project.name}
        subtitle={`${WORK_KINDS[project.kind ?? "project"]} · ${project.client}${project.dueDate ? ` · target ${shortDate(project.dueDate)}` : " · Berjalan tanpa tanggal akhir"}`}
        actions={
          <>
            <button type="button" className="button secondary" disabled={busy} onClick={() => setEditing(true)}>
              <Icon icon={Pencil} size={16} />
              Ubah pekerjaan
            </button>
            <button type="button" className="button secondary destructive" disabled={busy} onClick={() => { setError(""); setRemoving(true); }}>
              <Icon icon={Trash2} size={16} />
              Hapus pekerjaan
            </button>
            <Link className="button primary" href={`/tugas/baru?proyek=${encodeURIComponent(id)}`}>
              Buat tugas
            </Link>
          </>
        }
      />
      {error && (
        <div className="decision-banner warn" role="alert">
          <Icon icon={CircleAlert} />
          <span>
            <strong>Gagal</strong>
            <span>{error}</span>
          </span>
        </div>
      )}
      {view!=="canvas" && <section className="card spaced" aria-labelledby="project-overview-title">
        <h2 id="project-overview-title">Progres pekerjaan</h2>
        <ProjectStatus tasks={own} today={today} />
        {own.length > 0 && <Link className="text-link" href={`/tugas?proyek=${encodeURIComponent(id)}`}>Buka semua tugas pekerjaan<Icon icon={ArrowRight} size={14} /></Link>}
      </section>}
      <div className="toggle spaced" aria-label="Tampilan pekerjaan">{[["board", "Papan"], ["list", "Daftar"], ["calendar", "Kalender"], ["people", "Anggota"], ["graph", "Peta hubungan"], ["canvas", "Kanvas"]].map(([key, label]) => <button type="button" key={key} aria-pressed={view === key} className={view === key ? "selected" : ""} onClick={() => updateQuery({ view: key })}>{label}</button>)}</div>
      {view === "canvas" ? <ProjectCanvas key={project.id} project={project}/> : view === "graph" ? <WorkGraph project={project} /> : view === "people" ? <section className="card spaced"><SectionTitle title="Anggota yang terlibat" /><div className="work-people">{Array.from(new Set(own.flatMap(task => task.assignments.map(assignment => assignment.memberId)))).map(memberId => { const member = memberById(memberId); return member ? <Link className="work-person" key={memberId} href={`/tim/${memberId}`}><Person member={member} /><span className="muted small">{own.filter(task => task.assignments.some(assignment => assignment.memberId === memberId) && task.status !== "selesai").length} tugas aktif</span></Link> : null; })}{!own.some(task => task.assignments.length) && <p className="muted">Anggota akan muncul setelah tugas dibagikan.</p>}</div></section> : (view === "calendar" || view !== "list" && own.length > 0) ? <TaskViews tasks={own} view={view} /> : <section className="card spaced">
        <SectionTitle title="Tugas pekerjaan" subtitle={`${own.length} tugas`} />
        {!own.length ? <EmptyState icon={FolderPlus} title="Tambahkan tugas pertama" text="Tulis tugas yang perlu diselesaikan, lalu pilih orang yang sesuai." action={<Link className="button secondary" href={`/tugas/baru?proyek=${encodeURIComponent(id)}`}>Tulis tugas pertama</Link>} /> : <Paged items={own} unit="tugas">
          {(paged) => (
            <div className="table-scroll stack-table">
              <table>
                <thead>
                  <tr>
                    <th>Tugas</th>
                    <th>Prioritas</th>
                    <th>Status</th>
                    <th>Penanggung jawab</th>
                    <th className="numeric">Estimasi</th>
                    <th>Tenggat</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <Link href={`/tugas/${t.id}`}>
                          <strong>{t.title}</strong>
                        </Link>
                        <span className="table-sub mono">{t.id}</span>
                      </td>
                      <td data-label="Prioritas">
                        <PriorityBadge priority={t.priority} />
                      </td>
                      <td data-label="Status">
                        <StatusBadge status={t.status} />
                      </td>
                      <td data-label="Penanggung jawab">
                        {t.assignments.length ? (
                          t.assignments.map((a) => {
                            const m = memberById(a.memberId);
                            return m ? <Person key={m.id} member={m} /> : null;
                          })
                        ) : (
                          <span className="muted">Belum ada</span>
                        )}
                      </td>
                      <td data-label="Estimasi" className="numeric">
                        {hours(t.dna?.effortHours ?? t.assignments.reduce((s, a) => s + a.hours, 0))}
                      </td>
                      <td data-label="Tenggat">{shortDate(t.dueDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Paged>}
      </section>}
      {editing && (
        <ProjectFormModal
          title="Ubah pekerjaan"
          submitLabel="Simpan perubahan"
          today={today}
          initial={project}
          onClose={() => setEditing(false)}
          onSave={handleUpdate}
        />
      )}
      {removing && <ConfirmRemoval title="Hapus pekerjaan?" label="Hapus pekerjaan" busy={busy} disabled={own.length > 0} onClose={() => setRemoving(false)} onConfirm={() => void handleDelete()}>
        <p><strong>{project.name}</strong> akan dihapus dari daftar pekerjaan. Tindakan ini tidak dapat diurungkan.</p>
        {own.length > 0 && <p className="warn-text">Masih memiliki {own.length} tugas. Pindahkan tugas sebelum menghapus pekerjaan ini.</p>}
        {error && <p role="alert" className="crit-text">{error}</p>}
      </ConfirmRemoval>}
    </div>
  );
}
