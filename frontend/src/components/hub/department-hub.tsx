"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Account } from "@/lib/session";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import { hubEmail, isDivisionMember, participates, sortBoard } from "@/lib/demo/departments";
import { hubActivity } from "@/lib/demo/hub";
import { Choice } from "@/components/hr/filter-combobox";
import { Modal } from "@/components/ui";
import { PageHeading } from "@/components/app/parts";
import { Announcements } from "./announcements";
import { Kanban } from "@/components/tugas/kanban";
import { updateQuery } from "@/lib/hr/query";

export function DepartmentHub({ account }: { account: Account }) {
  const { departments = [], hubDirectory = [], members, decisions, tasks, dispatch } = useDemo();
  const params = useSearchParams();
  const [manage, setManage] = useState("");
  const [participantSearch, setParticipantSearch] = useState("");
  const [guestBusy, setGuestBusy] = useState(false);
  const [guestError, setGuestError] = useState("");
  const [limit, setLimit] = useState(10);
  const hubs = departments.filter(h => participates(account, h, members));
  const selected = hubs.find(h => h.id === params.get("dept")) ?? hubs[0];
  const editing = departments.find(h => h.id === manage);
  const manager = account.role === "manager";
  const canManage = account.role === "manager" || account.role === "hr";
  const activeTab = selected ? params.get("tab") ?? "board" : "news";
  const scoped = selected ? tasks.filter(task => task.departmentId === selected.id) : [];
  const query = params.get("q") ?? "";
  const pic = params.get("pic") ?? "";
  const priority = params.get("priority") ?? "";
  const sort = params.get("sort") ?? "due";
  const cards = sortBoard(scoped.filter(t => t.title.toLowerCase().includes(query.trim().toLowerCase()) && (!pic || t.assignments.some(a => a.memberId === pic)) && (!priority || t.priority === priority)), sort);
  const kind = params.get("kind") ?? "";
  const events = activeTab === "activity" ? hubActivity(account, scoped, decisions).filter(e => !kind || kind === e.kind) : [];
  const directory = new Map(members.map(m => [hubEmail(m.email), m.name]));
  for (const entry of hubDirectory) {
    directory.set(hubEmail(entry.email), entry.name);
  }
  if (DATA_MODE === "mock") {
    for (const [email, name] of [["hr@pantara.id","Nadia Putri (HR)"],["manager@pantara.id","Krisna Panca (Manager)"]]) directory.set(email, name);
  }
  directory.set(hubEmail(account.email), account.name);
  const participants = [...directory].filter(([email]) => selected && (selected.guests.includes(email) || isDivisionMember(email, selected.name, members)));
  return <div className="page-enter workspace-tasks">
    <PageHeading title="Collaboration Hub" subtitle={selected?.name ?? "Pengumuman organisasi"} actions={<>
      {manager && <Link className="button primary" href={"/tugas/baru" + (selected ? "?dept=" + encodeURIComponent(selected.id) : "")}>Buat tugas</Link>}
      {account.role === "hr" && <Link className="button secondary" href="/hr/inbox">Inbox HR</Link>}
      <Link className="button secondary" href={account.home}>{manager ? "Dashboard" : account.role === "hr" ? "Ringkasan HR" : "Kerja saya"}</Link>
    </>} />
    <section className="card"><div className="toolbar">
      {hubs.length > 1 && <Choice label="Hub departemen" value={selected!.id} choices={Object.fromEntries(hubs.map(h => [h.id,h.name]))} onChange={dept => { setLimit(10); updateQuery({ dept, q:"", pic:"", priority:"" }); }} />}
      {selected && <div className="hub-participant-summary" aria-label="Peserta Hub">{participants.slice(0,4).map(([email,name]) => <span className="hub-avatar" title={name} key={email}>{name.split(" ").slice(0,2).map(n => n[0]).join("")}</span>)}<span>{participants.length} peserta</span></div>}
      {canManage && departments.length > 0 && <button className="button secondary" onClick={() => setManage(selected?.id ?? departments[0].id)}>Kelola peserta</button>}
      {!selected && <p className="muted">Kamu belum bergabung di Hub departemen.</p>}
      {account.role === "hr" && !departments.length && <Link href="/hr/tim">Tambah divisi</Link>}
    </div>
    {selected && <div className="toggle spaced" role="group" aria-label="Tampilan Hub">{Object.entries({board:"Papan",activity:"Aktivitas",news:"Pengumuman"}).map(([key,label]) => <button key={key} aria-pressed={key === activeTab} className={key === activeTab ? "selected" : ""} onClick={() => updateQuery({tab:key})}>{label}</button>)}</div>}
    </section>
    {activeTab === "news" && <Announcements account={account} />}
    {activeTab === "board" && selected && <><div className="toolbar card spaced">
      <label className="field"><span className="field-label">Cari tugas</span><input className="input" value={query} onChange={e => updateQuery({q:e.target.value})} placeholder="Judul tugas" /></label>
      <Choice label="Penanggung jawab" choices={{"":"Semua anggota", ...Object.fromEntries(members.filter(m => scoped.some(t => t.assignments.some(a => a.memberId === m.id))).map(m => [m.id,m.name]))}} value={pic} onChange={pic => updateQuery({pic})}/>
      <Choice label="Prioritas" choices={{"":"Semua prioritas",tinggi:"Tinggi",normal:"Normal",rendah:"Rendah"}} value={priority} onChange={priority => updateQuery({priority})}/>
      <Choice label="Urutan" choices={{due:"Tenggat terdekat",priority:"Prioritas tertinggi"}} value={sort} onChange={sort => updateQuery({sort})}/>
    </div><Kanban key={selected.id} tasks={cards}/></>}
    {activeTab === "activity" && <section className="card spaced"><h2>Aktivitas tugas</h2><Choice label="Jenis aktivitas" choices={{"":"Semua aktivitas",penugasan:"Penugasan",progres:"Progres",komentar:"Komentar"}} value={kind} onChange={kind => {setLimit(10);updateQuery({kind});}}/>
      {events.slice(0,limit).map(e => <article key={e.id} className="workspace-comment"><Link href={e.href}>{e.title}</Link><p>{e.label}</p><small>{new Date(e.at).toLocaleString("id-ID")}</small></article>)}
      {!events.length && <p className="muted">Belum ada aktivitas yang dapat dilihat.</p>}{events.length > limit && <button className="button secondary spaced" onClick={() => setLimit(limit+10)}>Muat lagi</button>}</section>}
    {editing && canManage && <Modal title="Kelola peserta Hub" onClose={() => { setManage(""); setGuestError(""); }}><Choice label="Departemen" choices={Object.fromEntries(departments.map(h => [h.id,h.name]))} value={manage} onChange={setManage}/>
      <label className="field spaced"><span className="field-label">Cari peserta</span><input className="input" value={participantSearch} onChange={e => setParticipantSearch(e.target.value)} placeholder="Nama atau email" /></label>
      {guestError && <p className="field-error" role="alert">{guestError}</p>}
      <div className="hub-participant-list">{[...directory].filter(([email,name]) => (name + " " + email).toLowerCase().includes(participantSearch.trim().toLowerCase())).map(([email,name]) => { const automatic = isDivisionMember(email, editing.name, members);
        return <label className="hub-participant" key={email}><input type="checkbox" disabled={automatic || guestBusy} checked={automatic || editing.guests.includes(email)} onChange={async e => {
          const add = e.target.checked;
          if (DATA_MODE === "api") {
            setGuestBusy(true); setGuestError("");
            try {
              await api.hub.setGuest(editing.id, email, add);
              dispatch({ type: "hubGuest", id: editing.id, email, add });
            } catch (err) {
              setGuestError(err instanceof ApiError ? err.message : "Gagal memperbarui peserta Hub.");
            } finally {
              setGuestBusy(false);
            }
            return;
          }
          dispatch({type:"hubGuest",id:editing.id,email,add});
        }}/><span className="hub-avatar" aria-hidden="true">{name.split(" ").slice(0,2).map(n => n[0]).join("")}</span><span className="hub-participant-copy"><strong>{name}</strong><small>{automatic ? "Anggota divisi · Akses otomatis" : email}</small></span></label>;
      })}</div></Modal>}
  </div>;
}
