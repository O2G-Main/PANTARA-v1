"use client";

import { useState } from "react";
import Link from "next/link";
import { Collapsible } from "@ark-ui/react/collapsible";
import { ArrowUpRight, ChevronDown, Pencil, Trash2 } from "lucide-react";
import { Badge, Icon } from "@/components/ui";
import { Avatar } from "@/components/ui/avatar";
import { taskProgress } from "@/lib/task-presentation";
import type { Competency } from "@/lib/demo/types";
import { LEVEL_LABEL } from "@/lib/engine/score";
import type { competencyUsage } from "@/lib/engine/skills";
import { shortDate } from "@/lib/format";
import styles from "./competencies.module.css";

export function CompetencyRow({ competency, usage, onEdit, onDelete }: { competency: Competency; usage: ReturnType<typeof competencyUsage>; onEdit: () => void; onDelete: () => void }) {
  const [expanded, setExpanded] = useState<"members" | "tasks" | null>(null);
  const { holders, activeTasks } = usage;
  const toggle = (kind: "members" | "tasks") => setExpanded(current => current === kind ? null : kind);
  return <>
    <tr>
      <td><strong>{competency.name}</strong></td>
      <td data-label="Kategori">{competency.category}</td>
      <td data-label="Dimiliki">{holders.length ? <button className={styles.count} type="button" aria-label={`Lihat ${holders.length} anggota dengan keahlian ${competency.name}`} aria-expanded={expanded === "members"} aria-controls={`skill-members-${competency.id}`} onClick={() => toggle("members")}><span><strong>{holders.length}</strong> anggota</span><ChevronDown size={14} aria-hidden="true" /></button> : <span className="muted">Belum ada anggota</span>}</td>
      <td data-label="Dibutuhkan">{activeTasks.length ? <button className={styles.count} type="button" aria-label={`Lihat ${activeTasks.length} tugas yang membutuhkan ${competency.name}`} aria-expanded={expanded === "tasks"} aria-controls={`skill-tasks-${competency.id}`} onClick={() => toggle("tasks")}><span><strong>{activeTasks.length}</strong> tugas</span><ChevronDown size={14} aria-hidden="true" /></button> : <span className="muted">Tidak ada tugas aktif</span>}</td>
      <td className="numeric"><div className={styles.rowActions}>
        <button type="button" className="row-link" aria-label={`Kelola ${competency.name}`} onClick={onEdit}><Icon icon={Pencil} size={14} />Kelola</button>
        <button type="button" className="row-link" aria-label={`Hapus ${competency.name}`} disabled={!usage.canDelete} title={usage.canDelete ? `Hapus ${competency.name}` : "Masih digunakan pada profil atau tugas"} onClick={onDelete}><Icon icon={Trash2} size={14} />Hapus</button>
      </div></td>
    </tr>
    <tr className={styles.detailRow} aria-hidden={expanded === null || undefined}><td colSpan={5}>
      <Collapsible.Root open={expanded === "members"} lazyMount unmountOnExit ids={{ content: `skill-members-${competency.id}` }}>
        <Collapsible.Content className={styles.reveal}>
          <section className={styles.detail} aria-label={`Rincian anggota ${competency.name}`}>
            <div className={styles.detailHeading}><div><h2>Anggota terkait</h2><p>{holders.length} anggota memiliki keahlian {competency.name}.</p></div></div>
            <div className={`${styles.listHeader} ${styles.memberGrid}`} aria-hidden="true"><span>Anggota</span><span>Tingkat keahlian</span><span>Validasi</span><span /></div>
            <ul className={styles.memberList}>{holders.map(member => {
              const skill = member.competencies.find(item => item.id === competency.id)!;
              const source = skill.source === "verifikasi" ? "Diverifikasi" : skill.source === "klaim" ? "Belum diverifikasi" : "Dari riwayat tugas";
              return <li key={member.id}><Link className={styles.memberGrid} href={`/tim/${member.id}`} aria-label={`Lihat profil ${member.name}`}>
                <span className={styles.identity}><Avatar size={40} src={member.photo} initials={member.initials} alt="" /><span><strong>{member.name}</strong><small>{member.role}</small></span></span>
                <span className={styles.level}><span className={styles.mobileLabel}>Tingkat keahlian</span><strong>{LEVEL_LABEL[skill.level]}</strong></span>
                <span className={styles.validation}><Badge tone={skill.source === "verifikasi" ? "ok" : "neutral"}>{source}</Badge></span>
                <span className={styles.openLink}>Lihat profil<ArrowUpRight size={15} aria-hidden="true" /></span>
              </Link></li>;
            })}</ul>
          </section>
        </Collapsible.Content>
      </Collapsible.Root>
      <Collapsible.Root open={expanded === "tasks"} lazyMount unmountOnExit ids={{ content: `skill-tasks-${competency.id}` }}>
        <Collapsible.Content className={styles.reveal}>
          <section className={styles.detail} aria-label={`Rincian tugas ${competency.name}`}>
            <div className={styles.detailHeading}><div><h2>Tugas terkait</h2><p>{activeTasks.length} tugas aktif membutuhkan keahlian {competency.name}.</p></div></div>
            <div className={`${styles.listHeader} ${styles.taskGrid}`} aria-hidden="true"><span>Tugas</span><span>Status pengerjaan</span><span>Tenggat</span><span /></div>
            <ul className={styles.taskList}>{activeTasks.map(task => {
              const progress = taskProgress(task);
              return <li key={task.id}><Link className={styles.taskGrid} href={`/tugas/${task.id}`} aria-label={`Lihat tugas ${task.title}`}>
                <strong className={styles.taskTitle}>{task.title}</strong>
                <span className={styles.progress}><Badge tone={progress.tone}>{progress.label}</Badge></span>
                <span className={styles.deadline}><span className={styles.mobileLabel}>Tenggat</span><strong>{shortDate(task.dueDate)}</strong><small>{task.dueTime ?? "17:00"} WIB</small></span>
                <span className={styles.openLink}>Lihat tugas<ArrowUpRight size={15} aria-hidden="true" /></span>
              </Link></li>;
            })}</ul>
          </section>
        </Collapsible.Content>
      </Collapsible.Root>
    </td></tr>
  </>;
}
