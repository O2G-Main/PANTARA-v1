"use client";

import { Paged } from "@/components/ui/pager";
import { useState } from "react";
import Link from "next/link";
import styles from "./competencies.module.css";
import { ArrowRight, CircleAlert, Plus, Search, Trash2 } from "lucide-react";
import { PageHeading } from "@/components/app/parts";
import { ConfirmRemoval, Icon, Modal } from "@/components/ui";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import { competencyUsage } from "@/lib/engine/skills";
import { CompetencyRow } from "./competency-row";
import type { Competency } from "@/lib/demo/types";

const DEFAULT_CATEGORIES = ["Operasional", "Administrasi", "Komunikasi", "Pemasaran", "Desain", "Data", "Dokumentasi"];

/** P30: katalog kompetensi tim. */
export function Competencies() {
  const { competencies, members, tasks, dispatch } = useDemo();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [removing, setRemoving] = useState<Competency | null>(null);
  const [editing, setEditing] = useState<Competency | "new" | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Operasional");
  const [error, setError] = useState("");
  const [rowError, setRowError] = useState("");
  const [busy, setBusy] = useState(false);

  const categories = [...new Set([...DEFAULT_CATEGORIES, ...competencies.map((c) => c.category)])];
  const filterCategories = [...new Set(competencies.map(c => c.category))].sort((a, b) => a.localeCompare(b, "id"));
  const shown = competencies.filter(c => (!categoryFilter || c.category === categoryFilter) && `${c.name} ${c.category}`.toLocaleLowerCase("id").includes(query.trim().toLocaleLowerCase("id"))).sort((a, b) => a.name.localeCompare(b.name, "id"));
  const isUsed = (id: string) => !competencyUsage(id, members, tasks).canDelete;

  const openNew = () => {
    setName("");
    setCategory(categories[0] ?? "Operasional");
    setError("");
    setEditing("new");
  };

  const openEdit = (c: Competency) => {
    setName(c.name);
    setCategory(c.category);
    setError("");
    setEditing(c);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !editing) return;
    if (name.trim().length < 2) return setError("Tulis nama keahlian.");
    const trimmedName = name.trim();

    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        if (editing === "new") {
          const res = await api.competencies.create({ name: trimmedName, category });
          dispatch({ type: "upsertCompetency", competency: res.competency });
        } else {
          const res = await api.competencies.update(editing.id, { name: trimmedName, category });
          dispatch({ type: "upsertCompetency", competency: res.competency });
        }
        setEditing(null);
        setName("");
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal menyimpan keahlian.");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (editing === "new") {
      const id = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      if (competencies.some((c) => c.id === id)) return setError("Keahlian ini sudah ada di daftar.");
      dispatch({ type: "addCompetency", competency: { id, name: trimmedName, category } });
    } else {
      dispatch({ type: "upsertCompetency", competency: { ...editing, name: trimmedName, category } });
    }
    setEditing(null);
    setName("");
  };

  const handleDelete = async (id: string) => {
    if (busy || isUsed(id)) return;
    setRowError("");
    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        await api.competencies.delete(id);
        dispatch({ type: "removeCompetency", id });
        setRemoving(null);
      } catch (err) {
        setRowError(err instanceof ApiError ? err.message : "Gagal menghapus keahlian.");
      } finally {
        setBusy(false);
      }
      return;
    }
    dispatch({ type: "removeCompetency", id });
    setRemoving(null);
  };

  return (
    <div className={`page-enter ${styles.root}`}>
      <PageHeading title="Daftar keahlian" subtitle="Lihat keahlian yang dimiliki tim dan dibutuhkan tugas."
        actions={<button className="button primary" onClick={openNew}><Icon icon={Plus} />Tambah keahlian</button>} />
      <div className={styles.intro}>
        <p>Tambahkan keahlian seperti administrasi dokumen, koordinasi kegiatan, atau desain.</p>
        <Link className="text-link" href="/tim/keahlian">Lihat peta keahlian<Icon icon={ArrowRight} size={16} /></Link>
      </div>
      {rowError && <div className="decision-banner warn" role="alert"><Icon icon={CircleAlert} /><span><strong>Belum berhasil</strong><span>{rowError}</span></span></div>}
      <section className="card" aria-label="Daftar keahlian tim">
        <div className={`toolbar ${styles.toolbar}`}>
          <label className="search-field"><Icon icon={Search} size={16} /><span className="sr-only">Cari keahlian</span><input value={query} onChange={e => { setQuery(e.target.value); }} placeholder="Cari nama keahlian" /></label>
          <label className="filter-select"><span className="sr-only">Filter kategori</span><select aria-label="Filter kategori" value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); }}><option value="">Semua kategori</option>{filterCategories.map(value => <option key={value}>{value}</option>)}</select></label>
          <span className="small muted" role="status">{shown.length} keahlian</span>
        </div>
        {shown.length ? <Paged key={`${query}:${categoryFilter}`} items={shown} unit="keahlian">
          {(paged) => <div className={`table-scroll stack-table ${styles.table}`} role="region" aria-label="Keahlian dan penggunaannya" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Keahlian</th><th scope="col">Kategori</th><th scope="col">Anggota yang memiliki</th><th scope="col">Dibutuhkan tugas aktif</th><th scope="col" className="numeric">Pengaturan</th></tr></thead>
              <tbody>{paged.map(c => <CompetencyRow key={c.id} competency={c} usage={competencyUsage(c.id, members, tasks)} onEdit={() => openEdit(c)} onDelete={() => { setRowError(""); setRemoving(c); }} />)}</tbody>
            </table>
          </div>}
        </Paged> : <div className={styles.empty}><h2>{competencies.length ? "Tidak ada keahlian yang cocok" : "Belum ada keahlian"}</h2><p>{competencies.length ? "Coba nama lain atau tampilkan semua kategori." : "Tambahkan keahlian yang dibutuhkan tim untuk mulai mencocokkan anggota dengan tugas."}</p>{competencies.length ? <button type="button" className="button secondary" onClick={() => { setQuery(""); setCategoryFilter(""); }}>Hapus pencarian dan filter</button> : <button type="button" className="button primary" onClick={openNew}>Tambah keahlian</button>}</div>}
      </section>
      {editing && (
        <Modal title={editing === "new" ? "Tambah keahlian" : `Ubah ${editing.name}`} onClose={() => setEditing(null)}>
          <form noValidate onSubmit={(e) => void handleSave(e)}>
            <div className="form-grid">
              <label className="field">
                <span className="field-label">Nama keahlian</span>
                <input
                  className="input"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError("");
                  }}
                  placeholder="Contoh: Administrasi dokumen"
                />
              </label>
              <label className="field">
                <span className="field-label">Kategori</span>
                <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {error && (
              <p className="field-error spaced" role="alert">
                {error}
              </p>
            )}
            {editing !== "new" && <div className={styles.removal}><button type="button" className="text-link" disabled={busy || isUsed(editing.id)} onClick={() => { setRemoving(editing); setEditing(null); setRowError(""); }}><Trash2 size={14} aria-hidden="true" />Hapus keahlian</button>{isUsed(editing.id) && <p>Keahlian ini masih tercatat pada profil atau tugas, sehingga tidak dapat dihapus.</p>}</div>}
            <div className="dialog-actions">
              <button type="button" className="button secondary" onClick={() => setEditing(null)}>
                Batal
              </button>
              <button type="submit" className="button primary" disabled={busy}>
                {busy ? "Menyimpan..." : editing === "new" ? "Tambah" : "Simpan"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {removing && <ConfirmRemoval title={`Hapus ${removing.name}?`} label="Hapus keahlian" busy={busy} disabled={isUsed(removing.id)} onClose={() => setRemoving(null)} onConfirm={() => void handleDelete(removing.id)}><p>Keahlian ini akan dihapus dari daftar pilihan untuk profil anggota dan kebutuhan tugas.</p>{rowError && <p className="field-error" role="alert">{rowError}</p>}</ConfirmRemoval>}
    </div>
  );
}
