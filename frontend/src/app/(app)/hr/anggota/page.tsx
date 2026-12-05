"use client";

import { Choice, employmentChoices } from "@/components/hr/filter-combobox";
import { HrSectionNav } from "@/components/hr/section-nav";
import { useSearchParams } from "next/navigation";
import { gaps, missing } from "@/lib/hr/overview";
import { updateQuery } from "@/lib/hr/query";
import { useState } from "react";
import { FileSpreadsheet, Plus, Search, Upload } from "lucide-react";
import { EmptyState, PageHeading, Person } from "@/components/app/parts";
import { Icon, Modal } from "@/components/ui";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import type { Member } from "@/lib/demo/types";

export default function HrMembers() {
  const { members, hrSettings, dispatch, loading, error: loadError } = useDemo();
  const params = useSearchParams();
  const gap = params.get("gap") ?? "";
  const gapLabel = gap === "any" ? "Profil belum lengkap" : Object.hasOwn(gaps, gap) ? gaps[gap as keyof typeof gaps] : "";
  const query = params.get("q") ?? "";
  const setQuery = (q: string) => updateQuery({ q });
  const [editing, setEditing] = useState<Member | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const filter = params.get("jenis") || "semua";
  const setFilter = (jenis: string) => updateQuery({ jenis: jenis === "semua" ? "" : jenis });
  const filtered = Boolean(gapLabel || query || filter !== "semua");
  const clearFilters = () => updateQuery({ gap: "", q: "", jenis: "" });
  const [importOpen, setImportOpen] = useState(false);
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const shown = members.filter((member) => {
    const matches = [member.name, member.role, member.team, member.division].join(" ").toLowerCase().includes(query.toLowerCase());
    return missing(member, gap) && matches && (filter === "semua" || (member.employmentType ?? "karyawan") === filter);
  });

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || busy) return;
    if (!editing.name.trim() || !/^\S+@\S+\.\S+$/.test(editing.email) || !editing.role.trim()) {
      setError("Isi nama, jabatan, dan email yang valid.");
      return;
    }
    if (members.some((member) => member.id !== editing.id && member.email.toLowerCase() === editing.email.toLowerCase())) {
      setError("Email sudah digunakan anggota lain.");
      return;
    }
    const workHours = editing.workHoursOverride ?? hrSettings?.weeklyHours ?? 40;
    const reserveHours = editing.reserveHoursOverride ?? hrSettings?.reserveHours ?? 0;
    if (editing.employmentType !== "freelancer" && reserveHours > workHours) {
      setError("Cadangan tidak boleh melebihi jam kerja.");
      return;
    }
    const name = editing.name.trim();
    const email = editing.email.trim().toLowerCase();
    const role = editing.role.trim();
    if (DATA_MODE === "api") {
      setBusy(true);
      setError("");
      try {
        if (isNew) {
          const res = await api.members.create({
            name,
            email,
            role,
            access: "anggota",
            employmentType: editing.employmentType ?? "karyawan",
            team: editing.team?.trim() ?? "",
            division: editing.division?.trim() ?? "",
            weeklyLimit: editing.weeklyLimit,
            workHoursOverride: editing.workHoursOverride,
            reserveHoursOverride: editing.reserveHoursOverride,
            availableHours: editing.availableHours,
          });
          dispatch({ type: "upsertMember", member: res.member });
          setMessage(
            res.inviteToken
              ? `${res.member.name} ditambahkan. Tautan undangan lokal: /undangan/${res.inviteToken}`
              : `${res.member.name} ditambahkan ke organisasi.`,
          );
        } else {
          const res = await api.members.update(editing.id, {
            name,
            email,
            role,
            employmentType: editing.employmentType ?? "karyawan",
            team: editing.team?.trim() ?? "",
            division: editing.division?.trim() ?? "",
            weeklyLimit: editing.weeklyLimit,
            workHoursOverride: editing.workHoursOverride ?? null,
            reserveHoursOverride: editing.reserveHoursOverride ?? null,
            availableHours: editing.availableHours ?? null,
          });
          dispatch({ type: "upsertMember", member: res.member });
          setMessage(`${res.member.name} diperbarui. Perubahan digunakan bersama pada direktori Manager.`);
        }
        setEditing(null);
        setIsNew(false);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal menyimpan profil anggota.");
      } finally {
        setBusy(false);
      }
      return;
    }
    dispatch({ type: "upsertMember", member: { ...editing, name, email, role, initials: name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() } });
    setMessage(`${name} ${isNew ? "ditambahkan" : "diperbarui"}. Data tersimpan di direktori yang digunakan Manager untuk penugasan.`);
    setEditing(null);
    setIsNew(false);
  }

  async function loadCsv(file: File) {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Pilih file berformat CSV.");
      return;
    }
    try {
      const text = await file.text();
      setCsv(text);
      setFileName(file.name);
      setError("");
    } catch {
      setError("File tidak dapat dibaca. Coba pilih ulang file.");
    }
  }

  async function importMembers() {
    if (busy) return;
    if (DATA_MODE === "api") {
      setBusy(true);
      setError("");
      try {
        const res = await api.members.importCsv({ csv, dryRun: false });
        const failed = res.rows.find((row) => row.error);
        const imported = res.rows.filter((row): row is { line: number; member: Member } => Boolean(row.member));
        imported.forEach((row) => dispatch({ type: "upsertMember", member: row.member }));
        if (failed && imported.length === 0) {
          setError(`Baris ${failed.line}: ${failed.error}`);
          return;
        }
        setMessage(
          failed
            ? `${imported.length} anggota diimpor; baris ${failed.line} gagal (${failed.error}).`
            : `${imported.length} anggota berhasil diimpor.`,
        );
        setImportOpen(false);
        setCsv("");
        setFileName("");
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal mengimpor data anggota.");
      } finally {
        setBusy(false);
      }
      return;
    }
    const lines = csv.trim().split(/\r?\n/);
    if (lines.shift()?.trim().toLowerCase() !== "nama,email,jabatan,jenis,tim,divisi,jam") {
      setError("Header harus: nama,email,jabatan,jenis,tim,divisi,jam.");
      return;
    }
    const emails = new Set(members.map((member) => member.email.toLowerCase()));
    const imported: Member[] = [];
    for (const [index, line] of lines.entries()) {
      const fields = line.split(",").map((field) => field.trim());
      const [name, email, role, employmentType, team, division, hours] = fields;
      if (fields.length !== 7 || !name || !role || !/^\S+@\S+\.\S+$/.test(email) || !["karyawan", "freelancer"].includes(employmentType) || !hours || !Number.isFinite(Number(hours)) || Number(hours) < 0 || Number(hours) > 168 || emails.has(email.toLowerCase())) {
        setError(`Periksa baris ${index + 2}. Pastikan kolom lengkap, jam valid, dan email belum digunakan.`);
        return;
      }
      emails.add(email.toLowerCase());
      imported.push({ id: crypto.randomUUID(), name, email: email.toLowerCase(), role, employmentType: employmentType as "karyawan" | "freelancer", team, division, weeklyLimit: Number(hours), initials: name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase(), availableHours: null, leaveDates: [], competencies: [], prefers: [], avoids: [], access: "anggota" });
    }
    if (!imported.length) {
      setError("Tambahkan setidaknya satu baris anggota.");
      return;
    }
    imported.forEach((member) => dispatch({ type: "upsertMember", member }));
    setMessage(`${imported.length} anggota berhasil diimpor.`);
    setImportOpen(false);
    setCsv("");
    setFileName("");
    setError("");
  }

  function add() {
    setError("");
    setIsNew(true);
    setEditing({ id: crypto.randomUUID(), name: "", initials: "", email: "", role: "", employmentType: "karyawan", team: "", division: "", availableHours: null, weeklyLimit: 40, leaveDates: [], competencies: [], prefers: [], avoids: [], access: "anggota" });
  }

  return <div className="page-enter">
    <PageHeading title="Anggota" subtitle="Daftarkan karyawan dan freelance, lalu kelola jabatan, tim, dan jam kerja. Data ini digunakan Manager untuk penugasan." actions={<><button className="button secondary" onClick={() => { setError(""); setImportOpen(true); }}>Impor anggota</button><button className="button primary" onClick={add}><Icon icon={Plus} />Tambah anggota</button></>} />
    <HrSectionNav route="/hr/anggota" />
    {loadError && <p className="decision-banner warn" role="alert">{loadError}</p>}
    {message && <p role="status">{message}</p>}
    <section className="card">
      <div className="toolbar">
        <label className="search-field"><Icon icon={Search} size={16} /><span className="sr-only">Cari anggota</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nama, jabatan, tim, atau divisi" /></label>
        <Choice label="Jenis hubungan kerja" choices={{ semua: "Semua jenis", ...employmentChoices }} value={filter} onChange={setFilter} />
        {filtered && <button className="text-link" type="button" onClick={clearFilters}>Hapus filter</button>}
      </div>
      {gapLabel && <p className="small muted spaced">Filter aktif · {gapLabel}</p>}
      {shown.length > 0 && <div className="table-scroll stack-table spaced"><table><thead><tr><th>Anggota</th><th>Jenis</th><th>Tim</th><th>Divisi</th><th>Jam kerja</th><th>Aksi</th></tr></thead><tbody>
        {shown.map((member) => <tr key={member.id}><td><Person member={member} /></td><td data-label="Jenis">{member.employmentType === "freelancer" ? "Freelancer" : "Karyawan"}</td><td data-label="Tim">{member.team || "Belum diisi"}</td><td data-label="Divisi">{member.division || "Belum diisi"}</td><td data-label="Jam kerja">{member.weeklyLimit} jam/minggu</td><td><button className="button secondary" onClick={() => { setError(""); setIsNew(false); setEditing(member); }}>Ubah profil</button></td></tr>)}
      </tbody></table></div>}
      {loading && !shown.length ? <p role="status" className="spaced">Memuat anggota…</p> : !shown.length && (
        <EmptyState icon={Search} title={filtered ? "Tidak ada anggota yang cocok" : "Belum ada anggota"}
          text={filtered ? "Ubah pencarian atau hapus filter untuk melihat anggota lain." : "Tambahkan anggota pertama atau impor daftar anggota."} />
      )}
    </section>
    {importOpen && <Modal title="Impor anggota" onClose={() => setImportOpen(false)}>
      <div className="hr-import">
        <p className="muted">Tambahkan beberapa anggota sekaligus menggunakan file CSV.</p>
        <label className={`hr-cv-upload${dragging ? " is-dragging" : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={(event) => { event.preventDefault(); setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); const file = event.dataTransfer.files[0]; if (file) void loadCsv(file); }}>
          <span className="hr-cv-icon"><Icon icon={Upload} size={21} /></span>
          <strong>{fileName || "Tarik file CSV ke sini"}</strong>
          <span className="muted">{fileName ? "File siap diperiksa dan diedit di bawah." : "Pilih file CSV berisi data anggota."}</span>
          <span className="hr-cv-button">{fileName ? "Ganti file" : "Pilih file"}</span>
          <input className="hr-cv-input" type="file" accept=".csv,text/csv" onChange={(event) => { const file = event.target.files?.[0]; if (file) void loadCsv(file); event.target.value = ""; }} />
        </label>
        <div className="hr-import-guide"><Icon icon={FileSpreadsheet} size={18} /><div><strong>Format file</strong><p className="muted">Kolom: nama, email, jabatan, jenis, tim, divisi, jam. Jenis diisi karyawan atau freelancer. Hindari koma di dalam isi kolom.</p><a className="inline-link" href={"data:text/csv;charset=utf-8," + encodeURIComponent("nama,email,jabatan,jenis,tim,divisi,jam\nSari,sari@example.com,Analis,karyawan,Operasional,Umum,40\n")} download="template-anggota.csv">Unduh template CSV</a></div></div>
        <label className="field"><span className="field-label">Data CSV</span><textarea className="input" rows={5} value={csv} onChange={(event) => { setCsv(event.target.value); setError(""); }} placeholder={"nama,email,jabatan,jenis,tim,divisi,jam\nSari,sari@example.com,Analis,karyawan,Operasional,Umum,40"} /><span className="field-hint">Data dapat ditempel atau diedit sebelum diimpor.</span></label>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="hr-import-actions"><button className="button secondary" type="button" onClick={() => setImportOpen(false)}>Batal</button><button className="button primary" type="button" onClick={() => void importMembers()} disabled={busy || !csv.trim()}>{busy ? "Mengimpor..." : "Impor anggota"}</button></div>
      </div>
    </Modal>}
    {editing && <Modal title={isNew ? "Daftarkan anggota" : "Ubah data anggota"} onClose={() => { setEditing(null); setIsNew(false); }}><form onSubmit={(e) => void save(e)} className="form-grid">
      <p className="muted full">Data tersimpan akan tersedia pada halaman Tim Manager. Ketersediaan dan keahlian dipakai untuk menilai kecocokan tugas.</p>
      {([["name", "Nama lengkap"], ["email", "Email"], ["role", "Jabatan"], ["team", "Tim"], ["division", "Divisi"]] as const).map(([key, label]) => <label className="field full" key={key}><span className="field-label">{label}</span><input className="input" value={editing[key] ?? ""} onChange={(event) => setEditing({ ...editing, [key]: event.target.value })} /></label>)}
      <Choice label="Jenis hubungan kerja" choices={employmentChoices} value={editing.employmentType ?? "karyawan"} onChange={value => setEditing({ ...editing, employmentType: value as "karyawan" | "freelancer" })} />
      {editing.employmentType === "freelancer" ? <>
        <label className="field"><span className="field-label">Jam disepakati per minggu</span><input className="input" type="number" min="0" max="168" required value={editing.weeklyLimit} onChange={(event) => setEditing({ ...editing, weeklyLimit: Number(event.target.value) })} /></label>
        <label className="field"><span className="field-label">Ketersediaan periode aktif</span><input className="input" type="number" min="0" max="168" value={editing.availableHours ?? ""} onChange={(event) => setEditing({ ...editing, availableHours: event.target.value === "" ? null : Number(event.target.value) })} /></label>
      </> : <>
        <label className="field"><span className="field-label">Jam kerja khusus (opsional)</span><input className="input" type="number" min="0" max="168" placeholder={String(hrSettings?.weeklyHours ?? 40)} value={editing.workHoursOverride ?? ""} onChange={(event) => setEditing({ ...editing, workHoursOverride: event.target.value === "" ? undefined : Number(event.target.value) })} /></label>
        <label className="field"><span className="field-label">Cadangan khusus (opsional)</span><input className="input" type="number" min="0" max="168" placeholder={String(hrSettings?.reserveHours ?? 0)} value={editing.reserveHoursOverride ?? ""} onChange={(event) => setEditing({ ...editing, reserveHoursOverride: event.target.value === "" ? undefined : Number(event.target.value) })} /></label>
        <p className="muted full">Jam reguler {editing.workHoursOverride ?? hrSettings?.weeklyHours ?? 40} · Cadangan {editing.reserveHoursOverride ?? hrSettings?.reserveHours ?? 0} · Dapat direncanakan {Math.max(0, (editing.workHoursOverride ?? hrSettings?.weeklyHours ?? 40) - (editing.reserveHoursOverride ?? hrSettings?.reserveHours ?? 0))} jam per minggu.</p>
      </>}
      {error && <p className="full field-error" role="alert">{error}</p>}
      <div className="form-actions full"><button className="button secondary" type="button" onClick={() => { setEditing(null); setIsNew(false); }}>Batal</button><button className="button primary" type="submit" disabled={busy}>{busy ? "Menyimpan..." : isNew ? "Daftarkan anggota" : "Simpan perubahan"}</button></div>
    </form></Modal>}
  </div>;
}
