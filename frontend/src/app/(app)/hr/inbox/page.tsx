"use client";

import { useSearchParams } from "next/navigation";
import { RequestThread } from "@/components/hr/request-thread";
import { HrSectionNav } from "@/components/hr/section-nav";
import { requestCategories, requestStatus, requestStatusLabels } from "@/lib/hr/request-flow";
import { updateQuery } from "@/lib/hr/query";
import { useCallback, useEffect, useState } from "react";
import { CalendarOff, Inbox } from "lucide-react";
import { EmptyState, PageHeading, Person, SectionTitle } from "@/components/app/parts";
import { Badge, Icon } from "@/components/ui";
import { Paged } from "@/components/ui/pager";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import type { Member } from "@/lib/demo/types";
import { decideLeave, leaveStatus } from "@/lib/engine/leave";
import { shortDate } from "@/lib/format";
import styles from "./inbox.module.css";

export default function HrInbox() {
  const { hrRequests = [], members, dispatch, loading, error: loadError, now } = useDemo();
  const leaveQueue = members.flatMap((m) => (m.leaveRequests ?? []).filter((r) => r.hr === "menunggu" && leaveStatus(r) === "menunggu").map((r) => ({ m, r })));
  const waitingManager = members.flatMap(member => (member.leaveRequests ?? []).filter(request => request.hr === "disetujui" && request.manager === "menunggu").map(request => ({ member, request })));
  const params = useSearchParams();
  const rawFilter = params.get("filter");
  const filter = rawFilter === "pending" || rawFilter === "unread" || (DATA_MODE === "mock" && rawFilter === "waiting") ? rawFilter : "";
  const pending = filter === "pending";
  const [busyReqId, setBusyReqId] = useState<string | null>(null);
  const [busyLeaveId, setBusyLeaveId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const selected = params.get("request");
  const setSelected = (request: string | null) => updateQuery({ request: request ?? "" });
  const shown = hrRequests.filter(item => pending ? requestStatus(item) === "hr" : filter === "waiting" ? requestStatus(item) === "sender" : filter !== "unread" || !item.read);
  const current = hrRequests.find((item) => item.id === selected);

  const markRead = useCallback(
    (id: string) => {
      dispatch({ type: "readHrRequest", id });
      if (DATA_MODE === "api") {
        void api.hr.markRequestRead(id).catch(() => {});
      }
    },
    [dispatch],
  );

  async function markHandled(id: string) {
    if (busyReqId) return;
    setError("");
    if (DATA_MODE === "api") {
      setBusyReqId(id);
      try {
        await api.hr.handleRequest(id);
        dispatch({ type: "handleHrRequest", id });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal menandai pengajuan selesai.");
      } finally {
        setBusyReqId(null);
      }
      return;
    }
    dispatch({ type: "handleHrRequest", id });
  }

  async function decideHrLeave(m: Member, reqId: string, approve: boolean) {
    if (busyLeaveId) return;
    setError("");
    if (DATA_MODE === "api") {
      setBusyLeaveId(reqId);
      try {
        const res = await api.hr.decideLeave(reqId, approve);
        dispatch({ type: "upsertMember", member: res.member });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal memproses pengajuan cuti.");
      } finally {
        setBusyLeaveId(null);
      }
      return;
    }
    dispatch({ type: "upsertMember", member: decideLeave(m, reqId, "hr", approve) });
  }

  useEffect(() => {
    if (current && !current.read) markRead(current.id);
  }, [current, markRead]);

  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#cuti-")) return;
    const row = document.getElementById(hash.slice(1));
    row?.scrollIntoView({ block: "center" });
    row?.focus({ preventScroll: true });
  }, [leaveQueue.length]);

  const views = { "": "Semua", pending: "Perlu ditindaklanjuti", ...(DATA_MODE === "mock" ? { waiting: "Menunggu pengirim" } : {}), unread: "Belum dibaca" };
  return <div className="page-enter"><PageHeading title="Inbox HR" subtitle="Tinjau pengajuan yang dikirim ke HR." />
    <HrSectionNav route="/hr/inbox" />
    <div className={`toggle ${styles.filters}`} role="group" aria-label="Filter inbox">
      {Object.entries(views).map(([key, label]) => {
        const active = filter === key;
        return <button type="button" key={key} className={active ? "selected" : ""} aria-pressed={active} onClick={() => updateQuery({ filter: key })}>{label}</button>;
      })}
    </div>
    {(error || loadError) && <p className="field-error spaced" role="alert">{error || loadError}</p>}
    {current && <section className="card spaced"><SectionTitle title={current.title} subtitle={current.sender + " · " + current.senderRole} action={<button type="button" className="button secondary" onClick={() => setSelected(null)}>Tutup detail</button>} /><p style={{ whiteSpace: "pre-wrap" }}>{current.description}</p>
      {DATA_MODE === "mock" && <RequestThread key={current.id} role="hr" request={current} send={text => dispatch({
        type: "postHrMessage", id: current.id, message: { kind: "question", text, at: now },
      })} />}
      {current.handled ? <p role="status" className="spaced"><Badge tone="ok">Sudah ditindaklanjuti</Badge></p> : <div className="form-actions"><button type="button" className="button primary" disabled={busyReqId === current.id} onClick={() => void markHandled(current.id)}>Tandai sudah ditindaklanjuti</button></div>}</section>}
    <section className="card spaced"><SectionTitle title="Pengajuan masuk" subtitle={`${hrRequests.filter((item) => !item.read).length} belum dibaca`} />

      {shown.length ? <Paged items={shown} unit="pengajuan">{(paged) => <div className="table-scroll stack-table spaced"><table><thead><tr><th>Pengajuan</th><th>Pengirim</th><th>Waktu</th><th>Status</th><th className="numeric">Aksi</th></tr></thead><tbody>{paged.map((item) => <tr key={item.id}><td><strong>{item.title}</strong>{item.category && DATA_MODE === "mock" && <p className="small muted">{requestCategories[item.category]}</p>}</td><td data-label="Pengirim">{item.sender} · {item.senderRole}</td><td data-label="Waktu">{new Date(item.createdAt).toLocaleString("id-ID")}</td><td data-label="Status"><Badge tone={item.handled ? "ok" : item.read ? "neutral" : "warn"}>{DATA_MODE === "mock" ? requestStatusLabels[requestStatus(item)] : item.handled ? "Ditindaklanjuti" : item.read ? "Dibaca" : "Baru"}</Badge></td><td className="numeric"><button type="button" className="button secondary" onClick={() => { setSelected(item.id); markRead(item.id); }}>Buka</button></td></tr>)}</tbody></table></div>}</Paged> : loading ? <p className="spaced" role="status">Memuat pengajuan…</p> : <EmptyState icon={Inbox} title={pending ? leaveQueue.length ? "Tidak ada pengajuan umum yang menunggu" : "Tidak ada pengajuan yang menunggu HR" : filter === "waiting" ? "Tidak ada pengajuan yang menunggu pengirim" : filter === "unread" ? "Semua pengajuan umum sudah dibaca" : "Belum ada pengajuan umum"} text={pending && leaveQueue.length ? "Lanjutkan ke daftar pengajuan cuti di bawah." : "Pengajuan baru yang dikirim ke HR akan muncul di sini."} />}
    </section>
    {filter !== "unread" && filter !== "waiting" && leaveQueue.length > 0 && <section className="card spaced"><span id="pengajuan-cuti" /><SectionTitle title="Pengajuan cuti" subtitle="Cuti berlaku setelah manajer dan HR sama-sama setuju." action={<Badge tone="warn">{leaveQueue.length} menunggu</Badge>} />
      {leaveQueue.map(({ m, r }) => <div key={r.id} id={"cuti-" + encodeURIComponent(r.id)} tabIndex={-1} className="dna-row"><span><Person member={m} />
        <span className="table-sub with-icon"><Icon icon={CalendarOff} size={13} />{r.type} · {shortDate(r.start)}{r.end !== r.start ? ` - ${shortDate(r.end)}` : ""} · Manajer: {r.manager}</span>
        <span className="table-sub">{r.reason}</span></span>
        <span className="page-actions">
          <button type="button" className="button secondary" disabled={busyLeaveId === r.id} onClick={() => void decideHrLeave(m, r.id, false)}>Tolak</button>
          <button type="button" className="button primary" disabled={busyLeaveId === r.id} onClick={() => void decideHrLeave(m, r.id, true)}>Setujui</button>
        </span></div>)}
    </section>}
    {!pending && filter !== "unread" && filter !== "waiting" && waitingManager.length > 0 && <section className="card spaced"><SectionTitle title="Menunggu manajer" subtitle="HR sudah menyetujui pengajuan ini." />{waitingManager.map(({ member, request }) => <p key={request.id}>{member.name} · {shortDate(request.start)} sampai {shortDate(request.end)} · Menunggu manajer</p>)}</section>}
  </div>;
}
