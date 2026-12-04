"use client";

import { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { date } from "@/lib/format";
import { Modal } from "@/components/ui";
import type { Member, Task } from "@/lib/demo/types";
import { employmentKind, employmentLabels, type ContractDraft, type ContractProfile } from "@/lib/hr/follow-up";
import { Choice } from "./filter-combobox";

const outcomes = { "": "Pilih tindak lanjut", renew: "Lanjutkan", discuss: "Perlu diskusi", end: "Tidak dilanjutkan" };

export function ContractFollowUp({ member, profile, draft, tasks, saveProfile, saveDraft, secondary = false }: {
  member: Member; secondary?: boolean; profile?: ContractProfile; draft?: ContractDraft; tasks: Task[];
  saveProfile: (profile: ContractProfile) => void | Promise<void>; saveDraft: (draft: ContractDraft) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [fixedTermEdit, setFixedTerm] = useState<boolean>();
  const [endDateEdit, setEndDate] = useState<string>();
  const [renewalEdit, setRenewal] = useState<ContractDraft>();
  const fixedTerm = fixedTermEdit ?? profile?.fixedTerm ?? false;
  const endDate = endDateEdit ?? profile?.endDate ?? "";
  const renewal = renewalEdit ?? draft ?? { outcome: "", reason: "", evidence: "" };
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const kind = employmentKind(member, profile);
  const evidenceOptions = Object.fromEntries(tasks.map(task => [task.id, task.title]));
  if (renewal.evidence && !evidenceOptions[renewal.evidence]) evidenceOptions[renewal.evidence] = "Bukti sebelumnya · " + renewal.evidence;

  const title = secondary ? "Data kontrak" : "Tinjauan kontrak";
  return <>
    <button className="button secondary" type="button" onClick={() => setOpen(true)}>{title}</button>
    {open && <Modal title={title} onClose={() => { if (!busy) setOpen(false); }}>
      <p className="muted">{employmentLabels[kind]} · Akhir kontrak {profile?.endDate ? date(profile.endDate) : "belum diisi"}</p>
      <form className="hr-follow-up-form spaced" onSubmit={async event => {
        event.preventDefault();
        if (busy) return;
        setBusy(true); setMessage("");
        try {
          await saveProfile({ fixedTerm, endDate: fixedTerm || kind === "freelancer" ? endDate : "" });
          setMessage("Data kontrak tersimpan.");
        } catch (err) {
          setMessage(err instanceof Error ? err.message : "Gagal menyimpan data kontrak.");
        } finally {
          setBusy(false);
        }
      }}>
        {kind !== "freelancer" && <Choice label="Status kontrak" choices={{ employee: "Karyawan tanpa penanda kontrak", contract: "Karyawan kontrak" }} value={fixedTerm ? "contract" : "employee"} onChange={value => setFixedTerm(value === "contract")} />}
        {(fixedTerm || kind === "freelancer") && <div className="field">
          <span className="field-label" id="contract-end-date">Tanggal akhir kontrak (opsional)</span>
          <DatePicker aria-describedby="contract-end-date" value={endDate} onChange={setEndDate} />
          {endDate && <button className="text-link" type="button" onClick={() => setEndDate("")}>Kosongkan tanggal akhir</button>}
        </div>}
        <button className="button secondary" type="submit" disabled={busy}>{busy ? "Menyimpan..." : "Simpan data kontrak"}</button>
      </form>
      {kind !== "employee" && <form className="hr-follow-up-form spaced" onSubmit={async event => {
        event.preventDefault();
        if (busy || !renewal.outcome || !renewal.reason.trim()) return;
        setBusy(true); setMessage("");
        try {
          await saveDraft({ ...renewal, reason: renewal.reason.trim() });
          setMessage("Draf tinjauan kontrak tersimpan.");
        } catch (err) {
          setMessage(err instanceof Error ? err.message : "Gagal menyimpan draf kontrak.");
        } finally {
          setBusy(false);
        }
      }}>
        <Choice label="Rencana keputusan" choices={outcomes} value={renewal.outcome} onChange={outcome => setRenewal({ ...renewal, outcome })} />
        <Choice label="Tugas pendukung" choices={{ "": tasks.length ? "Pilih bukti (opsional)" : "Belum ada tugas untuk bulan ini", ...evidenceOptions }} value={renewal.evidence} onChange={evidence => setRenewal({ ...renewal, evidence })} />
        <label className="field"><span className="field-label">Alasan</span><textarea rows={3} required value={renewal.reason} onChange={event => setRenewal({ ...renewal, reason: event.target.value })} /></label>
        <button className="button primary" type="submit" disabled={busy || !renewal.outcome || !renewal.reason.trim()}>{busy ? "Menyimpan..." : "Simpan draf kontrak"}</button>
      </form>}
      {message && <p className="spaced" role="status">{message}</p>}
    </Modal>}
  </>;
}
