"use client";

import Link from "next/link";
import { Activity, Building2, ChevronRight, Columns3, Megaphone, UsersRound } from "lucide-react";
import styles from "./department-hub.module.css";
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
import { HubActivity } from "./hub-activity";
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
  const hubs = departments.filter(h => participates(account, h, members));
  const selected = hubs.find(h => h.id === params.get("dept")) ?? hubs[0];
  const editing = departments.find(h => h.id === manage);
  const manager = account.role === "manager";
  const canManage = account.role === "manager" || account.role === "hr";
  const requestedTab = params.get("tab");
  const activeTab = selected ? requestedTab === "activity" || requestedTab === "news" ? requestedTab : "board" : "news";
  const scoped = selected ? tasks.filter(task => task.departmentId === selected.id) : [];
  const query = params.get("q") ?? "";
  const pic = params.get("pic") ?? "";
  const priority = params.get("priority") ?? "";
  const sort = params.get("sort") ?? "due";
  const cards = sortBoard(scoped.filter(t => t.title.toLowerCase().includes(query.trim().toLowerCase()) && (!pic || t.assignments.some(a => a.memberId === pic)) && (!priority || t.priority === priority)), sort);
  const requestedKind = params.get("kind") ?? "";
  const kind = ["baru", "penugasan", "progres", "komentar"].includes(requestedKind) ? requestedKind : "";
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
    <section className={`card ${styles.header}`} aria-label="Departemen dan tampilan Hub">
      <div className={styles.context}>
        {hubs.length > 1 ? <div className={styles.department}><Choice label="Departemen" value={selected!.id} choices={Object.fromEntries(hubs.map(h => [h.id,h.name]))} onChange={dept => { updateQuery({ dept, q:"", pic:"", priority:"" }); }} /></div>
          : selected ? <div className={styles.currentDepartment}><Building2 size={20} aria-hidden="true" /><div><span>Departemen</span><strong>{selected.name}</strong></div></div>
          : <p className={styles.empty}>Kamu belum bergabung di Hub departemen.</p>}
        {selected && (canManage ? <button type="button" className={styles.participants} onClick={() => { setParticipantSearch(""); setGuestError(""); setManage(selected.id); }} aria-label={`Kelola peserta ${selected.name}, ${participants.length} peserta`}>
          <UsersRound size={20} aria-hidden="true" /><span><strong>{participants.length} peserta</strong><span>Kelola peserta</span></span><ChevronRight size={16} aria-hidden="true" />
        </button> : <div className={styles.participantCount}><UsersRound size={18} aria-hidden="true" /><span>{participants.length} peserta</span></div>)}
        {!selected && canManage && departments.length > 0 && <button type="button" className="button secondary" onClick={() => setManage(departments[0].id)}>Kelola peserta</button>}
        {account.role === "hr" && !departments.length && <Link className="button secondary" href="/hr/tim">Tambah divisi</Link>}
      </div>
      {selected && <div className={styles.tabRow}><div className="toggle" role="group" aria-label="Tampilan Hub">{[
        { key: "board", label: "Papan", icon: Columns3 }, { key: "activity", label: "Aktivitas", icon: Activity }, { key: "news", label: "Pengumuman", icon: Megaphone },
      ].map(({ key, label, icon: TabIcon }) => <button type="button" key={key} aria-pressed={key === activeTab} className={key === activeTab ? "selected" : ""} onClick={() => updateQuery({tab:key})}><TabIcon size={16} aria-hidden="true" />{label}</button>)}</div></div>}
    </section>
    <div className={styles.content} key={`${selected?.id ?? "none"}-${activeTab}`}>
    {activeTab === "news" && <Announcements account={account} />}
    {activeTab === "board" && selected && <><div className="toolbar card spaced">
      <label className="field"><span className="field-label">Cari tugas</span><input className="input" value={query} onChange={e => updateQuery({q:e.target.value})} placeholder="Judul tugas" /></label>
      <Choice label="Penanggung jawab" choices={{"":"Semua anggota", ...Object.fromEntries(members.filter(m => scoped.some(t => t.assignments.some(a => a.memberId === m.id))).map(m => [m.id,m.name]))}} value={pic} onChange={pic => updateQuery({pic})}/>
      <Choice label="Prioritas" choices={{"":"Semua prioritas",tinggi:"Tinggi",normal:"Normal",rendah:"Rendah"}} value={priority} onChange={priority => updateQuery({priority})}/>
      <Choice label="Urutan" choices={{due:"Tenggat terdekat",priority:"Prioritas tertinggi"}} value={sort} onChange={sort => updateQuery({sort})}/>
    </div><Kanban key={selected.id} tasks={cards} departmentId={selected.id}/></>}
    {activeTab === "activity" && <HubActivity key={`${selected?.id ?? "none"}-${kind}`} events={events} kind={kind} onKindChange={kind => updateQuery({kind})} />}
    </div>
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
