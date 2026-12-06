"use client";
import { useDemo } from "@/lib/demo/store";
export function AssignmentScope() {
  const {assignableMembers}=useDemo();
  return <p className="small muted spaced" role="note">{assignableMembers.length ? `Penerima dibatasi ke ${assignableMembers.length} anggota dalam divisi Anda. Divisi lain tidak ikut dipilih.` : "Belum ada anggota yang dapat ditugaskan. Minta HR menetapkan divisi Anda melalui Tim & divisi."}</p>;
}
