"use client";

import Link from "next/link";
import { PageHeading } from "@/components/app/parts";
import { useSession } from "@/lib/session";

export default function Hub() {
  const account = useSession();
  if (!account) return null;
  const manager = account.role === "admin" || account.role === "manajer";
  return <div className="page-enter">
    <PageHeading title="Collaboration Hub" subtitle="Pengumuman organisasi dan kabar terbaru dari tugasmu." actions={<>
      {manager && <Link className="button primary" href="/tugas/baru">Buat tugas</Link>}
      {account.role === "hr" && <Link className="button primary" href="/hr/inbox">Inbox HR</Link>}
      <Link className="button secondary" href={account.home}>{manager ? "Ringkasan tim" : account.role === "hr" ? "Ringkasan HR" : "Kerja saya"}</Link>
    </>} />
  </div>;
}
