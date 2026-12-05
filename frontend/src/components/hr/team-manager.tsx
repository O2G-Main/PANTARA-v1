"use client";
import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { mockManagers } from "@/lib/session";
import { api, DATA_MODE } from "@/lib/api";

export function TeamManager({ division, team }: { division: string; team: string }) {
  const {managementScopes, members, hubDirectory, dispatch}=useDemo();
  const current=managementScopes?.find(scope=>scope.division===division && scope.team===team)?.managerEmail ?? "";
  const [draft,setDraft]=useState<string>();
  const [busy,setBusy]=useState(false), [message,setMessage]=useState("");
  const managers=[...new Map([
    ...mockManagers().map(m=>[m.email,m.name] as const),
    ...(hubDirectory ?? []).filter(m=>["manager","admin","manajer","TEAM_LEAD","ADMIN"].includes(m.role)).map(m=>[m.email,m.name] as const),
    ...members.filter(m=>m.isActive!==false && ["admin","manajer"].includes(m.access)).map(m=>[m.email,m.name] as const),
  ]).entries()];
  async function save() {
    if(busy)return;
    setBusy(true);setMessage("");
    try {
      const scope={division,team,managerEmail:draft ?? current};
      if(DATA_MODE==="api") await api.hr.setTeamManager(scope);
      dispatch({type:"setTeamManager",scope});setDraft(undefined);setMessage("Manager tim diperbarui.");
    } catch(error) {setMessage(error instanceof Error ? error.message : "Gagal menyimpan Manager tim.");}
    finally {setBusy(false);}
  }
  return <div className="hr-team-manager">
    <label className="field"><span className="field-label">Manager tim {team}</span><select className="select" aria-label={`Manager tim ${team}`} value={draft ?? current} onChange={event=>{setDraft(event.target.value);setMessage("");}} disabled={busy}>
      <option value="">Belum ditetapkan</option>{managers.map(([email,name])=><option key={email} value={email}>{name}</option>)}
    </select></label>
    <button type="button" className="button secondary" onClick={()=>void save()} disabled={busy || draft===undefined || draft===current}>{busy ? "Menyimpan..." : "Simpan Manager"}</button>
    {message && <p className="small" role="status">{message}</p>}
  </div>;
}
