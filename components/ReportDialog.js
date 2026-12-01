"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Alert } from "./ui/Alert";
import { REPORT_REASONS } from "../services/safetyService";

// Reportar a otra persona con un motivo. Por defecto también la bloquea.
export function ReportDialog({ open, name, onSubmit, onCancel }) {
  const ref = useRef(null);
  const id = useId();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { setReason(""); setDetails(""); setAlsoBlock(true); setError(""); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);

  const submit = async (e) => {
    e.preventDefault();
    if (!reason) return setError("Elegí un motivo.");
    setBusy(true);
    setError("");
    try {
      await onSubmit({ reason, details, alsoBlock });
    } catch {
      setError("No se pudo enviar el reporte. Probá de nuevo.");
    }
    setBusy(false);
  };

  return (
    <dialog ref={ref} className="dialog" aria-labelledby={`${id}-t`} onCancel={(e) => { e.preventDefault(); onCancel(); }}>
      <form onSubmit={submit}>
        <h2 id={`${id}-t`}>Reportar a {name}</h2>
        <p>Lo revisa el equipo de Need. {name} no se entera de que lo reportaste.</p>
        <fieldset className="reasons">
          <legend className="label">¿Qué pasó?</legend>
          {REPORT_REASONS.map((r) => (
            <label key={r.id} className="reason">
              <input type="radio" name={`${id}-reason`} value={r.id} checked={reason === r.id} onChange={() => { setReason(r.id); setError(""); }} />
              <span>{r.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="field" style={{ marginTop: 14 }}>
          <label htmlFor={`${id}-d`}>Contanos más (opcional)</label>
          <textarea id={`${id}-d`} className="textarea" rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} />
        </div>
        <label className="check">
          <input type="checkbox" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} />
          <span>Bloquear también a {name} (no van a poder escribirse)</span>
        </label>
        {error && <div style={{ marginTop: 12 }}><Alert>{error}</Alert></div>}
        <div className="actions">
          <button type="button" className="btn secondary" onClick={onCancel}>Cancelar</button>
          <button type="submit" className="btn danger" disabled={busy}>{busy ? "Enviando…" : "Enviar reporte"}</button>
        </div>
      </form>
    </dialog>
  );
}
