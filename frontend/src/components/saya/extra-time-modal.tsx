"use client";
import { useState } from "react";
import { Clock3 } from "lucide-react";
import { Icon, Modal } from "@/components/ui";
import { ApiError } from "@/lib/api";
import type { Task } from "@/lib/demo/types";

export function ExtraTimeModal({ task, onClose, onSubmit }: { task: Task; onClose: () => void; onSubmit: (hours: number, reason: string) => Promise<void> | void }) {
  const [extra, setExtra] = useState("2");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal title="Minta tambahan waktu" onClose={onClose}>
      <form
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const h = Number(extra.replace(",", "."));
          if (!Number.isFinite(h) || h <= 0) return setError("Isi tambahan jam lebih dari 0.");
          if (reason.trim().length < 10) return setError("Tulis alasan minimal 10 karakter supaya manajer bisa menilai.");
          setBusy(true);
          try {
            await onSubmit(h, reason.trim());
          } catch (err) {
            setError(err instanceof ApiError ? err.message : "Gagal mengirim permintaan tambahan waktu.");
            setBusy(false);
          }
        }}
      >
        <p className="dialog-summary">
          Tenggat &quot;{task.title}&quot; tetap. Jam estimasimu bertambah setelah manajer menyetujui, bila perlu dari kapasitas cadangan tim.
        </p>
        <label className="field">
          <span className="field-label">Tambahan jam</span>
          <input className="input" type="number" inputMode="decimal" min="0.5" step="0.5" value={extra} onChange={(e) => { setExtra(e.target.value); setError(""); }} />
        </label>
        <label className="field spaced">
          <span className="field-label">Alasan (wajib)</span>
          <textarea
            value={reason}
            onChange={(e) => { setReason(e.target.value); setError(""); }}
            placeholder="Skenario uji bertambah setelah perubahan skema, perlu 2 jam lagi."
          />
        </label>
        {error && <p className="field-error spaced" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="button secondary" onClick={onClose}>
            Batal
          </button>
          <button type="submit" className="button primary" disabled={busy}>
            <Icon icon={Clock3} size={16} />
            {busy ? "Mengirim..." : "Kirim permintaan"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
