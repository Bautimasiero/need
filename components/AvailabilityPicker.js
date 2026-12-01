"use client";
import { Check } from "lucide-react";
import { DAYS, SLOTS, PRESETS, slotId, summarize } from "../lib/availability";

// Grilla días × franjas. Cada casillero es un botón con aria-pressed.
export function AvailabilityPicker({ value, onChange }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  const addPreset = (ids) => onChange([...new Set([...value, ...ids])]);

  return (
    <div className="avail">
      <div className="avail-presets">
        <span className="hint">Atajos:</span>
        {PRESETS.map((p) => (
          <button key={p.label} type="button" className="chip" onClick={() => addPreset(p.ids)}>{p.label}</button>
        ))}
        {value.length > 0 && <button type="button" className="btn quiet small" onClick={() => onChange([])}>Borrar todo</button>}
      </div>

      <div className="avail-grid" role="group" aria-label="Disponibilidad por día y franja">
        <span aria-hidden="true" />
        {SLOTS.map((s) => (
          <span key={s.id} className="avail-head" aria-hidden="true">{s.label}<small>{s.hint}</small></span>
        ))}
        {DAYS.map((d) => (
          <div key={d.id} className="avail-row">
            <span className="avail-day" aria-hidden="true">{d.short}</span>
            {SLOTS.map((s) => {
              const id = slotId(d.id, s.id);
              const on = value.includes(id);
              return (
                <button
                  key={id} type="button" className="avail-cell" aria-pressed={on}
                  aria-label={`${d.label} a la ${s.label.toLowerCase()}`} onClick={() => toggle(id)}
                >
                  {on && <Check size={18} strokeWidth={3} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <p className="avail-summary" aria-live="polite">
        {value.length ? <><b>Quedaría así:</b> {summarize(value)}</> : "Todavía no marcaste ningún horario."}
      </p>
    </div>
  );
}
