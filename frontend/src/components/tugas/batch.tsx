"use client";
import { AssignmentScope } from "./assignment-scope";
import { ResolutionLauncher } from "./resolution";

import { Paged } from "@/components/ui/pager";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCheck, CircleAlert } from "lucide-react";
import { EmptyState, PageHeading, Person, CapacityBar } from "@/components/app/parts";
import { Badge, Icon, Modal } from "@/components/ui";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { NOW } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import { allocateBatch, type BatchPair } from "@/lib/engine/batch";
import { groupBatchPairs, recipientImpact, normalizeBatchReview } from "@/lib/batch-presentation";
import { hours, percent, shortDate } from "@/lib/format";
import styles from "./batch.module.css";

export function BatchAllocation() {
  const { tasks, canManageTask, assignableMembers: members, settings, names, today, memberById, decisions, dispatch, reload } = useDemo();
  const router = useRouter();
  const [remotePairs, setRemotePairs] = useState<BatchPair[] | null>(null);
  const [localFallbackFor, setLocalFallbackFor] = useState("");
  const [picked, setPicked] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  useEffect(() => {
    if (DATA_MODE !== "api") return;
    let active = true;
    api.tasks
      .batchPreview(settings.preset)
      .then((res) => {
        if (!active) return;
        setRemotePairs((res.pairs ?? []).map(pair => ({ ...pair, review: normalizeBatchReview(pair.review) })));
        setLocalFallbackFor("");
        setPicked((res.pairs ?? []).filter((p) => p.memberId).map((p) => p.task.id));
      })
      .catch(() => {
        if (active) {
          setRemotePairs(null);
          setLocalFallbackFor(`${settings.preset}:${tasks.length}`);
        }
      });
    return () => {
      active = false;
    };
  }, [settings.preset, tasks.length]);

  const open = tasks.filter((t) => t.status === "belum" && t.dna?.confirmed && canManageTask(t));
  const unconfirmed = tasks.filter((t) => t.status === "belum" && !t.dna?.confirmed);
  const pairs = remotePairs?.filter(pair=>canManageTask(pair.task)) ?? allocateBatch(open, members, tasks, settings, names, today);
  const reviewing = pairs.find(pair => pair.task.id === reviewingId);
  const selectableIds = pairs.filter(p => p.memberId && members.some(member=>member.id===p.memberId)).map(p => p.task.id);
  const selectedIds = (picked ?? selectableIds).filter(id => selectableIds.includes(id));
  const allSelected = selectableIds.length > 0 && selectedIds.length === selectableIds.length;

  const { recipients, unresolved } = groupBatchPairs(pairs, members, tasks);
  const selectedRecipients = recipients.filter(group => recipientImpact(group, selectedIds).selected.length > 0).length;
  const overloaded = recipients.filter(group => recipientImpact(group, selectedIds).excess > 0).length;
  const rows = [...recipients.flatMap(group => group.pairs.map(pair => ({ pair, group }))), ...unresolved.map(pair => ({ pair, group: null }))];
  const pickTask = (id: string, selected: boolean) => setPicked(selected ? [...new Set([...selectedIds, id])] : selectedIds.filter(value => value !== id));

  async function assignPicked() {
    if (busy || !selectedIds.length) return;
    setError("");
    if (DATA_MODE === "api") {
      setBusy(true);
      try {
        const items = pairs
          .filter((p) => p.memberId && selectedIds.includes(p.task.id))
          .map((p) => ({
            taskId: p.task.id,
            memberId: p.memberId!,
            hours: p.task.dna?.effortHours ?? p.task.remainingHours ?? 4,
          }));
        await api.tasks.batchCommit({ preset: settings.preset, items });
        await reload();
        router.push("/tugas");
      } catch (err) {
        setBusy(false);
        setError(err instanceof ApiError ? err.message : "Gagal menyimpan penugasan massal.");
      }
      return;
    }

    setBusy(true);
    let n = decisions.length;
    for (const p of pairs) {
      if (!p.memberId || !selectedIds.includes(p.task.id)) continue;
      n += 1;
      dispatch({
        type: "assign",
        id: p.task.id,
        assignments: [{ memberId: p.memberId, hours: p.task.dna?.effortHours ?? 0 }],
        decision: {
          id: `KPT-${String(26 + n).padStart(3, "0")}`,
          taskId: p.task.id,
          memberIds: [p.memberId],
          rank: 1,
          preset: settings.preset,
          note: "Penugasan massal",
          decidedAt: NOW,
          decisionMs: 3 * 60_000,
          conflictsSeen: 0,
        },
      });
    }
    router.push("/tugas");
  }

  return (
    <div className="page-enter">
      <PageHeading
        title="Penugasan massal"
        subtitle="Centang tugas yang ingin dibagikan, periksa penerimanya, lalu tetapkan."
      />
      {DATA_MODE === "api" && localFallbackFor === `${settings.preset}:${tasks.length}` && (
        <div className="decision-banner warn spaced" role="status">
          <Icon icon={CircleAlert} />
          <span><strong>Mode fallback lokal</strong><span>Pratinjau dihitung di browser karena server tidak merespons. Alokasi lokal memakai urutan prioritas dan tenggat, bukan optimasi server.</span></span>
        </div>
      )}
      <AssignmentScope />
      {error && (
        <p className="login-alert spaced" role="alert">
          <Icon icon={CircleAlert} size={16} />
          {error}
        </p>
      )}
      {pairs.length > 0 ? <section className={`card ${styles.proposals}`} aria-label="Usulan penerima">
        <div className={styles.toolbar}><label className="check-row"><input type="checkbox" checked={allSelected} disabled={busy || !selectableIds.length} ref={element => { if (element) element.indeterminate = selectedIds.length > 0 && !allSelected; }} onChange={event => setPicked(event.target.checked ? selectableIds : [])} /><span>Centang semua</span></label><span>{selectedIds.length} dari {selectableIds.length} tugas dipilih · termasuk halaman lain</span></div>
        {overloaded > 0 && <p className={styles.attention} role="status"><CircleAlert size={16} aria-hidden="true" />{overloaded} penerima melebihi kapasitas. Kurangi tugas yang dicentang.</p>}
        <Paged items={rows} size={10} unit="tugas" compact>{page => <div className={styles.tableScroll} role="region" aria-label="Tabel pembagian tugas" tabIndex={0}><table className={styles.table}><caption className="sr-only">Usulan pembagian tugas. Beban akhir menghitung seluruh tugas yang dicentang untuk penerima yang sama.</caption><thead><tr><th scope="col">Tugas</th><th scope="col" id="batch-recipient-heading">Penerima</th><th scope="col" id="batch-load-heading">Beban akhir<small>Semua tugas yang dicentang</small></th></tr></thead><tbody>{page.map(({ pair, group }) => {
          const load = group ? recipientImpact(group, selectedIds) : null;
          return <tr key={pair.task.id} data-batch-task={pair.task.id}>
            <td><label className={styles.taskCell}><span className={styles.taskPick}><input type="checkbox" disabled={busy || !group} checked={selectedIds.includes(pair.task.id)} aria-label={`Pilih ${pair.task.title}`} onChange={event => pickTask(pair.task.id, event.target.checked)} /></span><span className={styles.taskCopy}><strong>{pair.task.title}</strong><small>{hours(pair.task.dna?.effortHours ?? 0)} · Tenggat {shortDate(pair.task.dueDate)}</small></span></label></td>
            {group && load ? <>
              <td><div className={styles.recipient}><Person member={group.member} sub="" /><span className={styles.match} title="Kecocokan merangkum keahlian, waktu, beban kerja dan pengalaman; bukan peluang keberhasilan."><Badge>Kecocokan {percent(pair.score)}</Badge></span></div></td>
              <td><div className={styles.load} data-batch-load={group.member.id}>{load.available !== null && load.available > 0 ? <CapacityBar allocated={load.total} available={load.available} /> : <><strong>{hours(load.total)}</strong><span className="muted">{load.available === null ? "Ketersediaan belum diisi" : "Tidak ada jam tersedia"}</span></>}</div></td>
            </> : <><td><div className={styles.unassigned}><Badge tone="warn">Belum ada penerima</Badge></div></td><td className={styles.detailsCell}><button type="button" className={`button secondary ${styles.detailsButton}`} aria-haspopup="dialog" aria-label={`Lihat rincian: ${pair.task.title}`} onClick={() => setReviewingId(pair.task.id)}>Lihat rincian</button></td></>}

          </tr>;

        })}</tbody></table></div>}</Paged>
        <footer className={styles.commitBar}><p role="status">{selectedIds.length ? `${selectedIds.length} tugas untuk ${selectedRecipients} orang` : "Belum ada tugas dipilih"}</p><button type="button" className="button primary" disabled={!selectedIds.length || busy} onClick={() => void assignPicked()}>{busy ? "Menetapkan..." : `Tetapkan ${selectedIds.length} tugas`}</button></footer>
      </section> : <EmptyState icon={CheckCheck} title="Belum ada tugas yang siap dibagikan" text={unconfirmed.length ? "Konfirmasi kebutuhan tugas di bawah agar dapat ikut penugasan massal." : "Tambahkan tugas atau periksa kembali daftar tugas Anda."} action={<Link className="button secondary" href="/tugas">Kembali ke Tugas</Link>} />}
      {unconfirmed.length > 0 && (
        <section className={`card ${styles.needsReview}`} aria-labelledby="batch-needs-title">
          <div className={styles.needsHeading}>
            <span className={styles.needsIcon} aria-hidden="true"><CircleAlert size={18} /></span>
            <div><h2 id="batch-needs-title">Perlu konfirmasi kebutuhan</h2><p className="small muted">Periksa kebutuhan tugas berikut agar bisa ikut penugasan massal.</p></div>
            <Badge tone="warn">{unconfirmed.length} tugas</Badge>
          </div>
          <Paged items={unconfirmed} size={5} unit="tugas perlu konfirmasi" compact>{paged => (
            <ul className={styles.needsList}>{paged.map(task => <li key={task.id}>
              <div><strong>{task.title}</strong><span className="mono">{task.id}</span></div>
              <Link className="button secondary" href={`/tugas/${task.id}/kebutuhan`} aria-label={`Periksa kebutuhan: ${task.title}`}>Periksa kebutuhan</Link>
            </li>)}</ul>
          )}</Paged>
        </section>
      )}

      {reviewing && <Modal title="Kendala penugasan" onClose={() => setReviewingId(null)} className={styles.reviewModal}>
        <div className={styles.reviewContent}>
          <p className={styles.reviewTask}>{reviewing.task.title}</p>
          <ResolutionLauncher taskId={reviewing.task.id} />
          <section className={styles.reviewSummary} aria-label="Alasan belum ada penerima"><CircleAlert size={17} aria-hidden="true" /><p>{reviewing.review?.summary || reviewing.reason || "Penjelasan belum tersedia dari server. Tugas belum dapat ditetapkan."}</p></section>
          <section className={styles.reviewCandidates} aria-label="Profil untuk ditinjau">
            {reviewing.review?.candidates?.length ? <ul className={styles.candidateList}>{reviewing.review.candidates.map(candidate => {
              const member = memberById(candidate.memberId);
              if (!member) return <li key={candidate.memberId}><p className={styles.reviewHint}>Profil tidak tersedia dalam akses Anda.</p></li>;
              return <li key={candidate.memberId}><Person member={member} />
                {candidate.reasons.length > 0 && <div className={styles.candidateReasons}><h4>Yang sesuai</h4><ul>{candidate.reasons.map((reason, index) => <li key={index}>{reason}</li>)}</ul></div>}
                <div className={styles.candidateBlockers}><h4>Kendala</h4>{candidate.blockers.length ? <ul>{candidate.blockers.map((reason, index) => <li key={index}>{reason}</li>)}</ul> : <p>Rincian kendala belum tersedia.</p>}</div>
              </li>;
            })}</ul> : <p className={styles.reviewHint}>Profil pembanding belum tersedia.</p>}
          </section>
        </div>
      </Modal>}

    </div>
  );
}
