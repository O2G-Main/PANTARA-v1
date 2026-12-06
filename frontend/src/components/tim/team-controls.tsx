"use client";
import { useState } from "react";
import { FolderPlus, UsersRound } from "lucide-react";
import { Modal, Icon } from "@/components/ui";
import { Person } from "@/components/app/parts";
import { useDemo } from "@/lib/demo/store";
import { api, DATA_MODE } from "@/lib/api";
import styles from "./team-controls.module.css";

export function TeamControls() {
  const { division, teams = [], members, dispatch } = useDemo();
  const [mode,setMode] = useState<"team" | "place" | null>(null);
  const [team,setTeam] = useState("");
  const [name,setName] = useState("");
  const [memberId,setMemberId] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [status,setStatus] = useState("");
  const ownTeams = teams.filter(t => t.division === division);
  const options = members.filter(m => m.access === "anggota" && m.isActive !== false && m.division === division && m.team !== team);
  const person = options.find(m => m.id === memberId);
  function open(next: "team" | "place") { setMode(next);setTeam("");setName("");setMemberId("");setError("");setStatus(""); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();if (busy) return;
    if (!division) {setError("HR belum menetapkan divisi Anda. Tutup dialog dan periksa kembali.");return;}
    setBusy(true);setError("");
    try {
      if (mode === "team") {
        const clean=name.trim();
        if (!clean || ownTeams.some(t=>t.name!==team && t.name.toLowerCase()===clean.toLowerCase())) throw new Error("Nama tim kosong atau sudah digunakan dalam divisi ini.");
        if (team && !ownTeams.some(t=>t.name===team)) throw new Error("Tim sudah berubah. Pilih kembali tim yang akan diubah.");
        const input={division,name:clean,previous:team || undefined};
        if (DATA_MODE === "api") await api.teams.save(input);
        dispatch({type:"saveTeam",...input});setStatus(team ? "Nama tim diperbarui." : "Tim berhasil dibuat.");
      } else {
        if (!person || !ownTeams.some(t => t.name === team)) throw new Error("Pilih tim dan anggota dari divisi Anda.");
        const input={division,team,ids:[person.id]};
        if (DATA_MODE === "api") await api.teams.placeMembers(input);
        dispatch({type:"placeMembers",...input});setStatus(`${person.name} ditempatkan di tim ${team}.`);
      }
      setMode(null);
    } catch(e) {setError(e instanceof Error ? e.message : "Perubahan belum tersimpan. Coba lagi.");}
    finally {setBusy(false);}
  }
  return <>
    <button type="button" className="button secondary" disabled={!division} onClick={()=>open("team")}><Icon icon={FolderPlus} />Kelola tim</button>
    <button type="button" className="button primary" disabled={!division || !ownTeams.length} onClick={()=>open("place")}><Icon icon={UsersRound} />Tambahkan ke tim</button>
    {status && <span className="small" role="status">{status}</span>}
    {mode && <Modal title={mode === "team" ? "Kelola tim" : "Tambahkan ke tim"} onClose={()=>{if(!busy)setMode(null);}}>
      <form className={styles.form} onSubmit={event=>void save(event)}>
        <p className={styles.context}>Divisi <strong>{division}</strong></p>
        <label className="field"><span className="field-label">{mode === "team" ? "Tim" : "Tim tujuan"}</span>
          <select className="select" aria-label={mode === "team" ? "Tim" : "Tim tujuan"} value={team} disabled={busy} onChange={e=>{setTeam(e.target.value);setName(e.target.value);setMemberId("");setError("");}} required={mode === "place"}>
            <option value="">{mode === "team" ? "Buat tim baru" : "Pilih tim"}</option>{ownTeams.map(t=><option key={t.name}>{t.name}</option>)}
          </select>
        </label>
        {mode === "team" ? <label className="field"><span className="field-label">Nama tim</span><input className="input" required maxLength={100} value={name} disabled={busy} onChange={e=>setName(e.target.value)} placeholder="Contoh: Pengembangan web" /></label>
          : <><label className="field"><span className="field-label">Anggota divisi {division}</span><select className="select" aria-label={`Anggota divisi ${division}`} value={memberId} required disabled={busy || !team} onChange={e=>setMemberId(e.target.value)}>
            <option value="">Pilih anggota</option>{options.map(m=><option value={m.id} key={m.id}>{m.name} · {m.team || "Belum masuk tim"}</option>)}
          </select></label>{person && <div className={styles.person}><Person member={person} /><span className="small muted">{person.team ? `Dari tim ${person.team}` : "Belum masuk tim"} → {team}</span></div>}</>}
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="dialog-actions"><button className="button secondary" type="button" disabled={busy} onClick={()=>setMode(null)}>Batal</button><button className="button primary" type="submit" disabled={busy || (mode === "team" ? !name.trim() || name.trim() === team : !person || !team)}>{busy ? "Menyimpan…" : mode === "team" ? team ? "Simpan nama tim" : "Buat tim" : "Tambahkan anggota"}</button></div>
      </form>
    </Modal>}
  </>;
}
