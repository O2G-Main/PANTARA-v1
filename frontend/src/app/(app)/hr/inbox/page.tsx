"use client";
import { ResolutionInbox } from "@/components/tugas/resolution";

import { useSearchParams } from "next/navigation";
import { updateQuery } from "@/lib/hr/query";
import { useCallback, useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import { EmptyState, PageHeading, SectionTitle } from "@/components/app/parts";
import { Badge } from "@/components/ui";
import { Paged } from "@/components/ui/pager";
import { api, ApiError, DATA_MODE } from "@/lib/api";
import { useDemo } from "@/lib/demo/store";
import { leaveStatus } from "@/lib/engine/leave";
import Link from "next/link";

export default function HrInbox() {
  const { hrRequests = [], members, resolutionPlans = [], dispatch } = useDemo();
  const leaveQueue = members.flatMap((m) => (m.leaveRequests ?? []).filter((r) => r.hr === "menunggu" && leaveStatus(r) === "menunggu").map((r) => ({ m, r })));
  const waitingManager = members.flatMap(member => (member.leaveRequests ?? []).filter(request => request.hr === "disetujui" && request.manager === "menunggu").map(request => ({ member, request })));
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [busyReqId, setBusyReqId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const selected = useSearchParams().get("request");
  const setSelected = (request: string | null) => updateQuery({ request: request ?? "" });
  const shown = filter === "all" ? hrRequests : hrRequests.filter((item) => !item.read);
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

  useEffect(() => {
    if (current && !current.read) markRead(current.id);
  }, [current, markRead]);

  return <div className="page-enter"><PageHeading title="Inbox HR" subtitle="Tinjau pengajuan yang dikirim ke HR." />
    <ResolutionInbox />
    {error && <p className="field-error spaced" role="alert">{error}</p>}
    {current && <section className="card spaced"><SectionTitle title={current.title} subtitle={current.sender + " · " + current.senderRole} action={<button type="button" className="button secondary" onClick={() => setSelected(null)}>Tutup detail</button>} /><p style={{ whiteSpace: "pre-wrap" }}>{current.description}</p>{current.handled ? <p role="status" className="spaced"><Badge tone="ok">Sudah ditindaklanjuti</Badge></p> : <div className="form-actions"><button type="button" className="button primary" disabled={busyReqId === current.id} onClick={() => void markHandled(current.id)}>Tandai sudah ditindaklanjuti</button></div>}</section>}
    {(hrRequests.length > 0 || !resolutionPlans.some(p=>p.approvals.some(a=>a.kind === "hr") && !["draft","cancelled"].includes(p.status))) && <section className="card spaced"><SectionTitle title="Pengajuan masuk" subtitle={`${hrRequests.filter((item) => !item.read).length} belum dibaca`} />
      <div className="toggle" role="group" aria-label="Filter inbox"><button className={filter === "all" ? "selected" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>Semua</button><button className={filter === "unread" ? "selected" : ""} aria-pressed={filter === "unread"} onClick={() => setFilter("unread")}>Belum dibaca</button></div>
      {shown.length ? <Paged items={shown} unit="pengajuan">{(paged) => <div className="table-scroll stack-table spaced"><table><thead><tr><th>Pengajuan</th><th>Pengirim</th><th>Waktu</th><th>Status</th><th className="numeric">Aksi</th></tr></thead><tbody>{paged.map((item) => <tr key={item.id}><td><strong>{item.title}</strong></td><td data-label="Pengirim">{item.sender} · {item.senderRole}</td><td data-label="Waktu">{new Date(item.createdAt).toLocaleString("id-ID")}</td><td data-label="Status"><Badge tone={item.handled ? "ok" : item.read ? "neutral" : "warn"}>{item.handled ? "Ditindaklanjuti" : item.read ? "Dibaca" : "Baru"}</Badge></td><td className="numeric"><button type="button" className="button secondary" onClick={() => { setSelected(item.id); markRead(item.id); }}>Buka</button></td></tr>)}</tbody></table></div>}</Paged> : <EmptyState icon={Inbox} title="Belum ada pengajuan" text="Pengajuan yang dikirim ke HR akan muncul di sini." />}
    </section>}
    {(leaveQueue.length > 0 || waitingManager.length > 0) && <section className="card spaced" id="pengajuan-cuti"><SectionTitle title="Pengajuan cuti" subtitle={`${leaveQueue.length} perlu keputusan HR · ${waitingManager.length} menunggu Manager`} action={<Link className="button secondary" href="/cuti">Kelola cuti</Link>} /></section>}

  </div>;
}
