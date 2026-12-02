"use client";
import Link from "next/link";
import { useDemo } from "@/lib/demo/store";
export function WorkTriage() {
  const { tasks, workRequests = [] } = useDemo();
  const entries = [
    { label: "Permintaan masuk", value: workRequests.filter(request => request.status === "pending").length, href: "/permintaan", action: "Tinjau kebutuhan" },
    { label: "Hasil perlu ditinjau", value: tasks.filter(task => task.status === "berjalan" && task.workStage === "review").length, href: "/tugas?stage=review", action: "Periksa hasil" },
    { label: "Pekerjaan terhambat", value: tasks.filter(task => task.status === "berjalan" && task.workStage === "blocked").length, href: "/tugas?stage=blocked", action: "Bantu buka hambatan" },
  ];
  return <section className="work-triage spaced" aria-label="Perlu tindakan manager">{entries.map(entry => <Link className="work-triage-item" href={entry.href} key={entry.label}><span>{entry.label}</span><strong>{entry.value}</strong><small>{entry.action} →</small></Link>)}</section>;
}
