"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { SkillPicker } from "./SkillPicker";
import { Avatar } from "./ui/Avatar";
import { Alert } from "./ui/Alert";
import { TextField, SelectField, TextAreaField } from "./ui/Field";
import { DEPARTAMENTOS } from "../lib/mendoza";
import { profileService } from "../services/profileService";

const STEPS = [
  { key: "needs", label: "Necesito", tone: "need" },
  { key: "offers", label: "Ofrezco", tone: "offer" },
  { key: "about", label: "Sobre vos", tone: "ink" },
];

// Onboarding en 3 pasos (Necesito → Ofrezco → Sobre vos). Se reutiliza para editar el perfil.
// mode: "onboarding" | "edit"
export function ProfileEditor({ me, mode = "onboarding", onSaved, onCancel }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    displayName: me.displayName || "",
    city: me.city || "",
    bio: me.bio || "",
    needs: me.needs || [],
    offers: me.offers || [],
    needNote: me.needNote || "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const headingRef = useRef(null);
  const isEdit = mode === "edit";
  const set = (patch) => { setF((prev) => ({ ...prev, ...patch })); setError(""); };

  // Al cambiar de paso, el foco va al título (lectores de pantalla y teclado).
  useEffect(() => { headingRef.current?.focus(); window.scrollTo({ top: 0 }); }, [step]);

  const validate = (i) => {
    if (i === 0 && !f.needs.length) return "Elegí al menos una cosa que necesites.";
    if (i === 1 && !f.offers.length) return "Elegí al menos una cosa que puedas ofrecer.";
    if (i === 2 && !f.displayName.trim()) return "Contanos cómo te llamás.";
    if (i === 2 && !f.city) return "Elegí tu departamento.";
    return "";
  };

  const goTo = (i) => {
    // Solo se puede saltar hacia adelante si los pasos anteriores están completos.
    for (let k = 0; k < i; k++) {
      const msg = validate(k);
      if (msg) { setStep(k); setError(msg); return; }
    }
    setError("");
    setStep(i);
  };

  const save = async () => {
    for (let k = 0; k < STEPS.length; k++) {
      const msg = validate(k);
      if (msg) { setStep(k); setError(msg); return; }
    }
    setSaving(true);
    try {
      const saved = await profileService.save(me.id, f);
      onSaved({ ...me, ...saved });
    } catch {
      setError("No se pudo guardar. Revisá tu conexión y probá de nuevo.");
      setSaving(false);
    }
  };

  const next = () => {
    const msg = validate(step);
    if (msg) return setError(msg);
    if (step < STEPS.length - 1) return goTo(step + 1);
    return save();
  };

  const last = step === STEPS.length - 1;
  const counts = [f.needs.length, f.offers.length];

  return (
    <div className="editor">
      <nav className="progress" aria-label="Pasos del perfil">
        <p className="kicker">Paso {step + 1} de {STEPS.length}{isEdit ? " · Editando tu perfil" : ""}</p>
        <ol className="progress-steps" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {STEPS.map((s, i) => (
            <li key={s.key}>
              <button
                type="button"
                className={`progress-step ${s.tone} ${i === step ? "current" : ""} ${i < step ? "done" : ""}`}
                aria-current={i === step ? "step" : undefined}
                onClick={() => goTo(i)}
                style={{ width: "100%" }}
              >
                <span className="bar"><i /></span>
                <span>{s.label}{i < 2 && counts[i] ? ` · ${counts[i]}` : ""}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {step === 0 && (
        <section aria-labelledby="step-title">
          <h1 id="step-title" ref={headingRef} tabIndex={-1}>¿Qué <span style={{ color: "var(--need)" }}>necesitás</span>?</h1>
          <p className="lede">Marcá lo que te vendría bien recibir. Te vamos a mostrar a quienes lo ofrecen.</p>
          <div className="editor-body">
            <SkillPicker kind="need" value={f.needs} onChange={(needs) => set({ needs })} blocked={f.offers} />
            <TextAreaField
              label="Contá un poco más (opcional)"
              hint="Un detalle ayuda a que te elijan. Ej.: «se me rompió el cambio de la bici»."
              maxLength={140} rows={2} value={f.needNote} onChange={(e) => set({ needNote: e.target.value })}
            />
          </div>
        </section>
      )}

      {step === 1 && (
        <section aria-labelledby="step-title">
          <h1 id="step-title" ref={headingRef} tabIndex={-1}>¿Qué <span style={{ color: "var(--offer)" }}>ofrecés</span>?</h1>
          <p className="lede">Lo que sabés hacer y te gustaría compartir. No hace falta ser profesional.</p>
          <div className="editor-body">
            <SkillPicker kind="offer" value={f.offers} onChange={(offers) => set({ offers })} blocked={f.needs} />
          </div>
        </section>
      )}

      {step === 2 && (
        <section aria-labelledby="step-title">
          <h1 id="step-title" ref={headingRef} tabIndex={-1}>Sobre vos</h1>
          <p className="lede">Lo justo para que tus vecinos sepan con quién van a intercambiar.</p>
          <div className="editor-body about-grid">
            <div className="avatar-preview">
              <Avatar uid={me.id} name={f.displayName || "?"} size={64} />
              <p>Tu avatar se arma con tus iniciales y un color propio. Se actualiza mientras escribís tu nombre.</p>
            </div>
            <div className="two">
              <TextField
                label="Nombre" autoComplete="given-name" maxLength={40}
                value={f.displayName} onChange={(e) => set({ displayName: e.target.value })}
                hint="Con tu nombre de pila alcanza."
              />
              <SelectField
                label="Departamento" options={DEPARTAMENTOS} placeholder="Elegí tu departamento"
                value={f.city} onChange={(e) => set({ city: e.target.value })}
              />
            </div>
            <TextAreaField
              label="Contá algo sobre vos (opcional)"
              hint="Qué hacés, cuándo tenés tiempo, cómo te gusta coordinar."
              maxLength={240} rows={3} value={f.bio} onChange={(e) => set({ bio: e.target.value })}
            />
          </div>
        </section>
      )}

      <div style={{ marginTop: 18 }}><Alert>{error}</Alert></div>

      <div className="editor-foot">
        <div className="editor-foot-inner">
          {step > 0
            ? <button type="button" className="btn secondary" onClick={() => goTo(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> Atrás</button>
            : isEdit && <button type="button" className="btn quiet" onClick={onCancel}>Cancelar</button>}
          <span className="spacer" />
          <button type="button" className="btn" onClick={next} disabled={saving}>
            {last
              ? (saving ? "Guardando…" : <><Check size={18} aria-hidden="true" /> {isEdit ? "Guardar cambios" : "Guardar y empezar"}</>)
              : <>Siguiente <ArrowRight size={18} aria-hidden="true" /></>}
          </button>
        </div>
      </div>
    </div>
  );
}
