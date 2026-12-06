"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Building2, ChevronDown, Pencil, Plus, Users } from "lucide-react";
import { EmptyState, PageHeading, Person } from "@/components/app/parts";
import { AddDivisionMembers } from "@/components/hr/add-members";
import { DivisionManager } from "@/components/hr/division-manager";
import { HrSectionNav } from "@/components/hr/section-nav";
import { AvatarGroup } from "@/components/ui/avatar";
import { Icon, Modal } from "@/components/ui";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";

export default function HrTeams() {
  const { members, teams: savedTeams, divisions: savedDivisions, dispatch, loading, error: loadError } = useDemo();
  const divisionFilter = useSearchParams().get("division");
  const [memberDivision, setMemberDivision] = useState<string | null>(null);
  const [divisionAction, setDivisionAction] = useState<"members" | "edit" | null>(null);
  const [pickedDivision, setPickedDivision] = useState("");
  const [dialog, setDialog] = useState<"add" | "edit" | null>(null);
  const [previous, setPrevious] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const groups = new Map<string, typeof members>();

  for (const division of savedDivisions ?? []) groups.set(division, []);
  for (const member of members) {
    const division = member.division?.trim() || "";
    groups.set(division, [...(groups.get(division) ?? []), member]);
  }

  const shown = [...groups].filter(([division]) => divisionFilter === null || divisionFilter === division);

  const namedDivisions = [...groups.keys()].filter(Boolean);

  function actOnDivision(action: "members" | "edit", division: string) {
    if (action === "members") setMemberDivision(division);
    else openDialog(division);
  }

  function chooseDivision(action: "members" | "edit") {
    if (divisionFilter && namedDivisions.includes(divisionFilter)) {
      actOnDivision(action, divisionFilter);
    } else if (namedDivisions.length === 1) {
      actOnDivision(action, namedDivisions[0]);
    } else {
      setPickedDivision("");
      setDivisionAction(action);
    }
  }

  function openDialog(division?: string) {
    setPrevious(division ?? "");
    setName(division ?? "");
    setError("");
    setDialog(division ? "edit" : "add");
  }

  async function saveDivision(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Isi nama divisi.");
      return;
    }
    if ([...groups.keys()].some((item) => item !== previous && item.toLocaleLowerCase("id-ID") === trimmed.toLocaleLowerCase("id-ID"))) {
      setError("Nama divisi sudah digunakan.");
      return;
    }
    if (DATA_MODE === "api") {
      setBusy(true);
      setError("");
      try {
        if (dialog === "edit") {
          await api.hr.renameDivision(previous, trimmed);
        } else {
          await api.hr.createDivision(trimmed);
        }
        dispatch({ type: "saveDivision", name: trimmed, previous: dialog === "edit" ? previous : undefined });
        setDialog(null);
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal menyimpan divisi.");
      } finally {
        setBusy(false);
      }
      return;
    }
    dispatch({ type: "saveDivision", name: trimmed, previous: dialog === "edit" ? previous : undefined });
    setDialog(null);
  }

  return (
    <div className="page-enter">
      <PageHeading title="Tim & divisi" subtitle="Lihat anggota dan susunan tim di setiap divisi." actions={<>
        <button className="button primary" type="button" onClick={() => openDialog()}><Icon icon={Plus} />Tambah divisi</button>
        <button className="button secondary" type="button" disabled={!namedDivisions.length} onClick={() => chooseDivision("members")}><Icon icon={Plus} size={16} />Tambah anggota ke divisi</button>
        <button className="button secondary" type="button" disabled={!namedDivisions.length} onClick={() => chooseDivision("edit")}><Icon icon={Pencil} size={16} />Edit divisi</button>
      </>} />
      <HrSectionNav route="/hr/tim" />
      {divisionFilter !== null && <p className="spaced">Divisi · {divisionFilter || "Belum diisi"} · <Link className="text-link" href="/hr/tim">Hapus filter</Link></p>}
      {loadError && <p role="alert" className="decision-banner warn">{loadError}</p>}
      {loading && !shown.length ? <p className="card" role="status">Memuat tim &amp; divisi…</p> : !shown.length ? (
        <section className="card"><EmptyState icon={Building2} title={divisionFilter === null ? "Belum ada divisi" : "Divisi tidak ditemukan"} text={divisionFilter === null ? "Tambahkan divisi untuk menyusun anggota." : "Hapus filter untuk melihat semua divisi."} /></section>
      ) : (
        <div className="hr-divisions">
          {shown.map(([division, people]) => {
            const teams = new Map<string, typeof members>();
            for (const team of savedTeams ?? []) if (team.division===division) teams.set(team.name, []);
            for (const person of people) {
              const team = person.team?.trim() || "Tim belum diisi";
              teams.set(team, [...(teams.get(team) ?? []), person]);
            }
            return (
              <details className="card hr-building" key={division} open={divisionFilter === division || undefined}>
                <summary className="hr-building-summary">
                  <span className="hr-building-icon"><Icon icon={Building2} size={26} /></span>
                  <span className="hr-building-heading"><strong>{division || "Divisi belum diisi"}</strong><span>{teams.size} tim · {people.length} anggota</span></span>
                  <AvatarGroup size={36} limit={4} members={people.map((person) => ({ username: person.name, src: person.photo, initials: person.initials }))} />
                  <Icon icon={ChevronDown} size={18} className="hr-building-chevron" />
                </summary>
                <div className="hr-building-content">
                  {division && <DivisionManager division={division} />}
                  {!people.length && <p className="muted hr-team">Belum ada anggota. Tambahkan divisi pada profil anggota untuk menempatkannya di sini.</p>}
                  {[...teams].map(([team, teamMembers]) => (
                    <section className="hr-team" key={team}>
                      <div className="hr-team-heading"><span><Icon icon={Users} size={16} /> <strong>{team}</strong></span><span className="muted">{teamMembers.length} anggota</span></div>
                      {teamMembers.map((person) => <div className="hr-team-member" key={person.id}><Person member={person} /><span className="muted">{person.availableHours === null ? "Ketersediaan belum diisi" : `${person.availableHours} jam tersedia`}</span></div>)}
                    </section>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
      )}
      {divisionAction && <Modal title={divisionAction === "members" ? "Tambah anggota ke divisi" : "Edit divisi"} onClose={() => setDivisionAction(null)}>
        <form className="hr-follow-up-form" onSubmit={event => {
          event.preventDefault();
          if (!namedDivisions.includes(pickedDivision)) return;
          actOnDivision(divisionAction, pickedDivision);
          setDivisionAction(null);
        }}>
          <label className="field"><span className="field-label">Divisi</span>
            <select className="input" required value={pickedDivision} onChange={event => setPickedDivision(event.target.value)}>
              <option value="">Pilih divisi</option>
              {namedDivisions.map(division => <option key={division}>{division}</option>)}
            </select>
          </label>
          <button className="button primary" type="submit" disabled={!pickedDivision}>Lanjut</button>
        </form>
      </Modal>}
      {memberDivision && <AddDivisionMembers division={memberDivision} onClose={() => setMemberDivision(null)} />}
      {dialog && <Modal title={dialog === "add" ? "Tambah divisi" : "Edit divisi"} onClose={() => setDialog(null)}>
        <form onSubmit={(e) => void saveDivision(e)}>
          <label className="field"><span className="field-label">Nama divisi</span><input className="input" autoFocus maxLength={100} value={name} onChange={(event) => { setName(event.target.value); setError(""); }} aria-invalid={!!error} aria-describedby={error ? "division-error" : undefined} /></label>
          {dialog === "edit" && <p className="muted spaced">Nama divisi pada profil anggota akan ikut diperbarui.</p>}
          {error && <p id="division-error" role="alert" className="field-error spaced">{error}</p>}
          <div className="dialog-actions"><button className="button secondary" type="button" onClick={() => setDialog(null)}>Batal</button><button className="button primary" type="submit" disabled={busy}>{busy ? "Menyimpan..." : "Simpan divisi"}</button></div>
        </form>
      </Modal>}
    </div>
  );
}
