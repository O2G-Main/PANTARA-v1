"use client";
import { AssignmentScope } from "./assignment-scope";
import { ResolutionLauncher } from "./resolution";

import styles from "./candidates.module.css";
import { useCandidateRecommendations } from "./use-candidate-recommendations";
import { CandidateExplanation } from "./candidate-explanation";
import { RecommendationScore, RecommendationFactors, RecommendationWeights } from "./recommendation-score";
import { Paged } from "@/components/ui/pager";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, CircleAlert, CircleX, GitCompareArrows, Network, UserRoundSearch, UserX } from "lucide-react";
import { CandidateContext } from "./candidate-context";
import { CapacityBar, EmptyState, FlowSteps, PageHeading, Person, SectionTitle } from "@/components/app/parts";
import { Badge, Icon, Modal } from "@/components/ui";
import { FluidArt } from "@/components/ui/fluid-art";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { REJECT_REASONS } from "@/lib/demo/reasons";
import { NOW } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import type { Member, PresetId } from "@/lib/demo/types";
import { overrunFactor } from "@/lib/engine/capacity";
import { PRESETS, effectiveWeights, rankCandidates, TIE_GAP } from "@/lib/engine/score";
import { elapsedSince, hours, number, shortDate } from "@/lib/format";

/** F20: 1/2/3 memilih kandidat, Enter membuka simulasi. Tidak aktif saat fokus di kontrol atau dialog terbuka. */
function CandidateShortcuts({ hrefs, picked, onPick }: { hrefs: string[]; picked: number; onPick: (index: number) => void }) {
  const router = useRouter();
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      if ((e.target as HTMLElement | null)?.closest("input, select, textarea, button, a, summary, dialog, [contenteditable]")) return;
      const n = Number(e.key);
      if (n >= 1 && n <= hrefs.length) onPick(n - 1);
      else if (e.key === "Enter" && hrefs[picked]) router.push(hrefs[picked]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hrefs, onPick, picked, router]);
  return <p className="small muted">Pintasan: tekan <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> untuk memilih kandidat, <kbd>Enter</kbd> untuk simulasikan.</p>;
}

export function Candidates({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { taskById, canManageTask, assignableMembers: members, tasks, settings, names, flowStart, decisions, today, loading, dispatch } = useDemo();
  const router = useRouter();
  const storedTask = taskById(id);
  const [preset, setPreset] = useState<PresetId>(settings.preset);
  const recommendation = useCandidateRecommendations({
    taskId: id, preset,
    revision: JSON.stringify([storedTask, tasks, members, settings]),
    enabled: DATA_MODE === "api" && !!storedTask?.dna?.confirmed,
  });
  const remote = recommendation.data;
  const task = DATA_MODE === "api" && remote ? remote.task : storedTask;

  const [other, setOther] = useState(false);
  const [contextMember, setContextMember] = useState<Member | null>(null);
  const [picked, setPicked] = useState(0);
  const [factorsOpen, setFactorsOpen] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const flowStartedRef = useRef(false);

  useEffect(() => {
    dispatch({ type: "startFlow", id, at: Date.now() });
    if (DATA_MODE === "api" && !flowStartedRef.current) {
      flowStartedRef.current = true;
      void api.tasks.flowStart(id).catch(() => undefined);
    }
  }, [dispatch, id]);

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
  if (!task) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="Tugas tidak ditemukan"
        text={`Tidak ada tugas dengan ID ${id}.`}
        action={
          <Link className="button secondary" href="/tugas">
            Kembali ke Tugas
          </Link>
        }
      />
    );
  }
  if (!task.dna?.confirmed) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="Kebutuhan belum dikonfirmasi"
        text="Tinjau Analisis kebutuhan dulu supaya kandidat dihitung dari kebutuhan yang benar."
        action={
          <Link className="button primary" href={`/tugas/${id}/kebutuhan`}>
            Tinjau kebutuhan
          </Link>
        }
      />
    );
  }

  if (DATA_MODE === "api" && recommendation.status !== "ready") {
    return <div className="page-enter"><PageHeading title="Pilih penerima tugas" subtitle={task.title} />
      {recommendation.status === "error" ? <section className="card"><EmptyState icon={CircleAlert} title="Rekomendasi belum dapat dimuat" text={recommendation.message} action={<button type="button" className="button primary" onClick={recommendation.retry}>Coba lagi</button>} /><Link className="text-link spaced" href={`/tugas/${id}`}>Kembali ke tugas</Link></section>
        : <section className="card" role="status" aria-busy="true"><h2>Menghitung penerima yang sesuai</h2><p className="muted">Memeriksa keahlian, waktu tersedia dan beban kerja terbaru.</p><div className="answer-skeleton" aria-hidden="true"><div /><div /><div /></div></section>}
    </div>;
  }

  const replacement = Boolean(task.pendingHandover);
  const directory = remote ? [...remote.candidates.map(candidate => candidate.member), ...remote.filtered.map(candidate => candidate.member)] : members;
  const eligibleMembers = replacement ? directory.filter(member => !task.assignments.some(assignment => assignment.memberId === member.id)) : directory;
  const localRanked = DATA_MODE === "mock" ? rankCandidates(task, eligibleMembers, replacement ? tasks.filter(item => item.id !== task.id) : tasks, { ...settings, preset }, names, today) : null;
  const candidates = (remote?.candidates ?? localRanked?.candidates ?? []).filter(candidate=>members.some(member=>member.id===candidate.member.id));
  const filtered = (remote?.filtered ?? localRanked?.filtered ?? []).filter(candidate=>members.some(member=>member.id===candidate.member.id));
  const effort = remote ? remote.task.dna!.effortHours : localRanked!.effort;
  const w = remote ? remote.weights : effectiveWeights(preset, task.dna.complexity);
  const overrun = remote ? { factor: remote.overrun.ratio } : overrunFactor(tasks);
  const top = candidates.slice(0, 3);
  const best = top[0];
  const simHref = (memberId: string) => `/tugas/${id}/simulasi?karyawan=${memberId}&preset=${preset}`;

  async function reject(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!reason) {
      setError("Pilih alasan menolak rekomendasi.");
      return;
    }
    if (reason === "lainnya" && !note.trim()) {
      setError("Tulis alasannya.");
      return;
    }

    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        const res = await api.tasks.reject(id, {
          preset,
          reasonCode: reason,
          note: note.trim() || undefined,
        });
        dispatch({ type: "upsertTask", task: res.task });
        dispatch({ type: "reject", decision: res.decision });
        router.push(reason === "kebutuhan" ? `/tugas/${id}/kebutuhan` : `/tugas/${id}`);
      } catch (err) {
        setBusy(false);
        setError(err instanceof ApiError ? err.message : "Gagal menyimpan penolakan rekomendasi.");
      }
      return;
    }

    const ms = elapsedSince(flowStart[id]);
    dispatch({
      type: "reject",
      decision: {
        id: `KPT-${String(26 + decisions.length).padStart(3, "0")}`,
        taskId: id,
        memberIds: [],
        rank: null,
        rejected: true,
        preset,
        reasonCode: reason,
        note: note.trim() || undefined,
        decidedAt: new Date(Date.parse(NOW) + ms).toISOString(),
        decisionMs: ms,
        conflictsSeen: 0,
      },
    });
    if (reason === "tunda") dispatch({ type: "setStatus", id, status: "draf" });
    router.push(reason === "kebutuhan" ? `/tugas/${id}/kebutuhan` : `/tugas/${id}`);
  }

  return (
    <div className="page-enter">
      <PageHeading
        title="Pilih penerima tugas"
        subtitle={`${task.title} · perkiraan ${hours(effort)} · tenggat ${shortDate(task.dueDate)}`}
        actions={<>
          <ResolutionLauncher taskId={task.id} />
          {best && <Link className="button primary" href={simHref(best.member.id)}><Icon icon={GitCompareArrows} size={16} />Cek dampak ke {best.member.name.split(" ")[0]}</Link>}
          <details className="disclosure ux-options"><summary>Opsi penugasan lainnya</summary><div className="page-actions spaced">
            <button className="button secondary" onClick={() => { setRejecting(true); setError(""); }}><Icon icon={CircleX} size={16} />Tolak rekomendasi</button>
            <button className="button secondary" onClick={() => setOther(true)}><Icon icon={UserRoundSearch} size={16} />Pilih orang lain</button>
          </div></details>
        </>}
      />
      <AssignmentScope />
      <FlowSteps current={2} />
      {recommendation.explanations?.status === "unavailable" && remote?.recommendationId && <aside className="decision-banner warn spaced" role="status"><span><strong>Ringkasan penjelasan belum tersedia</strong><span>Persentase, alasan perhitungan dan peringatan tetap bisa digunakan.</span></span><button type="button" className="button secondary" onClick={recommendation.retryExplanations}>Coba muat ringkasan</button></aside>}
      {replacement && <aside className="decision-banner warn"><span><strong>Memilih pengganti</strong><span>{task.pendingHandover?.note} Penanggung jawab sebelumnya tetap berlaku sampai pengganti ditetapkan.</span></span><Link className="button secondary" href={`/tugas/${id}`}>Kembali tanpa mengganti</Link></aside>}
      <details className="disclosure card spaced"><summary>Prioritas penugasan dan rincian perhitungan</summary>
      <p className="small muted spaced">Prioritas {PRESETS[preset].label} sudah diterapkan. Ubah hanya bila ada pertimbangan lain.</p>
      <div className="toolbar spaced">
        <div className="toggle" role="group" aria-label="Prioritas penugasan">
          {(Object.keys(PRESETS) as PresetId[]).map((p) => (
            <button key={p} className={preset === p ? "selected" : ""} aria-pressed={preset === p} onClick={() => setPreset(p)}>
              {PRESETS[p].label}
            </button>
          ))}
        </div>
      </div>
      <RecommendationWeights weights={w} bonus={PRESETS[preset].spreadBonus} />
      <p className="small muted spaced">{PRESETS[preset].when}{preset === "seimbang" && task.dna.complexity >= 2 ? " · Keahlian lebih diutamakan karena tugas kompleks." : ""}</p>
      <p className="small muted">Selisih kurang dari {number(TIE_GAP * 100)} poin persentase kecocokan dianggap hampir sama. Bandingkan alasan dan beban kerja sebelum memilih.</p>
      <p className="small muted">Perkiraan {hours(effort)} dapat menjadi {hours(Math.round(effort * overrun.factor))} bila pekerjaan bertambah seperti riwayat sebelumnya.</p></details>
      <p className={`small muted ${styles.intro}`}>Kecocokan tugas merangkum keahlian, waktu, beban kerja, dan pengalaman. Bandingkan persentase bersama alasan di setiap kartu.</p>

      {!best ? (
        <section className="card">
          <EmptyState
            icon={UserX}
            title="Tidak ada kandidat yang lolos syarat wajib"
            text="Coba pecah tugas jadi lebih kecil, geser tenggat, atau lengkapi data ketersediaan anggota. Rincian syarat yang gagal ada di bawah."
          />
        </section>
      ) : (
        <>
          <section className="highlight-card" aria-label="Kandidat teratas">
            <FluidArt className="highlight-art" style="streak" seed={7} w={720} h={360} />
            <div className="highlight-top">
              <span>Disarankan untuk tugas ini</span>
            </div>
            <div className="highlight-row">
              <div>
                <h2>{best.member.name}</h2>
                <p>
                  {best.member.role} · beban {number(best.allocated)} → {number(best.allocated + effort)} dari {number(best.available)} jam
                </p>
              </div>
              <div>
                <RecommendationScore value={best.score} inverse />
                <p>{hours(Math.abs(best.available - best.allocated - effort))} {best.available - best.allocated - effort >= 0 ? "tersisa setelah penugasan" : "melebihi jam tersedia"}</p>
              </div>
            </div>
            {top[1]?.tiedWithPrev && (
              <p>
                Dua penerima teratas sama-sama layak. Bandingkan alasan kecocokan dan dampak penugasannya.
              </p>
            )}
            <ul className="highlight-list">
              {best.reasons.slice(0, 3).map((r) => (
                <li key={r}>
                  <Icon icon={Check} size={14} />
                  {r}
                </li>
              ))}
            </ul>
            <div>
              <Link className="button inverse" href={simHref(best.member.id)}>
                <span>Cek dampak ke {best.member.name.split(" ")[0]}</span>
                <span className="button-circle"><Icon icon={ArrowUpRight} size={15} /></span>
              </Link>
            </div>
          </section>
          <SectionTitle
            title={top.length === 1 ? "Satu kandidat lolos syarat" : `${top.length} kandidat teratas`}
            subtitle={candidates.length > top.length ? `Dari ${candidates.length} anggota yang memenuhi kebutuhan tugas` : `Semua anggota yang memenuhi kebutuhan tugas (${filtered.length} tidak memenuhi syarat)`}
          />
          {!rejecting && !other && !contextMember && <details className="disclosure"><summary>Pintasan keyboard</summary><CandidateShortcuts hrefs={top.map((c) => simHref(c.member.id))} picked={picked} onPick={setPicked} /></details>}
          <div className="candidate-grid">
            {top.map((c, i) => (
              <section key={c.member.id} className={`card candidate-card mesh mesh-${i}`} aria-current={picked === i ? "true" : undefined}>
                <div className="score-row">
                  <span className="rank-person">
                    <span className="rank">{i + 1}</span>
                    <Person member={c.member} />
                  </span>
                  <RecommendationScore value={c.score} />
                </div>
                {(i === 0 || c.tiedWithPrev) && (
                  <div className="chips">
                    {i === 0 && <Badge tone="ok">Disarankan</Badge>}
                    {c.tiedWithPrev && <Badge>Praktis setara dengan #{i}</Badge>}
                  </div>
                )}
                <CandidateExplanation candidate={c} explanations={recommendation.explanations} />
                <CapacityBar allocated={c.allocated} available={c.available} added={effort} />
                <ul className="reason-list">
                  {c.reasons.slice(0, 2).map((r) => (
                    <li key={r} className="ok-text">
                      <Icon icon={Check} size={13} />
                      <span className="muted">{r}</span>
                    </li>
                  ))}
                  {c.cautions.map((r) => (
                    <li key={r} className="warn-text">
                      <Icon icon={CircleAlert} size={13} />
                      {r}
                    </li>
                  ))}
                </ul>
                <details className="disclosure" open={factorsOpen}>
                  <summary onClick={event => { event.preventDefault(); setFactorsOpen(open => !open); }}>Mengapa disarankan?</summary>
                  <RecommendationFactors factors={c.factors} weights={w} />
                </details>
                <div className="candidate-actions">
                  <button type="button" className="button secondary" aria-label={`Lihat konteks ${c.member.name}`} onClick={() => setContextMember(c.member)}><Icon icon={Network} size={16} />Lihat konteks</button>
                  <Link className="button secondary" href={simHref(c.member.id)}>
                    <Icon icon={GitCompareArrows} size={16} />
                    Cek dampak ke {c.member.name.split(" ")[0]}
                  </Link>
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      <details className="card disclosure spaced" open={!best}>
        <summary>Tidak lolos syarat wajib ({filtered.length})</summary>
        <Paged items={filtered} unit="anggota">
          {(paged) => (
            <div className="table-scroll stack-table">
              <table>
                <thead>
                  <tr>
                    <th>Anggota</th>
                    <th>Syarat yang tidak terpenuhi</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((f) => (
                    <tr key={f.member.id}>
                      <td>
                        <Person member={f.member} />
                      </td>
                      <td data-label="Alasan">{f.failures.join(" · ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Paged>
        <p className="small muted spaced">
          Syarat wajib: ketersediaan terisi, sisa kapasitas ≥ separuh estimasi, level kompetensi ≥ level dibutuhkan − {settings.levelTolerance}, tidak melewati batas kerja mingguan, tidak cuti sebelum tenggat. Atur di{" "}
          <Link className="inline-link" href="/pengaturan/rekomendasi">
            Aturan rekomendasi
          </Link>
          .
        </p>
      </details>

      {contextMember && <CandidateContext key={contextMember.id} member={contextMember} current={task} onClose={() => setContextMember(null)} />}
      {other && (
        <Modal title="Pilih orang lain" onClose={() => setOther(false)}>
          <p className="dialog-summary">Memilih di luar kandidat teratas tetap boleh. Alasannya akan diminta saat menetapkan dan dipakai untuk mengkalibrasi bobot.</p>
          <div className="notification-list">
            {eligibleMembers
              .filter((m) => !top.some((t) => t.member.id === m.id))
              .map((m) => {
                const fail = filtered.find((f) => f.member.id === m.id);
                return (
                  <Link key={m.id} href={simHref(m.id)} onClick={() => setOther(false)}>
                    <span>
                      <strong>{m.name}</strong>
                      <span>{fail ? `Tidak lolos: ${fail.failures[0]}` : "Lolos syarat, di luar tiga teratas"}</span>
                    </span>
                    {fail ? <Badge tone="warn">Override</Badge> : <Icon icon={ArrowUpRight} />}
                  </Link>
                );
              })}
          </div>
        </Modal>
      )}
      {rejecting && (
        <Modal title="Tolak rekomendasi" onClose={() => setRejecting(false)}>
          <form onSubmit={(e) => void reject(e)}>
            <p className="dialog-summary">
              Tugas <strong>{task.title}</strong> tidak ditugaskan sekarang. Penolakan dan alasannya dicatat di Riwayat keputusan dan Laporan dampak untuk mengkalibrasi bobot.
            </p>
            <fieldset className="field">
              <legend className="field-label">Alasan (wajib)</legend>
              <div className="radio-pills">
                {REJECT_REASONS.map((r) => (
                  <label key={r.value}>
                    <input
                      type="radio"
                      name="reject-reason"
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
            <label className="field spaced">
              <span className="field-label">Catatan {reason === "lainnya" ? "(wajib)" : "(opsional)"}</span>
              <textarea
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setError("");
                }}
                placeholder="Mis. Bima sedang ditarik ke proyek klien lain minggu ini."
              />
            </label>
            {error && (
              <p className="field-error spaced" role="alert">
                {error}
              </p>
            )}
            <div className="dialog-actions">
              <button type="button" className="button secondary" onClick={() => setRejecting(false)}>
                Batal
              </button>
              <button type="submit" className="button primary" disabled={busy}>
                <Icon icon={CircleX} size={16} />
                {busy ? "Menyimpan..." : "Tolak rekomendasi"}
              </button>
            </div>
            <p className="small muted spaced">
              {reason === "kebutuhan"
                ? "Setelah ini kamu diarahkan ke Analisis kebutuhan untuk mengubah kebutuhan."
                : reason === "tunda"
                  ? "Tugas dipindah ke draf."
                  : "Tugas tetap di daftar belum ditugaskan."}
            </p>
          </form>
        </Modal>
      )}
    </div>
  );
}
