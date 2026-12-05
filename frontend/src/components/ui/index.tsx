"use client";

import { lockScroll } from "@/lib/scroll-lock";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";

// Komponen dasar template Soft Op Dashboard (port dari implementasi acuan K-DASP).

export type Tone = "neutral" | "ok" | "warn" | "crit";

export function Icon({ icon: Glyph, size = 18, ...props }: { icon: LucideIcon; size?: number } & ComponentProps<"svg">) {
  return <Glyph size={size} strokeWidth={1.75} aria-hidden="true" {...props} />;
}

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`badge ${tone}`}><span className="status-dot" />{children}</span>;
}

/** Dialog modal native: focus trap & Esc bawaan browser, fokus dikembalikan saat ditutup. */
export function Modal({ title, onClose, children, className = "", footer }: { title: string; onClose: () => void; children: ReactNode; className?: string; footer?: ReactNode }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const unlock = lockScroll();
    element?.showModal();
    element?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });
    return () => { element?.close(); unlock(); active?.focus(); };
  }, []);
  return (
    <dialog ref={dialog} className={`modal ${className}`} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose(); }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <header className="modal-header"><h2 id={titleId}>{title}</h2><button type="button" className="icon-button" aria-label="Tutup dialog" onClick={onClose}><Icon icon={X} /></button></header>
      <div className="modal-body">
        {children}
      </div>
      {footer && <div className="modal-footer">{footer}</div>}
    </dialog>
  );
}

/** Aksi penghapusan selalu menyebut objek dan memberi pilihan aman terlebih dahulu. */
export function ConfirmRemoval({ title, children, label, busy, disabled = false, onConfirm, onClose }: { title: string; children: ReactNode; label: string; busy: boolean; disabled?: boolean; onConfirm: () => void; onClose: () => void }) {
  return <Modal title={title} onClose={onClose}>
    <div className="removal-summary">{children}</div>
    <div className="dialog-actions"><button type="button" className="button secondary" data-autofocus autoFocus disabled={busy} onClick={onClose}>Batal</button><button type="button" className="button danger" disabled={busy || disabled} onClick={onConfirm}>{busy ? "Menghapus..." : label}</button></div>
  </Modal>;
}
