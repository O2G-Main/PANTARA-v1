"use client";
import { useState } from "react";
import { Modal, Badge } from "@/components/ui";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { DATA_MODE } from "@/lib/api";

export function ReplacementOffers() {
  const account = useSession();
  const { tasks, dispatch, now } = useDemo();
  const [opened, setOpened] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const offers = tasks.filter(task => task.status === "berjalan" && task.replacementOffer?.assignments.some(assignment => assignment.memberId === account?.memberId));
  const selected = offers.find(task => task.id === opened);
  if (!offers.length || DATA_MODE !== "mock") return null;
  function reply(accept: boolean) {
    if (!selected || !account?.memberId) return;
    if (!accept && reason.trim().length < 10) return setError("Jelaskan alasan minimal 10 karakter.");
    dispatch({ type: "replacementReply", id: selected.id, memberId: account.memberId, accept, actor: account.name, at: now, reason }); setOpened("");
  }
  return <section className="card spaced"><h2>Tawaran serah terima</h2><p className="muted small">Periksa konteks sebelum menerima. Beban baru berlaku setelah kamu setuju.</p>{offers.map(task => <div className="dna-row" key={task.id}><strong>{task.title}</strong><button type="button" className="button secondary" onClick={() => { setOpened(task.id); setReason(""); setError(""); }}>Periksa tawaran pengganti</button></div>)}{selected && <Modal title="Periksa serah terima" onClose={() => setOpened("")}><div className="work-form"><Badge tone="warn">Belum menambah beban kerjamu</Badge><h3>{selected.title}</h3><p>{selected.description}</p><p>{selected.pendingHandover?.note}</p>{selected.resultNote && <aside className="work-note"><strong>Hasil sementara</strong><p>{selected.resultNote}</p></aside>}{selected.checklist?.map(step => <p key={step.id}>{step.done ? "Selesai" : "Perlu dilanjutkan"}: {step.text}</p>)}<label className="field"><span className="field-label">Alasan jika menolak</span><textarea value={reason} onChange={event => setReason(event.target.value)} /></label>{error && <p role="alert" className="field-error">{error}</p>}<div className="dialog-actions"><button type="button" className="button secondary" onClick={() => setOpened("")}>Batal</button><button type="button" className="button secondary" onClick={() => reply(false)}>Tolak tawaran</button><button type="button" className="button primary" onClick={() => reply(true)}>Terima serah terima</button></div></div></Modal>}</section>;
}
