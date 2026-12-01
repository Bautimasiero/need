"use client";
import { useId, useRef, useState } from "react";
import { Camera, ImageUp } from "lucide-react";
import { Avatar } from "./ui/Avatar";
import { fileToPhoto } from "../lib/photo";

// Foto de perfil obligatoria: se elige o se saca con la cámara, se recorta y se achica en el navegador.
export function PhotoField({ uid, name, value, onChange, invalid }) {
  const id = useId();
  const fileRef = useRef(null);
  const camRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await fileToPhoto(file));
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  return (
    <div className={`photo-field${invalid && !value ? " invalid" : ""}`} role="group" aria-labelledby={`${id}-label`}>
      <Avatar uid={uid} name={name || "?"} photo={value} size={96} label={value ? "Tu foto de perfil" : undefined} />
      <div className="photo-field-body">
        <p id={`${id}-label`} className="label">Foto de perfil</p>
        <p className="hint">
          Una foto tuya donde se te vea la cara, sin anteojos de sol ni filtros. Ayuda a que los demás
          sepan que sos una persona real.
        </p>
        <div className="photo-actions">
          <button type="button" className="btn secondary small" onClick={() => fileRef.current?.click()} disabled={busy}>
            <ImageUp size={16} aria-hidden="true" /> {value ? "Cambiar foto" : "Subir foto"}
          </button>
          <button type="button" className="btn quiet small" onClick={() => camRef.current?.click()} disabled={busy}>
            <Camera size={16} aria-hidden="true" /> Sacar una foto
          </button>
          {busy && <span className="hint" role="status">Preparando la foto…</span>}
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} aria-label="Elegir foto de perfil" />
        <input ref={camRef} type="file" accept="image/*" capture="user" hidden onChange={pick} aria-label="Sacar foto con la cámara" />
      </div>
    </div>
  );
}
