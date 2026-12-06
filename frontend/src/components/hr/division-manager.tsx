"use client";
import { useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { mockManagers } from "@/lib/session";
import { api, DATA_MODE } from "@/lib/api";

export function DivisionManager({ division }: { division: string }) {
  const {managementScopes, members, hubDirectory, dispatch}=useDemo();
  const current=managementScopes?.find(scope=>scope.division===division)?.managerEmail ?? "";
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
      const scope={division,managerEmail:draft ?? current};
      if (scope.managerEmail && managementScopes?.some(s=>s.division!==division && s.managerEmail===scope.managerEmail)) throw new Error("Manager sudah memegang divisi lain. Lepaskan divisi sebelumnya terlebih dahulu.");
      if(DATA_MODE==="api") await api.hr.setDivisionManager(scope);
      dispatch({type:"setDivisionManager",scope});setDraft(undefined);setMessage("Manager divisi diperbarui.");
    } catch(error) {setMessage(error instanceof Error ? error.message : "Gagal menyimpan Manager divisi.");}
    finally {setBusy(false);}
  }
  return <div className="hr-team-manager">
    <label className="field"><span className="field-label">Manager divisi {division}</span><select className="select" aria-label={`Manager divisi ${division}`} value={draft ?? current} onChange={event=>{setDraft(event.target.value);setMessage("");}} disabled={busy}>
      <option value="">Belum ditetapkan</option>{managers.map(([email,name])=><option key={email} value={email} disabled={managementScopes?.some(s=>s.division!==division && s.managerEmail===email)}>{name}{managementScopes?.some(s=>s.division!==division && s.managerEmail===email) ? " · Memegang divisi lain" : ""}</option>)}
    </select></label>
    <button type="button" className="button secondary" onClick={()=>void save()} disabled={busy || draft===undefined || draft===current}>{busy ? "Menyimpan..." : "Simpan Manager"}</button>
    {message && <p className="small" role="status">{message}</p>}
  </div>;
}
