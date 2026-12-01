"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Lock, ShieldCheck } from "lucide-react";
import { SkillPicker } from "./SkillPicker";
import { PhotoField } from "./PhotoField";
import { AvailabilityPicker } from "./AvailabilityPicker";
import { Alert } from "./ui/Alert";
import { TextField, SelectField, TextAreaField } from "./ui/Field";
import { DEPARTAMENTOS } from "../lib/mendoza";
import { ageFrom, birthDateError, maxBirthISO, parseISODate } from "../lib/age";
import { profileService } from "../services/profileService";

const STEPS = [
  { key: "needs", label: "Necesito", tone: "need" },
  { key: "offers", label: "Ofrezco", tone: "offer" },
  { key: "about", label: "Sobre vos", tone: "ink" },
  { key: "availability", label: "Horarios", tone: "ink" },
];

const formFrom = (p) => ({
  displayName: p.displayName || "",
  city: p.city || "",
  bio: p.bio || "",
  needs: p.needs || [],
  offers: p.offers || [],
  needNote: p.needNote || "",
  photo: p.photo || "",
  availability: p.availability || [],
  birthISO: "",
});

// Compara ignorando el orden de las listas.
const snapshot = (f) => JSON.stringify({
  ...f, needs: [...f.needs].sort(), offers: [...f.offers].sort(), availability: [...f.availability].sort(),
});

// Onboarding en 4 pasos (Necesito → Ofrezco → Sobre vos → Horarios). Se reutiliza para:
//  - completar un perfil viejo al que le faltan los datos nuevos (arranca en el primer paso incompleto)
//  - editar el perfil: los pasos son secciones y se puede guardar desde cualquiera.
// mode: "onboarding" | "edit"
// onDirtyChange(bool): avisa al contenedor si hay cambios sin guardar (para confirmar antes de salir).
export function ProfileEditor({ me, mode = "onboarding", onSaved, onCancel, onDirtyChange }) {
  const isEdit = mode === "edit";
  const hasBirthDate = Boolean(me.birthDate);
  const isLegacy = !isEdit && Boolean(me.needs?.length);

  const [f, setF] = useState(() => formFrom(me));
  const [initial] = useState(() => snapshot(formFrom(me)));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const headingRef = useRef(null);
  const dirty = useMemo(() => snapshot(f) !== initial, [f, initial]);
  const set = (patch) => { setF((prev) => ({ ...prev, ...patch })); setError(""); };

  const validate = (i, form = f) => {
    if (i === 0 && !form.needs.length) return "Elegí al menos una cosa que necesites.";
    if (i === 1 && !form.offers.length) return "Elegí al menos una cosa que puedas ofrecer.";
    if (i === 2) {
      if (!form.photo) return "Subí una foto tuya: es obligatoria para usar Need.";
      if (!form.displayName.trim()) return "Contanos cómo te llamás.";
      if (!hasBirthDate) { const e = birthDateError(form.birthISO); if (e) return e; }
      if (!form.city) return "Elegí tu departamento.";
    }
    if (i === 3 && !form.availability.length) return "Marcá al menos un horario en el que puedas.";
    return "";
  };

  // Un perfil viejo arranca en el primer paso que le falta completar.
  const [step, setStep] = useState(() => {
    if (!isLegacy) return 0;
    const first = STEPS.findIndex((_, i) => validate(i, formFrom(me)));
    return first === -1 ? 0 : first;
  });

  // Al cambiar de paso, el foco va al título (lectores de pantalla y teclado).
  useEffect(() => { headingRef.current?.focus(); window.scrollTo({ top: 0 }); }, [step]);

  useEffect(() => { onDirtyChange?.(dirty); }, [dirty, onDirtyChange]);

  // Recargar o cerrar la pestaña con cambios sin guardar → aviso del navegador.
  useEffect(() => {
    if (!dirty || saving) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, saving]);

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
      const birthDate = me.birthDate || parseISODate(f.birthISO);
      const saved = await profileService.save(me.id, f, { birthDate, isNewBirthDate: !hasBirthDate });
      onDirtyChange?.(false);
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
  const counts = [f.needs.length, f.offers.length, 0, f.availability.length];
  // Aviso en vivo si la fecha escrita es de un menor (sin esperar a "Siguiente").
  const liveBirthError = f.birthISO.length === 10 ? birthDateError(f.birthISO) : "";

  return (
    <div className="editor">
      {isLegacy && (
        <div className="notice" role="note">
          <ShieldCheck size={22} aria-hidden="true" />
          <p>
            <b>Sumamos datos nuevos al perfil.</b> Para que todos sepan que hablan con una persona real y mayor
            de edad, ahora pedimos foto, fecha de nacimiento y horarios. Completalos para seguir usando Need.
          </p>
        </div>
      )}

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
                <span>{s.label}{counts[i] ? ` · ${counts[i]}` : ""}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {step === 0 && (
        <section aria-labelledby="step-title">
          <h1 id="step-title" ref={headingRef} tabIndex={-1}>¿Qué <span style={{ color: "var(--need)" }}>necesitás</span>?</h1>
          <p className="lede">Marcá lo que te vendría bien recibir: una mano con algo, o una cosa prestada o regalada.</p>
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
          <p className="lede">Lo que sabés hacer, o cosas que podés prestar o regalar. No hace falta ser profesional.</p>
          <div className="editor-body">
            <SkillPicker kind="offer" value={f.offers} onChange={(offers) => set({ offers })} blocked={f.needs} />
          </div>
        </section>
      )}

      {step === 2 && (
        <section aria-labelledby="step-title">
          <h1 id="step-title" ref={headingRef} tabIndex={-1}>Sobre vos</h1>
          <p className="lede">Need es solo para personas reales y mayores de 18 años. Tus vecinos ven tu foto, tu nombre y tu edad.</p>
          <div className="editor-body about-grid">
            <PhotoField
              uid={me.id} name={f.displayName} value={f.photo}
              onChange={(photo) => set({ photo })} invalid={!!error && !f.photo}
            />
            <div className="two">
              <TextField
                label="Nombre" autoComplete="given-name" maxLength={40}
                value={f.displayName} onChange={(e) => set({ displayName: e.target.value })}
                hint="Con tu nombre de pila alcanza."
              />
              {hasBirthDate ? (
                <div className="field">
                  <span className="label">Fecha de nacimiento</span>
                  <p className="locked"><Lock size={16} aria-hidden="true" /> Tenés {ageFrom(me.birthDate)} años</p>
                  <p className="hint">Ya está cargada y no se puede cambiar. Solo se muestra tu edad.</p>
                </div>
              ) : (
                <TextField
                  label="Fecha de nacimiento" type="date" autoComplete="bday" min="1900-01-01" max={maxBirthISO()}
                  value={f.birthISO} onChange={(e) => set({ birthISO: e.target.value })}
                  invalid={!!liveBirthError}
                  hint="Solo mostramos tu edad, nunca la fecha. Una vez guardada no se puede cambiar."
                />
              )}
            </div>
            {liveBirthError && <Alert>{liveBirthError}</Alert>}
            <SelectField
              label="Departamento" options={DEPARTAMENTOS} placeholder="Elegí tu departamento"
              value={f.city} onChange={(e) => set({ city: e.target.value })}
            />
            <TextAreaField
              label="Contá algo sobre vos (opcional)"
              hint="Qué hacés, cómo te gusta coordinar."
              maxLength={240} rows={3} value={f.bio} onChange={(e) => set({ bio: e.target.value })}
            />
          </div>
        </section>
      )}

      {step === 3 && (
        <section aria-labelledby="step-title">
          <h1 id="step-title" ref={headingRef} tabIndex={-1}>¿Cuándo podés?</h1>
          <p className="lede">Marcá los días y horarios en los que te queda bien hacer un trueque. Se muestran en tu perfil.</p>
          <div className="editor-body">
            <AvailabilityPicker value={f.availability} onChange={(availability) => set({ availability })} />
          </div>
        </section>
      )}

      {error !== liveBirthError && <div style={{ marginTop: 18 }}><Alert>{error}</Alert></div>}

      <div className="editor-foot">
        {isEdit ? (
          // Edición: guardar está siempre disponible; "Siguiente" solo para recorrer las secciones.
          <div className="editor-foot-inner">
            <button type="button" className="btn quiet" onClick={onCancel}>Cancelar</button>
            <span className="spacer" />
            <span className="count hide-sm" role="status">{dirty ? "Tenés cambios sin guardar" : "Sin cambios"}</span>
            {!last && (
              <button type="button" className="btn secondary" onClick={() => goTo(step + 1)} aria-label={`Siguiente: ${STEPS[step + 1].label}`}>
                <span className="hide-sm">Siguiente</span> <ArrowRight size={18} aria-hidden="true" />
              </button>
            )}
            <button type="button" className="btn" onClick={save} disabled={saving || !dirty}>
              {saving ? "Guardando…" : <><Check size={18} aria-hidden="true" /> Guardar cambios</>}
            </button>
          </div>
        ) : (
          <div className="editor-foot-inner">
            {step > 0 && (
              <button type="button" className="btn secondary" onClick={() => goTo(step - 1)}><ArrowLeft size={18} aria-hidden="true" /> Atrás</button>
            )}
            <span className="spacer" />
            <button type="button" className="btn" onClick={next} disabled={saving || (step === 2 && !!liveBirthError)}>
              {last
                ? (saving ? "Guardando…" : <><Check size={18} aria-hidden="true" /> {isLegacy ? "Guardar y seguir" : "Guardar y empezar"}</>)
                : <>Siguiente <ArrowRight size={18} aria-hidden="true" /></>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
