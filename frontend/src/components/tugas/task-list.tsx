"use client";

import { Choice } from "@/components/hr/filter-combobox";
import { TaskViews } from "./task-views";
import { updateQuery } from "@/lib/hr/query";
import { WORK_STAGES, workStage } from "@/lib/demo/workflow";
import { Paged } from "@/components/ui/pager";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CalendarClock, CircleAlert, ClipboardCheck, Download, FileUp, Layers, Plus, Search, SearchX, ShieldAlert } from "lucide-react";
import { EmptyState, PageHeading, Person, PriorityBadge } from "@/components/app/parts";
import { Badge, Icon, Modal } from "@/components/ui";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { parseTaskCsv, TASK_CSV_HEADER, type ImportRow } from "@/lib/demo/import-tasks";
import { useDemo } from "@/lib/demo/store";
import { taskProgress } from "@/lib/task-presentation";
import { TASK_ACTIONS, needsTaskAction, taskDueFilter, taskInTab, taskListAction, sortTaskList, type TaskAction } from "@/lib/task-list";
import styles from "./task-list.module.css";
import { date, hours, shortDate } from "@/lib/format";

const STATUS_CHOICES = { semua: "Semua status penugasan", belum: "Belum dibagikan", menunggu: "Menunggu jawaban", berjalan: "Sudah ditetapkan", selesai: "Selesai", draf: "Draf" };
const TABS = { attention: "Perlu tindakan", active: "Semua aktif", done: "Selesai", all: "Semua tugas" };
const ACTION_ICONS = { unassigned: Layers, blocked: CircleAlert, review: ClipboardCheck, deadline: CalendarClock };

export function TaskList() {
  const { tasks, projects, departments = [], members, memberById, projectById, period, today, now } = useDemo();
  const params = useSearchParams();
  const status = params.get("status") ?? "semua";
  const tab = params.get("tab") ?? (status === "selesai" ? "done" : status === "draf" || status === "semua" && params.has("status") ? "all" : "active");
  const query = params.get("q") ?? "";
  const rawView = params.get("view");
  const view = rawView === "board" || rawView === "calendar" ? rawView : "list";
  const pic = params.get("pic") ?? "";
  const projectId = params.get("proyek") ?? "";
  const division = params.get("division") ?? "";
  const team = params.get("team") ?? "";
  const stage = params.get("stage") ?? "";
  const action = params.get("action") ?? "";
  const due = params.get("due") ?? "";
  const sort = params.get("sort") ?? "attention";
  const priority = params.get("priority") ?? "semua";
  const [importing, setImporting] = useState(false);
  const current = tasks.filter(t => !projectId || t.projectId === projectId);
  const shown = sortTaskList(current.filter(t =>
    taskInTab(t, tab) && (!action || needsTaskAction(t, action)) &&
    (!pic || t.assignments.some(a => a.memberId === pic)) &&
    (!division || (departments.length ? departments.find(h => h.id === t.departmentId)?.name === division : t.assignments.some(a => memberById(a.memberId)?.division === division))) &&
    (!team || t.assignments.some(a => memberById(a.memberId)?.team === team)) &&
    (!stage || ((t.status === "berjalan" || t.status === "selesai") && workStage(t) === stage)) && (status === "semua" || t.status === status) &&
    (priority === "semua" || t.priority === priority) && taskDueFilter(t, due, now, today) &&
    `${t.title} ${t.description} ${t.id} ${projectById(t.projectId)?.name ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())
  ), sort);
  const clearFilters = { sort: "", q: "", priority: "", status: "", pic: "", team: "", division: "", stage: "", due: "", action: "" };
  const extraFilters = !!(projectId || sort !== "attention" || pic || division || team || stage || due || status !== "semua" || priority !== "semua");
  const hasFilters = !!(extraFilters || query || projectId || action);
  const fallbackTab = current.some(t => taskInTab(t, "active")) ? "active" : "all";
  const createHref = projectId ? `/tugas/baru?proyek=${encodeURIComponent(projectId)}` : "/tugas/baru";
  const returnTo = "/tugas" + (params.toString() ? "?" + params.toString() : "");
  const taskHref = (id: string) => `/tugas/${id}?returnTo=${encodeURIComponent(returnTo)}`;
  const actionHref = (href: string) => { const [path, hash] = href.split("#"); return `${path}?returnTo=${encodeURIComponent(returnTo)}${hash ? "#" + hash : ""}`; };

  return <div className={`page-enter workspace-tasks ${styles.root}`}>
    <PageHeading title="Tugas" subtitle="Pantau tugas lintas pekerjaan dan tangani keputusan yang menunggu." actions={<>
      <details className="disclosure ux-options"><summary>Aksi lainnya</summary><div className="page-actions spaced">
        <button type="button" className="button secondary" onClick={() => setImporting(true)}><Icon icon={FileUp} />Impor tugas</button>
        <Link className="button secondary" href="/tugas/massal"><Icon icon={Layers} />Penugasan massal</Link>
        {[["list", "Daftar"], ["board", "Papan lintas pekerjaan"], ["calendar", "Kalender"]].map(([key, label]) => <button type="button" className="button secondary" key={key} aria-pressed={view === key} onClick={() => updateQuery({ view: key })}>{label}</button>)}
      </div></details>
      <Link className="button primary" href={projectId ? `/tugas/baru?proyek=${encodeURIComponent(projectId)}` : "/tugas/baru"}><Icon icon={Plus} />Buat tugas</Link>
    </>} />
    <section className={styles.decisions} aria-label="Keputusan yang menunggu">
      <div className={styles.decisionHeading}><h2>Perlu ditangani</h2><p className="small muted">{projectId ? projectById(projectId)?.name ?? "Pekerjaan terpilih" : "Seluruh pekerjaan"} · periode yang dilihat</p></div>
      <div className={styles.cards}>{Object.entries(TASK_ACTIONS).map(([key, label]) => {
        const count = current.filter(t => needsTaskAction(t, key)).length;
        return <button type="button" key={key} className={styles.decision} aria-pressed={action === key && tab === "attention"} onClick={() => {
          updateQuery({ ...clearFilters, tab: "attention", action: key, view: "list" }, true);
          if (window.matchMedia("(max-width: 767px)").matches) requestAnimationFrame(() => document.getElementById("task-results")?.scrollIntoView({ block: "start" }));
        }}>
          <span className={styles.decisionIcon}><Icon icon={ACTION_ICONS[key as TaskAction]} size={18} /></span>
          <span><span className={styles.decisionLabel}>{label}</span><strong>{count}</strong></span><ArrowRight size={16} aria-hidden="true" />
        </button>;
      })}</div>
    </section>
    <section className={`card ${styles.list}`} aria-label="Daftar tugas lintas pekerjaan">
      <div className={styles.listHeading}><div className={`toggle ${styles.tabs}`} role="group" aria-label="Kelompok tugas">{Object.entries(TABS).map(([key, label]) => <button type="button" key={key} aria-pressed={tab === key} className={tab === key ? "selected" : ""} onClick={() => updateQuery({ tab: key, status: "", stage: "", action: "" }, true)}>{label}</button>)}</div>

      </div>
      <div className={styles.filters}>
        <label className="search-field"><Icon icon={Search} size={16} /><span className="sr-only">Cari tugas</span><input value={query} onChange={e => updateQuery({ q: e.target.value })} placeholder="Cari tugas, ID, atau pekerjaan" /></label>


      </div>
      <details className={`disclosure ${styles.advanced}`} open={extraFilters}><summary>Filter lainnya{extraFilters ? " (aktif)" : ""}</summary><div className={styles.advancedGrid}>
        <Choice label="Pekerjaan" choices={{ "": "Semua pekerjaan", ...Object.fromEntries(projects.map(project => [project.id, project.name])) }} value={projectId} onChange={proyek => updateQuery({ proyek })} />
        <Choice label="Urutan" choices={{ attention: "Perlu tindakan dahulu", due: "Tenggat terdekat", priority: "Prioritas tertinggi" }} value={sort} onChange={sort => updateQuery({ sort })} />
        <Choice label="Penanggung jawab" choices={{ "": "Semua anggota", ...Object.fromEntries(members.map(member => [member.id, member.name])) }} value={pic} onChange={pic => updateQuery({ pic })} />
        <Choice label="Tenggat" choices={{ "": "Semua tenggat", overdue: "Tenggat terlewat", today: "Hari ini", week: "7 hari ke depan" }} value={due} onChange={due => updateQuery({ due })} />
        <Choice label="Prioritas" choices={{ semua: "Semua prioritas", tinggi: "Tinggi", normal: "Normal", rendah: "Rendah" }} value={priority} onChange={priority => updateQuery({ priority })} />
        <Choice label="Status penugasan" choices={STATUS_CHOICES} value={status} onChange={status => updateQuery({ status, tab: status === "selesai" ? "done" : status === "draf" ? "all" : tab === "done" && status !== "semua" ? "active" : tab, action: "", stage: "" })} />
        <Choice label="Progres" choices={{ "": "Semua progres", ...WORK_STAGES }} value={stage} onChange={stage => updateQuery({ stage })} />
        <Choice label="Divisi" choices={{ "": "Semua divisi", ...Object.fromEntries(departments.length ? departments.map(h => [h.name,h.name]) : members.filter(member => member.division).map(member => [member.division!, member.division!])) }} value={division} onChange={division => updateQuery({ division })} />
        <Choice label="Tim" choices={{ "": "Semua tim", ...Object.fromEntries(members.filter(member => member.team).map(member => [member.team!, member.team!])) }} value={team} onChange={team => updateQuery({ team })} />
      </div></details>
      <div id="task-results" className={styles.resultHeading}><h2 aria-live="polite">{action ? TASK_ACTIONS[action as TaskAction] ?? "Perlu tindakan" : TABS[tab as keyof typeof TABS] ?? "Semua aktif"}<span className="muted">{shown.length}</span></h2>{hasFilters && <button type="button" className="text-link" onClick={() => updateQuery({ ...clearFilters, proyek: "", tab: "active" })}>Hapus filter</button>}</div>
      {view !== "list" && <p className="small muted spaced">Tampilan {view === "board" ? "papan lintas pekerjaan" : "kalender"}. <button type="button" className="text-link" onClick={() => updateQuery({ view: "list" })}>Kembali ke daftar</button></p>}
      {view !== "list" ? <TaskViews tasks={shown} view={view} /> : shown.length ? <Paged key={params.toString()} items={shown} unit="tugas">{paged => <div className={styles.tableScroll}><table className={styles.table}>
        <thead><tr><th>Tugas</th><th>Progres</th><th>Penanggung jawab</th><th>Tenggat</th><th>Tindak lanjut</th></tr></thead>
        <tbody>{paged.map(t => {
          const assignees = t.assignments.map(a => memberById(a.memberId)).filter(m => m !== undefined);
          const progress = taskProgress(t), next = taskListAction(t);
          const overdue = taskDueFilter(t, "overdue", now, today);
          return <tr key={t.id}>
            <td className={styles.titleCell}><Link className={styles.taskTitle} href={taskHref(t.id)}>{t.title}</Link><span className={styles.meta}>{projectById(t.projectId)?.name ?? "Tugas mandiri"}</span><div className={styles.rowTags}><span className="mono">{t.id}</span>{t.priority === "tinggi" && <PriorityBadge priority={t.priority} />}</div></td>
            <td data-label="Progres"><Badge tone={progress.tone}>{progress.label}</Badge>{next.kind === "deadline" || next.kind === "hours" ? <span className={styles.meta}>{next.kind === "deadline" ? "Pengajuan tenggat menunggu" : "Tambahan jam menunggu"}</span> : <span className={styles.meta}>{t.status === "selesai" ? "Pekerjaan selesai" : `${t.status === "berjalan" ? "Sisa" : "Estimasi"} ${hours(t.status === "berjalan" ? t.remainingHours : t.dna?.effortHours ?? t.remainingHours)}`}</span>}</td>
            <td data-label="Penanggung jawab">{assignees.length ? <div className={styles.people}>{assignees.map(m => <Person key={m.id} member={m} />)}</div> : <span className="muted small">Belum ditetapkan</span>}</td>
            <td data-label="Tenggat" title={date(t.dueDate)}><strong className={overdue ? "crit-text" : ""}>{shortDate(t.dueDate)}</strong><span className={styles.meta}>{t.dueTime ?? "17:00"} WIB{overdue ? " · Terlewat" : ""}</span></td>
            <td className={styles.actionCell}><Link className={`button secondary ${styles.rowAction}`} href={actionHref(next.href)}>{next.label}<ArrowRight size={14} /></Link></td>
          </tr>;
        })}</tbody>
      </table></div>}</Paged> : <EmptyState icon={SearchX} title={!current.length ? "Belum ada tugas" : hasFilters ? "Tidak ada tugas yang cocok" : tab === "attention" ? "Tidak ada keputusan yang menunggu" : tab === "done" ? "Belum ada tugas selesai" : "Belum ada tugas pada daftar ini"} text={!current.length ? "Buat tugas pertama, periksa kebutuhannya, lalu tentukan penerimanya." : hasFilters ? "Ubah pencarian atau hapus filter untuk melihat tugas lainnya." : tab === "attention" ? "Kamu bisa melanjutkan memantau tugas aktif." : "Tugas akan muncul sesuai kelompok yang dipilih."} action={!current.length ? <Link className="button secondary" href={createHref}>Buat tugas pertama</Link> : <button className="button secondary" onClick={() => updateQuery({ ...clearFilters, proyek: "", tab: fallbackTab })}>{hasFilters ? "Hapus filter" : fallbackTab === "all" ? "Lihat semua tugas" : "Lihat tugas aktif"}</button>} />}
      <div className="table-footer"><span>{shown.length} tugas cocok · {period?.label ?? "periode yang dilihat"}</span><span>Diperbarui {now ? new Date(now).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }) : "09.15"} WIB</span></div>
    </section>
    {importing && <ImportTasks onClose={() => setImporting(false)} />}
  </div>;
}

/** Contoh CSV bertanggal relatif ke hari ini supaya tidak pernah "tenggat sudah lewat". */
const sample = (today: string) => {
  const at = (days: number) => new Date(Date.parse(today) + days * 86_400_000).toISOString().slice(0, 10);
  return `${TASK_CSV_HEADER}
Halaman riwayat angsuran,koperasi,${at(10)},16:00,normal,,,,Tampilkan riwayat angsuran per anggota dengan filter bulan dan ekspor PDF.
Pendampingan UAT klinik,klinik,${at(3)},15:00,normal,Jira klinik,gita@pantara.id,6,Sesi UAT bersama staf klinik yang dikelola di Jira klien.`;
};

function ImportTasks({ onClose }: { onClose: () => void }) {
  const { projects, members, tasks, today, now, dispatch } = useDemo();
  const [mode, setMode] = useState<"berkas" | "manual">("berkas");
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<ImportRow[] | null>(null);
  const valid = rows?.filter(r => r.task) ?? [];

  const readFile = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) return setError("Berkas harus berformat .csv.");
    setCsv(await f.text());
    setFileName(f.name);
    setError("");
  };
  const downloadTemplate = () => {
    const url = URL.createObjectURL(new Blob([sample(today)], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "template-impor-tugas.csv" });
    a.click();
    URL.revokeObjectURL(url);
  };
  const check = async () => {
    if (busy) return;
    if (!csv.trim()) return setError(mode === "berkas" ? "Pilih atau seret berkas CSV dulu." : "Isi data CSV dulu.");
    if (!csv.trim().toLowerCase().startsWith("judul,")) return setError(`Baris pertama harus header: ${TASK_CSV_HEADER}`);
    if (DATA_MODE === "api") {
      setBusy(true);
      setError("");
      try {
        const res = await api.tasks.importCsv({ csv, dryRun: true });
        setRows(res.rows);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal memeriksa data CSV.");
      } finally {
        setBusy(false);
      }
      return;
    }
    setRows(parseTaskCsv(csv, {
      projects, members, tasks, today, now: now || new Date().toISOString(),
      nextId: Math.max(140, ...tasks.map(t => Number(t.id.slice(4)) || 0)) + 1,
    }));
  };

  const commitImport = async () => {
    if (busy || !valid.length) return;
    if (DATA_MODE === "api") {
      setBusy(true);
      setError("");
      try {
        const res = await api.tasks.importCsv({ csv, dryRun: false });
        res.rows.forEach((r) => r.task && dispatch({ type: "upsertTask", task: r.task }));
        onClose();
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal mengimpor tugas.");
        setBusy(false);
      }
      return;
    }
    valid.forEach((r) => r.task && dispatch({ type: "createTask", task: r.task }));
    onClose();
  };

  return <Modal title="Impor tugas" onClose={onClose}>
    {rows === null ? <>
      <div className="import-template">
        <span>
          <strong>Template CSV</strong>
          <span className="small muted">Berisi header dan contoh baris, termasuk pekerjaan di luar PANTARA (isi dikelola_di, email penanggung jawab, dan jam).</span>
        </span>
        <button type="button" className="button secondary" onClick={downloadTemplate}><Icon icon={Download} size={16} />Unduh template</button>
      </div>
      <div className="toggle spaced" role="group" aria-label="Cara impor">
        {([["berkas", "Unggah berkas"], ["manual", "Isi manual"]] as const).map(([v, l]) =>
          <button key={v} type="button" className={mode === v ? "selected" : ""} aria-pressed={mode === v} onClick={() => { setMode(v); setError(""); }}>{l}</button>)}
      </div>
      {mode === "berkas" ? (
        <label
          className={`dropzone spaced${dragging ? " active" : ""}`}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); void readFile(e.dataTransfer.files[0]); }}
        >
          <Icon icon={FileUp} size={22} />
          <strong>{fileName || "Seret berkas CSV ke sini"}</strong>
          <span className="small muted">{fileName ? `${csv.trim().split(/\r?\n/).length - 1} baris data. Klik untuk mengganti berkas.` : "atau klik untuk memilih berkas .csv"}</span>
          <input className="sr-only" type="file" accept=".csv,text/csv" onChange={e => void readFile(e.target.files?.[0])} />
        </label>
      ) : (
        <label className="field spaced">
          <span className="field-label">Data CSV (baris pertama header)</span>
          <textarea className="mono" rows={7} value={csv} placeholder={TASK_CSV_HEADER} onChange={e => { setCsv(e.target.value); setFileName(""); setError(""); }} />
        </label>
      )}
      {error && <p className="field-error spaced" role="alert">{error}</p>}
    </> : <div>
      {rows.map(r => <div key={r.line} className="dna-row">
        <span><span className="mono">Baris {r.line}</span> · {r.task ? <>{r.task.title}{r.task.externalSource ? ` (eksternal, ${r.task.remainingHours} jam)` : ""}</> : <span className="warn-text with-icon"><Icon icon={ShieldAlert} size={13} />{r.error}</span>}</span>
        {r.task && <Badge tone="ok">Siap</Badge>}
      </div>)}
    </div>}
    <div className="dialog-actions">
      {rows === null
        ? <><button type="button" className="button secondary" onClick={onClose}>Batal</button><button type="button" className="button primary" disabled={busy} onClick={() => void check()}><Icon icon={FileUp} size={16} />{busy ? "Memeriksa..." : "Periksa data"}</button></>
        : <><button type="button" className="button secondary" disabled={busy} onClick={() => { setRows(null); setError(""); }}>Perbaiki data</button>
          <button type="button" className="button primary" disabled={busy || !valid.length} onClick={() => void commitImport()}>{busy ? "Mengimpor..." : `Impor ${valid.length} tugas`}</button></>}
    </div>
  </Modal>;
}
