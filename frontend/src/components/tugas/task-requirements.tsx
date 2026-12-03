"use client";

import Link from "next/link";
import { ArrowUpRight, CircleCheck, Clock3 } from "lucide-react";
import { Badge, Icon } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";
import type { Task } from "@/lib/demo/types";
import { LEVEL_LABEL } from "@/lib/engine/score";
import { hours } from "@/lib/format";
import { taskProgress } from "@/lib/task-presentation";
import styles from "./task-requirements.module.css";

export function TaskRequirements({ task, canEdit }: { task: Task; canEdit: boolean }) {
  const { names, taskById } = useDemo();
  const dna = task.dna;
  return <section className={`card ${styles.root}`} aria-label="Kebutuhan tugas">
    <header className={styles.header}>
      <div><h2>Kebutuhan tugas</h2><p>Bekal dan waktu yang diperlukan untuk mengerjakan tugas ini.</p></div>
      <Badge tone={dna?.confirmed ? "ok" : "warn"}>{dna?.confirmed ? "Sudah dikonfirmasi" : dna ? "Belum dikonfirmasi" : "Belum dianalisis"}</Badge>
    </header>
    <div className={styles.plan}>
      <section className={styles.skills} aria-label="Keahlian minimum">
        <h3>Keahlian minimum</h3>
        {dna?.requirements.length ? <ul>{dna.requirements.map(requirement => <li key={requirement.competencyId}>
          <strong>{names[requirement.competencyId] ?? "Keahlian belum terdaftar"}</strong>
          <span>{requirement.level ? `Minimal ${LEVEL_LABEL[requirement.level]}` : "Tanpa batas level"}</span>
        </li>)}</ul> : <p className={styles.empty}>{dna ? "Belum ada keahlian minimum yang ditentukan." : "Kebutuhan keahlian belum tercatat."}</p>}
      </section>
      <section className={styles.effort} aria-label="Estimasi awal">
        <h3><Icon icon={Clock3} size={16} />Estimasi awal</h3>
        <strong>{dna ? hours(dna.effortHours) : "Belum diisi"}</strong>
        <p>Perkiraan total waktu pengerjaan sebelum tugas dimulai.</p>
      </section>
    </div>
    <section className={styles.prerequisites} aria-label="Tugas prasyarat">
      <h3>Tugas prasyarat</h3>
      {dna?.dependencies.length ? <><p className={styles.hint}>Tugas yang perlu selesai lebih dulu.</p><ul>{dna.dependencies.map(dependency => {
        const prerequisite = taskById(dependency.taskId);
        const progress = prerequisite ? taskProgress(prerequisite) : undefined;
        return <li key={dependency.taskId}>{prerequisite ? <Link href={`/tugas/${prerequisite.id}`}><span>{prerequisite.title}</span><ArrowUpRight size={15} aria-hidden="true" /></Link> : <span>Tugas {dependency.taskId} tidak ditemukan</span>}<Badge tone={progress?.tone ?? "warn"}>{progress?.label ?? "Perlu diperiksa"}</Badge></li>;
      })}</ul></> : <p className={styles.empty}>{dna ? <><Icon icon={CircleCheck} size={16} />Belum ada tugas prasyarat yang tercatat.</> : "Prasyarat belum dianalisis."}</p>}
    </section>
    {canEdit && <footer className={styles.actions}><Link className="button secondary" href={`/tugas/${task.id}/kebutuhan`}>{dna?.confirmed ? "Ubah kebutuhan" : "Periksa kebutuhan"}</Link></footer>}
  </section>;
}
