"use client";

import { TeamControls } from "./team-controls";
import { Paged } from "@/components/ui/pager";
import Link from "next/link";
import { useState } from "react";
import { ShieldAlert, Users, UserCheck, Search, SearchX } from "lucide-react";
import { CapacityBar, DataBadge, EmptyState, MetricCard, PageHeading, Person } from "@/components/app/parts";
import { Badge, Icon } from "@/components/ui";
import { PERIOD } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { allocatedHours, clashingDeadline } from "@/lib/engine/score";
import { shortDate } from "@/lib/format";

export function Team() {
  const { division, assignableMembers: members, tasks, names, period } = useDemo();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("semua");
  const [data, setData] = useState<"semua" | "lengkap" | "belum">("semua");
  const roles = [...new Set(members.map((m) => m.role))];
  const complete = members.filter((m) => m.availableHours !== null);
  const shown = members.filter(
    (m) =>
      (role === "semua" || m.role === role) &&
      (data === "semua" || (data === "lengkap") === (m.availableHours !== null)) &&
      `${m.name} ${m.role} ${m.competencies.map((c) => names[c.id] ?? c.id).join(" ")}`.toLowerCase().includes(query.toLowerCase()),
  );
  const incomplete = members.filter((m) => m.availableHours === null);
  const periodLabel = period?.label ?? PERIOD.label;

  return (
    <div className="page-enter">
      <PageHeading
        title="Tim"
        subtitle={division ? `Divisi ${division} · Kelola tim dan penugasan anggota.` : "HR belum menetapkan divisi Anda."}
        actions={<TeamControls />}

      />
      <div className="metrics-grid three">
        <MetricCard
          icon={Users}
          label="Anggota tim"
          value={String(members.length)}
          unit="anggota"
          note={`${roles.length} jenis jabatan`}
        />
        <MetricCard
          icon={UserCheck}
          label="Jam tersedia terisi"
          value={String(complete.length)}
          unit={`dari ${members.length} anggota`}
          note="Untuk menghitung beban kerja"
          tone="brand"
        />
        <MetricCard
          icon={ShieldAlert}
          label="Jam tersedia belum diisi"
          value={String(incomplete.length)}
          unit="anggota"
          note={incomplete.length ? "Cek filter Belum diisi" : "Semua anggota sudah mengisi"}
          tone={incomplete.length ? "warn" : undefined}
        />
      </div>
      <section className="card">
        <div className="toolbar">
          <label className="search-field">
            <Icon icon={Search} size={16} />
            <span className="sr-only">Cari karyawan</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama, jabatan, atau keahlian" />
          </label>
          <label className="filter-select">
            <span className="sr-only">Jabatan</span>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="semua">Semua jabatan</option>
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="toggle" role="group" aria-label="Filter jam tersedia">
          {(
            [
              ["semua", `Semua anggota (${members.length})`],
              ["lengkap", `Jam terisi (${complete.length})`],
              ["belum", `Belum diisi (${incomplete.length})`],
            ] as const
          ).map(([v, l]) => (
            <button key={v} className={data === v ? "selected" : ""} aria-pressed={data === v} onClick={() => setData(v)}>
              {l}
            </button>
          ))}
        </div>
        {shown.length ? (
          <Paged items={shown} unit="anggota">
            {(paged) => (
              <div className="table-scroll stack-table spaced">
                <table>
                  <thead>
                    <tr>
                      <th>Anggota & keahlian</th>
                      <th>Tim & jabatan</th>
                      <th>Alokasi kapasitas ({periodLabel})</th>
                      <th>Tugas aktif</th>
                      <th>Status data</th>
                      <th className="numeric">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((m) => {
                      const active = tasks.filter((t) => (t.status === "berjalan" || t.status === "menunggu") && t.assignments.some((a) => a.memberId === m.id));
                      const near = m.availableHours !== null ? clashingDeadline(m.id, tasks) : undefined;
                      return (
                        <tr key={m.id} className={m.availableHours === null ? "row-highlight" : ""}>
                          <td>
                            <Link href={`/tim/${m.id}`}>
                              <Person member={m} sub={m.competencies.slice(0, 3).map((c) => names[c.id] ?? c.id).join(", ")} />
                            </Link>
                          </td>
                          <td data-label="Tim & jabatan"><strong>{m.team || "Belum masuk tim"}</strong><span className="table-sub">{m.role}</span>{m.employmentType === "freelancer" && <span className="table-sub">Freelancer</span>}</td>
                          <td data-label="Kapasitas">
                            <CapacityBar allocated={allocatedHours(m.id, tasks)} available={m.availableHours} />
                          </td>
                          <td data-label="Tugas aktif">
                            {active.length ? (
                              <>
                                {active.slice(0, 1).map((t) => (
                                  <Link key={t.id} className="text-link" href={`/tugas/${t.id}`}>
                                    {t.title}
                                  </Link>
                                ))}
                                {active.length > 1 && <span className="table-sub">+{active.length - 1} tugas lain</span>}
                                {near && (
                                  <span className="table-sub">
                                    <Badge tone="warn">Tenggat berdekatan ({shortDate(near)})</Badge>
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="muted">Belum ada penugasan aktif</span>
                            )}
                          </td>
                          <td data-label="Status data">
                            <DataBadge complete={m.availableHours !== null} />
                          </td>
                          <td className="numeric">
                            {m.availableHours === null ? (
                              <Link className="row-link accent" href={`/tim/${m.id}`}>
                                Lihat profil
                              </Link>
                            ) : (
                              <Link className="row-link" href={`/tim/${m.id}`}>
                                Buka profil
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Paged>
        ) : (
          <EmptyState icon={SearchX} title={members.length ? "Tidak ada karyawan yang cocok" : "Belum ada anggota tim yang dapat ditugaskan"} text={members.length ? "Ubah kata kunci atau filter." : "Minta HR menetapkan tim yang Anda kelola dan menempatkan anggotanya melalui Tim & divisi."} />
        )}
        <p className="small muted spaced">Jam kerja, bukan ukuran produktivitas</p>
      </section>

    </div>
  );
}
