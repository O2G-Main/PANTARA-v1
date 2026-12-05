"use client";

import Link from "next/link";
import { Activity, Building2, ChevronRight, Columns3, Megaphone, UsersRound } from "lucide-react";
import styles from "./department-hub.module.css";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Account } from "@/lib/session";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import { hubEmail, isDivisionMember, participates } from "@/lib/demo/departments";
import { hubActivity } from "@/lib/demo/hub";
import { Choice } from "@/components/hr/filter-combobox";
import { Modal } from "@/components/ui";
import { HubActivity } from "./hub-activity";
import { Announcements } from "./announcements";
import { HubBoard } from "./hub-board";
import { updateQuery } from "@/lib/hr/query";
import { PageHeading } from "@/components/app/parts";

export function DepartmentHub({ account }: { account: Account }) {
  const { departments = [], hubDirectory = [], members, decisions, tasks, now, dispatch } = useDemo();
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
  const activeTab = !selected || requestedTab === "news" ? "news" : "board";
  const showActivity = selected && account.role !== "hr" && (params.has("activity") || requestedTab === "activity");
  const scoped = selected ? tasks.filter(task => task.departmentId === selected.id) : [];
  const requestedKind = params.get("kind") ?? "";
  const kind = ["baru", "penugasan", "progres", "komentar"].includes(requestedKind) ? requestedKind : "";
  const events = showActivity ? hubActivity(account, scoped, decisions).filter(e => !kind || kind === e.kind) : [];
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
    <PageHeading title="Collaboration Hub" subtitle={selected ? `Pantau tugas dan kabar dari departemen ${selected.name}.` : "Pengumuman organisasi dan pekerjaan bersama."} />
    <section className={`card ${styles.header}`} aria-label="Departemen dan tampilan Hub">
      <div className={styles.context}>
        {hubs.length > 1 ? <div className={styles.department}><Choice label="Departemen" value={selected!.id} choices={Object.fromEntries(hubs.map(h => [h.id,h.name]))} onChange={dept => { updateQuery({ dept, q:"", pic:"", priority:"", quick:"", stage:"", card:"" }); }} /></div>
          : selected ? <div className={styles.currentDepartment}><Building2 size={20} aria-hidden="true" /><div><span>Departemen</span><strong>{selected.name}</strong></div></div>
          : <p className={styles.empty}>Kamu belum bergabung di Hub departemen.</p>}
        {selected && (canManage ? <button type="button" className={styles.participants} data-primary onClick={() => { setParticipantSearch(""); setGuestError(""); setManage(selected.id); }} aria-label={`Kelola peserta ${selected.name}, ${participants.length} peserta`}>
          <UsersRound size={20} aria-hidden="true" /><span><strong>{participants.length} peserta</strong><span>Kelola peserta</span></span><ChevronRight size={16} aria-hidden="true" />
        </button> : <div className={styles.participantCount}><UsersRound size={18} aria-hidden="true" /><span>{participants.length} peserta</span></div>)}
        {manager && <Link className={`button primary ${selected ? styles.createTask : ""}`} href={"/tugas/baru" + (selected ? "?dept=" + encodeURIComponent(selected.id) : "")}>Buat tugas</Link>}
        {!selected && canManage && departments.length > 0 && <button type="button" className="button secondary" onClick={() => setManage(departments[0].id)}>Kelola peserta</button>}
        {account.role === "hr" && !departments.length && <Link className="button secondary" href="/hr/tim">Tambah divisi</Link>}
      </div>
      {selected && <div className={styles.tabRow}><div className="toggle" role="group" aria-label="Tampilan Hub">{[
        { key: "board", label: "Papan", icon: Columns3 }, { key: "news", label: "Pengumuman organisasi", icon: Megaphone },
      ].map(({ key, label, icon: TabIcon }) => <button type="button" key={key} aria-pressed={key === activeTab} className={key === activeTab ? "selected" : ""} onClick={() => updateQuery({tab:key})}><TabIcon size={16} aria-hidden="true" />{label}</button>)}</div>
        {account.role !== "hr" && <button className="button secondary" aria-haspopup="dialog" onClick={() => updateQuery({activity:"1"})}><Activity size={16}/>Aktivitas terakhir</button>}
      </div>}
    </section>
    <div className={styles.content} key={`${selected?.id ?? "none"}-${activeTab}`}>
    {activeTab === "news" && <Announcements account={account} />}
    {activeTab === "board" && selected && <section className={styles.boardPanel} aria-label="Tugas departemen"><HubBoard tasks={scoped} members={members} now={now} account={account} departmentId={selected.id} fill/></section>}
    {showActivity && <Modal title="Aktivitas terakhir" onClose={() => updateQuery({activity:"", tab:activeTab})}><HubActivity key={`${selected?.id ?? "none"}-${kind}`} events={events} tasks={scoped} kind={kind} onKindChange={kind => updateQuery({kind})} /></Modal>}
    </div>
    {editing && canManage && <Modal title="Kelola peserta Hub" onClose={() => { setManage(""); setGuestError(""); }}><Choice label="Departemen" choices={Object.fromEntries(departments.map(h => [h.id,h.name]))} value={manage} onChange={setManage}/>
      <label className="field spaced"><span className="field-label">Cari peserta</span><input className="input" value={participantSearch} onChange={e => setParticipantSearch(e.target.value)} placeholder="Nama atau email" /></label>
      {guestError && <p className="field-error" role="alert">{guestError}</p>}
      <div className="hub-participant-list">{["Anggota divisi", "Tamu", "Undang peserta"].map(group => {
        const rows = [...directory].filter(([email, name]) => {
          const category = isDivisionMember(email, editing.name, members) ? "Anggota divisi" : editing.guests.includes(email) ? "Tamu" : "Undang peserta";
          return group === category && (name + " " + email).toLowerCase().includes(participantSearch.trim().toLowerCase());
        });
        return rows.length > 0 && <section key={group}><h3>{group} · {rows.length}</h3>{rows.map(([email,name]) => {
          const automatic = group === "Anggota divisi";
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
        })}</section>;
      })}
      {![...directory].some(([email,name]) => (name + " " + email).toLowerCase().includes(participantSearch.trim().toLowerCase())) && <p>Tidak ada peserta yang cocok.</p>}
      </div></Modal>}
  </div>;
}
