"use client";
import { useDemo } from "@/lib/demo/store";
export function AssignmentScope() {
  const {assignableMembers}=useDemo();
  return <p className="small muted spaced" role="note">{assignableMembers.length ? `Penerima dibatasi ke ${assignableMembers.length} anggota dari tim yang Anda kelola. Tim lain tidak ikut dipilih.` : "Belum ada anggota yang dapat ditugaskan. Minta HR menetapkan Manager tim melalui Tim & divisi."}</p>;
}
