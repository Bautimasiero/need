"use client";
import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Campos con label visible siempre (nunca solo placeholder).
export function TextField({ label, hint, invalid, ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id} className="input" aria-invalid={invalid ? "true" : undefined}
        aria-describedby={hint ? `${id}-hint` : undefined} {...props}
      />
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

export function PasswordField({ label = "Contraseña", hint, invalid, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id} className="input" type={visible ? "text" : "password"}
          aria-invalid={invalid ? "true" : undefined}
          aria-describedby={hint ? `${id}-hint` : undefined} {...props}
        />
        <button
          type="button" className="icon-btn" onClick={() => setVisible((v) => !v)}
          aria-pressed={visible} aria-label="Mostrar contraseña"
          title={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      </div>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

export function SelectField({ label, hint, options, placeholder, ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" aria-describedby={hint ? `${id}-hint` : undefined} {...props}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

export function TextAreaField({ label, hint, maxLength, value = "", ...props }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      <textarea
        id={id} className="textarea" maxLength={maxLength} value={value}
        aria-describedby={hint ? `${id}-hint` : undefined} {...props}
      />
      {maxLength && <span className="counter" aria-hidden="true">{value.length}/{maxLength}</span>}
    </div>
  );
}
