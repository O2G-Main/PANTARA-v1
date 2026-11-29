"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/lib/demo/store";
import { hubActivity } from "@/lib/demo/hub";
import { Choice } from "@/components/hr/filter-combobox";
import { Announcements } from "@/components/hub/announcements";
import Link from "next/link";
import { PageHeading } from "@/components/app/parts";
import { useSession } from "@/lib/session";

export default function Hub() {
  const account = useSession();
  const { tasks, decisions } = useDemo();
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(10);
  const activity = useMemo(() => account ? hubActivity(account, tasks, decisions) : [], [account, tasks, decisions]);
  const shown = activity.filter(item => !filter || item.kind === filter);
  if (!account) return null;
  const manager = account.role === "admin" || account.role === "manajer";
  return <div className="page-enter">
    <PageHeading title="Collaboration Hub" subtitle="Pengumuman organisasi dan kabar terbaru dari tugasmu." actions={<>
      {manager && <Link className="button primary" href="/tugas/baru">Buat tugas</Link>}
      {account.role === "hr" && <Link className="button primary" href="/hr/inbox">Inbox HR</Link>}
      <Link className="button secondary" href={account.home}>{manager ? "Ringkasan tim" : account.role === "hr" ? "Ringkasan HR" : "Kerja saya"}</Link>
    </>} />
    <Announcements account={account} />
    {account.role !== "hr" && <section className="card spaced">
      <div className="toolbar"><h2>Aktivitas tugas</h2>
        <Choice label="Jenis aktivitas" choices={{ "": "Semua aktivitas", penugasan: "Penugasan", progres: "Progres", komentar: "Komentar" }} value={filter} onChange={value => { setFilter(value); setLimit(10); }} />
      </div>
      {!shown.length && <p className="muted">Belum ada aktivitas yang cocok.</p>}
      {shown.slice(0, limit).map(item => <article key={item.id} className="workspace-comment">
        <Link className="inline-link" href={item.href}>{item.title}</Link><p>{item.label}</p>
        <time dateTime={item.at}>{new Date(item.at).toLocaleString("id-ID")}</time>
      </article>)}
      {shown.length > limit && <button className="button secondary" onClick={() => setLimit(limit + 10)}>Muat lagi</button>}
    </section>}
  </div>;
}
