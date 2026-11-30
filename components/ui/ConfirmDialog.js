"use client";
import { useEffect, useId, useRef } from "react";

// Diálogo nativo (<dialog>): atrapa el foco, se cierra con Esc y es accesible.
// tone: "yes" (acción positiva, azul) | "danger" (acción que descarta algo, malbec)
export function ConfirmDialog({
  open, title, children, confirmLabel, cancelLabel = "Cancelar", onConfirm, onCancel, busy, tone = "yes",
}) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref} className="dialog" aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onCancel(); }}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
      <div className="actions">
        <button type="button" className="btn secondary" onClick={onCancel} autoFocus>{cancelLabel}</button>
        <button type="button" className={`btn ${tone === "danger" ? "danger" : "yes"}`} onClick={onConfirm} disabled={busy}>
          {busy ? "Confirmando…" : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
