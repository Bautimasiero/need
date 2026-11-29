"use client";
import { useEffect, useRef } from "react";

// Diálogo nativo (<dialog>): atrapa el foco, se cierra con Esc y es accesible.
export function ConfirmDialog({ open, title, children, confirmLabel, cancelLabel = "Cancelar", onConfirm, onCancel, busy }) {
  const ref = useRef(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref} className="dialog" aria-labelledby="confirm-title"
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
    >
      <h2 id="confirm-title">{title}</h2>
      {children}
      <div className="actions">
        <button type="button" className="btn secondary" onClick={onCancel} autoFocus>{cancelLabel}</button>
        <button type="button" className="btn yes" onClick={onConfirm} disabled={busy}>
          {busy ? "Confirmando…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
