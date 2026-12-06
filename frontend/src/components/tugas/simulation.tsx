"use client";
import { AssignmentScope } from "./assignment-scope";
import { ResolutionLauncher } from "./resolution";

import { Paged } from "@/components/ui/pager";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { use, useEffect, useState } from "react";
import { CheckCheck, CircleAlert, CircleCheck, Save, TriangleAlert } from "lucide-react";
import { CapacityBar, EmptyState, FlowSteps, PageHeading, Person, SectionTitle } from "@/components/app/parts";
import { Badge, Icon, Modal } from "@/components/ui";
import { FluidArt } from "@/components/ui/fluid-art";
import { api, ApiError, DATA_MODE, type CandidatesPayload, type SimulationPayload } from "@/lib/api";
import { NOW } from "@/lib/demo/seed";
import { OVERRIDE_REASONS } from "@/lib/demo/reasons";
import { useDemo } from "@/lib/demo/store";
import type { Assignment, PresetId } from "@/lib/demo/types";
import { PRESETS, rankCandidates } from "@/lib/engine/score";
import { simulate } from "@/lib/engine/whatif";
import { elapsedSince, hours, number, percent, shortDate } from "@/lib/format";

interface Scenario {
  key: string;
  label: string;
  assignments: Assignment[];
}

export function Simulation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const search = useSearchParams();
  const router = useRouter();
  const { taskById, canManageTask, assignableMembers: members, tasks, settings, names, memberById, flowStart, decisions, organization, today, loading, dispatch } = useDemo();
  const task = taskById(id);
  const preset = (search.get("preset") as PresetId | null) ?? settings.preset;
  const chosen = search.get("karyawan");
  const [active, setActive] = useState<string | null>(null);
  const [remoteCands, setRemoteCands] = useState<CandidatesPayload | null>(null);
  const [remoteSim, setRemoteSim] = useState<SimulationPayload | null>(null);
  const [candidateFallbackFor, setCandidateFallbackFor] = useState("");
  const [simulationFallbackFor, setSimulationFallbackFor] = useState("");
  const [dialog, setDialog] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showAllMembers, setShowAllMembers] = useState(false);

  const candidateKey = `${id}:${preset}`;

  useEffect(() => {
    if (DATA_MODE !== "api" || !task?.dna?.confirmed) return;
    let mounted = true;
    api.tasks
      .candidates(id, preset)
      .then((res) => {
        if (mounted) {
          setRemoteCands(res);
          setCandidateFallbackFor("");
        }
      })
      .catch(() => {
        if (mounted) {
          setRemoteCands(null);
          setCandidateFallbackFor(candidateKey);
        }
      });
    return () => {
      mounted = false;
    };
  }, [candidateKey, id, preset, task?.dna?.confirmed]);

  const replacement = Boolean(task?.pendingHandover);
  const eligibleMembers = replacement ? members.filter(member => !task?.assignments.some(assignment => assignment.memberId === member.id)) : members;
  const localRanked = task?.dna?.confirmed
    ? rankCandidates(task, eligibleMembers, replacement ? tasks.filter(item => item.id !== task.id) : tasks, { ...settings, preset }, names, today)
    : { candidates: [], filtered: [], effort: 0 };
  const candidates = (remoteCands ? remoteCands.candidates : localRanked.candidates).filter(candidate=>members.some(member=>member.id===candidate.member.id));
  const effort = localRanked.effort;
  const top = candidates.slice(0, 3);

  const scenarios: Scenario[] = top.map((c, i) => ({
    key: c.member.id,
    label: `#${i + 1} ${c.member.name.split(" ")[0]}`,
    assignments: [{ memberId: c.member.id, hours: effort }],
  }));
  if (chosen && !scenarios.some((s) => s.key === chosen) && eligibleMembers.some(member => member.id === chosen)) {
    scenarios.push({
      key: chosen,
      label: `${memberById(chosen)!.name.split(" ")[0]} (pilihanmu)`,
      assignments: [{ memberId: chosen, hours: effort }],
    });
  }
  const current = scenarios.find((s) => s.key === (active ?? chosen ?? scenarios[0]?.key)) ?? scenarios[0];

  const taskStatus = task?.status;
  const scenarioKey = current?.assignments.map((a) => `${a.memberId}:${a.hours}`).join(",") ?? "";
  const simulationKey = `${id}:${scenarioKey}`;
  useEffect(() => {
    if (DATA_MODE !== "api" || taskStatus !== "belum" || !scenarioKey) return;
    const assignments = scenarioKey.split(",").map((entry) => {
      const [memberId, rawHours] = entry.split(":");
      return { memberId, hours: Number(rawHours) };
    });
    let mounted = true;
    api.tasks
      .simulate(id, assignments)
      .then((res) => {
        if (mounted) {
          setRemoteSim(res.simulation);
          setSimulationFallbackFor("");
        }
      })
      .catch(() => {
        if (mounted) {
          setRemoteSim(null);
          setSimulationFallbackFor(simulationKey);
        }
      });
    return () => {
      mounted = false;
    };
  }, [id, scenarioKey, simulationKey, taskStatus]);

  if (task && !canManageTask(task)) return <EmptyState icon={CircleAlert} title="Tugas di luar divisi Anda" text="Anda hanya dapat menetapkan penerima untuk tugas dalam divisi yang ditetapkan HR." action={<Link className="button secondary" href="/tim">Lihat tim Anda</Link>} />;
  if (loading && !task) {
    return (
      <section className="card">
        <div className="answer-skeleton" aria-busy="true">
          <div />
          <div />
          <div />
        </div>
      </section>
    );
  }
  if (!task?.dna?.confirmed) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="Belum ada kandidat untuk disimulasikan"
        text="Konfirmasi kebutuhan tugas dulu, lalu pilih kandidat."
        action={
          <Link className="button secondary" href={task ? `/tugas/${id}/kebutuhan` : "/tugas"}>
            Kembali
          </Link>
        }
      />
    );
  }
  if (task.status !== "belum" && !replacement) {
    return (
      <EmptyState
        icon={CircleCheck}
        title="Tugas ini sudah ditugaskan"
        text="Simulasi hanya untuk tugas yang belum punya penanggung jawab."
        action={
          <Link className="button secondary" href={`/tugas/${id}`}>
            Buka detail tugas
          </Link>
        }
      />
    );
  }
  if (!current) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="Tidak ada skenario"
        text="Tidak ada kandidat yang lolos syarat wajib."
        action={
          <Link className="button secondary" href={`/tugas/${id}/kandidat`}>
            Kembali ke kandidat
          </Link>
        }
      />
    );
  }

  const sim = remoteSim ?? simulate(task, current.assignments, members, tasks, settings.overloadAt, settings.reserveRatio);
  const people = current.assignments.map((a) => memberById(a.memberId)!).filter(Boolean);
  const firstRank = top.findIndex((c) => c.member.id === current.assignments[0].memberId);
  const isOverride = firstRank < 0;
  const mainRow = sim.rows.find((r) => r.member.id === current.assignments[0].memberId);
  const crit = sim.conflicts.filter((c) => c.tone === "crit").length;
  const hoursPerWeek = organization?.hoursPerWeek ?? 32;

  async function saveDraft() {
    if (busy) return;
    if (replacement) { router.push(`/tugas/${id}`); return; }
    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        const res = await api.tasks.update(id, { status: "draf" });
        dispatch({ type: "upsertTask", task: res.task });
        router.push("/tugas?status=draf");
      } catch (err) {
        setBusy(false);
        setError(err instanceof ApiError ? err.message : "Gagal menyimpan draf.");
      }
      return;
    }
    dispatch({ type: "updateTask", id, patch: { status: "draf" } });
    router.push("/tugas?status=draf");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !current) return;
    if (isOverride && !reason) {
      setError("Pilih alasan memilih di luar tiga teratas.");
      return;
    }
    if (reason === "lainnya" && !note.trim()) {
      setError("Tulis alasannya.");
      return;
    }

    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        const res = await api.tasks.assign(id, {
          assignments: current.assignments,
          preset,
          reasonCode: reason || undefined,
          note: note.trim() || undefined,
        });
        dispatch({ type: "upsertTask", task: res.task });
        dispatch({ type: "reject", decision: res.decision });
        router.push(`/tugas/${id}?ditetapkan=1`);
      } catch (err) {
        setBusy(false);
        setError(err instanceof ApiError ? err.message : "Gagal menetapkan penugasan.");
      }
      return;
    }

    dispatch({
      type: "assign",
      id,
      assignments: current.assignments,
      decision: {
        id: `KPT-${String(26 + decisions.length).padStart(3, "0")}`,
        taskId: id,
        memberIds: current.assignments.map((a) => a.memberId),
        rank: isOverride ? null : firstRank + 1,
        preset,
        reasonCode: reason || undefined,
        note: note.trim() || undefined,
        decidedAt: new Date(Date.parse(NOW) + elapsedSince(flowStart[id])).toISOString(),
        decisionMs: elapsedSince(flowStart[id]),
        conflictsSeen: sim.conflicts.length,
      },
    });
    router.push(`/tugas/${id}?ditetapkan=1`);
  }

  const names2 = people.map((p) => p.name.split(" ")[0]).join(" & ");

  return (
    <div className="page-enter">
      {DATA_MODE === "api" && candidateFallbackFor === candidateKey && (
        <div className="decision-banner warn spaced" role="status">
          <Icon icon={CircleAlert} />
          <span><strong>Mode fallback lokal</strong><span>Kandidat dihitung di browser karena server tidak merespons.</span></span>
        </div>
      )}
      {DATA_MODE === "api" && current && simulationFallbackFor === simulationKey && (
        <div className="decision-banner warn spaced" role="status">
          <Icon icon={CircleAlert} />
          <span><strong>Mode fallback lokal</strong><span>Simulasi dihitung di browser karena server tidak merespons.</span></span>
        </div>
      )}
      <PageHeading
        title="Cek dampak penugasan"
        subtitle={`${task.title} · ${hours(effort)} · tenggat ${shortDate(task.dueDate)}`}
        actions={
          <>
            <ResolutionLauncher taskId={task.id} />
            <button className="button secondary" disabled={busy} onClick={() => void saveDraft()}>
              <Icon icon={Save} size={16} />
              {replacement ? "Kembali tanpa mengganti" : "Simpan draf"}
            </button>
            <button
              className="button primary"
              disabled={busy}
              onClick={() => {
                setDialog(true);
                setError("");
              }}
            >
              <Icon icon={CheckCheck} />
              {current?.assignments.length === 1 && memberById(current.assignments[0].memberId)?.employmentType === "freelancer" ? "Kirim tawaran ke" : "Tetapkan ke"} {names2}
            </button>
          </>
        }
      />
      <AssignmentScope />
      <FlowSteps current={3} />
      {replacement && <aside className="decision-banner warn"><span><strong>Simulasi penggantian penanggung jawab</strong><span>Alokasi lama tetap berlaku sampai keputusan ditetapkan. Untuk freelancer, perubahan baru berlaku setelah tawaran diterima.</span></span></aside>}
      <div className="toolbar">
        <div className="toggle" role="group" aria-label="Pilih skenario">
          {scenarios.map((s) => (
            <button key={s.key} className={current.key === s.key ? "selected" : ""} aria-pressed={current.key === s.key} onClick={() => setActive(s.key)}>
              {s.label}
            </button>
          ))}
        </div>
        <span className="small muted">Simulasi tidak mengubah data sampai kamu menetapkan.</span>
      </div>

      <section className="highlight-card" aria-label="Ringkasan dampak penugasan">
        <FluidArt className="highlight-art" style="streak" seed={19} w={720} h={360} />
        <div className="highlight-top">
          <span>Kalau ditugaskan ke {names2}</span>
          <Badge tone={crit ? "crit" : sim.conflicts.length ? "warn" : "ok"}>
            {crit ? "Ada konflik kritis" : sim.conflicts.length ? `${sim.conflicts.length} perlu diperhatikan` : "Aman"}
          </Badge>
        </div>
        <h2>{names2} menerima tambahan {hours(effort)}</h2>
        {mainRow && <p>{mainRow.after <= mainRow.available ? `Setelah penugasan, sisa waktunya ${hours(mainRow.available - mainRow.after)} dari ${hours(mainRow.available)} yang tersedia.` : `Beban melebihi waktu tersedia sebanyak ${hours(mainRow.after - mainRow.available)}. Pertimbangkan penerima lain atau penjadwalan ulang.`}</p>}
        <div className="comparison-grid decision-comparison">
          {mainRow && (
            <Metric
              label={`Beban ${mainRow.member.name.split(" ")[0]}`}
              before={hours(mainRow.before)}
              after={hours(mainRow.after)}
            />
          )}
          <Metric label="Konflik terdeteksi" before="0" after={String(sim.conflicts.length)} />
        </div>
        <details className="disclosure spaced"><summary>Dampak pada seluruh tim</summary><div className="comparison-grid decision-comparison spaced">
          <Metric label="Beban tertinggi anggota" before={percent(sim.peakBefore)} after={percent(sim.peakAfter)} />
          <Metric label="Rata-rata seluruh anggota" before={percent(sim.teamBefore, 1)} after={percent(sim.teamAfter, 1)} />
        </div></details>
      </section>

      <div className="split-detail spaced">
        <section className="card">
          <SectionTitle title={replacement ? "Anggota yang terdampak" : "Anggota yang menerima tugas"} subtitle="Batang atas sebelum, batang bawah sesudah penugasan." action={<button className="row-link" aria-expanded={showAllMembers} onClick={() => setShowAllMembers(value => !value)}>{showAllMembers ? replacement ? "Hanya anggota terdampak" : "Hanya penerima tugas" : "Lihat seluruh tim"}</button>} />
          <Paged items={showAllMembers ? sim.rows : sim.rows.filter(row => replacement ? row.added !== 0 : row.added > 0)} unit="anggota">
            {(paged) => (
              <div className="table-scroll stack-table">
                <table>
                  <thead>
                    <tr>
                      <th>Anggota</th>
                      <th>Sebelum → sesudah</th>
                      <th className="numeric">Perubahan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((r) => (
                      <tr key={r.member.id} className={r.added ? "row-highlight" : ""}>
                        <td>
                          <Person member={r.member} />
                        </td>
                        <td data-label="Beban">
                          <div className="compare-bars">
                            <div className="capacity-bar before">
                              <span style={{ width: `${Math.min(r.before / Math.max(r.available, 1), 1) * 100}%` }} />
                            </div>
                            <CapacityBar allocated={r.added < 0 ? r.after : r.before} available={r.available} added={Math.max(0, r.added)} />
                          </div>
                        </td>
                        <td data-label="Perubahan" className="numeric">
                          {r.added ? <strong>{r.added > 0 ? "+" : ""}{number(r.added)} jam</strong> : <span className="muted">Tetap</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Paged>
          <div className="legend spaced">
            <span>
              <span className="legend-square neutral" />
              Sebelum
            </span>
            <span>
              <span className="legend-square accent" />
              Teralokasi
            </span>
            <span>
              <span className="legend-square added" />
              Tambahan dari tugas ini
            </span>
          </div>
        </section>
        <section className="card">
          <SectionTitle title="Konflik & catatan" subtitle="Muncul sebelum keputusan, bukan sesudah tugas berjalan." />
          <ul className="conflict-list">
            {sim.conflicts.length ? (
              sim.conflicts.map((c) => (
                <li key={c.text} className={c.tone}>
                  <Icon icon={TriangleAlert} size={15} />
                  {c.text}
                </li>
              ))
            ) : (
              <li className="ok">
                <Icon icon={CircleCheck} size={15} />
                Tidak ada konflik kapasitas, tenggat, atau dependensi.
              </li>
            )}
          </ul>
          <p className="small muted spaced">
            Asumsi: kapasitas {number(hoursPerWeek)} jam per karyawan per periode, estimasi dari Analisis kebutuhan yang sudah dikonfirmasi ({hours(effort)}).
          </p>
        </section>
      </div>

      {dialog && (
        <Modal title={current?.assignments.length === 1 && memberById(current.assignments[0].memberId)?.employmentType === "freelancer" ? "Kirim tawaran freelancer" : "Tetapkan penugasan"} onClose={() => setDialog(false)}>
          <form onSubmit={(e) => void submit(e)}>
            <p className="dialog-summary">
              <strong>{task.title}</strong> ditugaskan ke{" "}
              {people.map((p) => `${p.name} (${hours(current.assignments.find((a) => a.memberId === p.id)!.hours)})`).join(" dan ")}. Karyawan menerima notifikasi dan bisa meminta tambahan waktu; freelancer bisa meminta perubahan.
            </p>
            {sim.conflicts.length > 0 && (
              <div className={`decision-banner ${crit ? "crit" : "warn"}`}>
                <Icon icon={TriangleAlert} />
                <span>
                  <strong>{sim.conflicts.length} catatan konflik</strong>
                  <span>Tetap bisa ditetapkan. Keputusan ada di tanganmu.</span>
                </span>
              </div>
            )}
            {isOverride && (
              <fieldset className="field">
                <legend className="field-label">Alasan memilih di luar tiga teratas (wajib)</legend>
                <div className="radio-pills">
                  {OVERRIDE_REASONS.map((r) => (
                    <label key={r.value}>
                      <input
                        type="radio"
                        name="reason"
                        checked={reason === r.value}
                        onChange={() => {
                          setReason(r.value);
                          setError("");
                        }}
                      />
                      {r.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <label className="field spaced">
              <span className="field-label">Catatan {reason === "lainnya" ? "(wajib)" : "(opsional)"}</span>
              <textarea
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setError("");
                }}
                placeholder="Mis. Bima pernah menangani SSO klinik ini."
              />
            </label>
            {error && (
              <p className="field-error spaced" role="alert">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              <button type="button" className="button secondary" onClick={() => setDialog(false)}>
                Batal
              </button>
              <button type="submit" className="button primary" disabled={busy}>
                <Icon icon={CheckCheck} />
                {busy ? "Menetapkan..." : `${current?.assignments.length === 1 && memberById(current.assignments[0].memberId)?.employmentType === "freelancer" ? "Kirim tawaran ke" : "Tetapkan ke"} ${names2}`}
              </button>
            </div>
            <p className="small muted spaced">Dicatat di Riwayat keputusan atas nama manajer, dengan preset {PRESETS[preset].label} dan lama keputusan untuk Laporan dampak.</p>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Metric({ label, before, after }: { label: string; before: string; after: string }) {
  return (
    <div className="comparison-metric">
      <div>{label}</div>
      <div className="comparison-values">
        <span>{before}</span>
        <span aria-hidden="true">→</span>
        <strong>{after}</strong>
      </div>
    </div>
  );
}
