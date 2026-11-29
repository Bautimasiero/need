"use client";
import { useId, useMemo, useState } from "react";
import { Check, Lock, Search } from "lucide-react";
import { CATEGORIES, normalize } from "../lib/skills";

// kind: "need" (Necesito) | "offer" (Ofrezco)
// blocked: habilidades ya elegidas en la otra lista (no se pueden marcar en las dos).
export function SkillPicker({ kind, value, onChange, blocked = [] }) {
  const [q, setQ] = useState("");
  const searchId = useId();
  const otherLabel = kind === "need" ? "Ofrezco" : "Necesito";

  const groups = useMemo(() => {
    const term = normalize(q.trim());
    return CATEGORIES
      .map((c) => ({ ...c, skills: term ? c.skills.filter((s) => normalize(s).includes(term)) : c.skills }))
      .filter((c) => c.skills.length);
  }, [q]);

  const toggle = (s) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);

  return (
    <div className="picker">
      <div className="field">
        <label htmlFor={searchId}>Buscar habilidad</label>
        <div className="picker-search">
          <Search size={18} aria-hidden="true" />
          <input
            id={searchId} className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Ej.: plomería, inglés, bici…" autoComplete="off"
          />
        </div>
      </div>

      <div className="picker-selected" aria-live="polite">
        {value.length
          ? (
            <>
              <span className="muted" style={{ fontSize: "0.9rem", marginRight: 4 }}>
                {value.length === 1 ? "1 elegida:" : `${value.length} elegidas:`}
              </span>
              {value.map((s) => <span key={s} className={`tag ${kind}`}>{s}</span>)}
            </>
          )
          : <span className="muted" style={{ fontSize: "0.9rem" }}>Todavía no elegiste ninguna.</span>}
      </div>

      {groups.length === 0 && (
        <p className="picker-empty">
          No encontramos “{q}”. Probá con otra palabra o revisá las categorías.
        </p>
      )}

      {groups.map((g) => (
        <fieldset key={g.id} className="picker-group">
          <legend>{g.label}</legend>
          <div className="chips">
            {g.skills.map((s) => {
              const isBlocked = blocked.includes(s);
              const on = value.includes(s);
              return (
                <button
                  key={s} type="button" className={`chip ${kind}`}
                  aria-pressed={on} disabled={isBlocked} onClick={() => toggle(s)}
                  title={isBlocked ? `Ya la marcaste en ${otherLabel}` : undefined}
                >
                  {on && <Check size={16} aria-hidden="true" />}
                  {isBlocked && <Lock size={14} aria-hidden="true" />}
                  {s}
                  {isBlocked && <span className="where">· en {otherLabel}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
