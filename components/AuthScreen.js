"use client";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Logo } from "./ui/Logo";
import { Alert } from "./ui/Alert";
import { TextField, PasswordField } from "./ui/Field";
import { authService } from "../services/authService";
import { authErrorMessage } from "../lib/authErrors";

const COPY = {
  login: {
    title: "Qué bueno verte de nuevo",
    lede: "Ingresá con tu email para ver quién encaja con vos hoy.",
    submit: "Ingresar",
    busy: "Ingresando…",
  },
  register: {
    title: "Creá tu cuenta",
    lede: "Es gratis y lleva un minuto. Después armamos tu perfil de trueque.",
    submit: "Crear cuenta",
    busy: "Creando tu cuenta…",
  },
};

export function AuthScreen({ initialMode = "login", onBack }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];

  const switchTo = (m) => { setMode(m); setError(""); };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) return setError("Escribí tu email.");
    if (!password) return setError("Escribí tu contraseña.");
    if (mode === "register" && password.length < 6) return setError("La contraseña tiene que tener al menos 6 caracteres.");
    setBusy(true);
    try {
      await (mode === "login" ? authService.signIn(email, password) : authService.signUp(email, password));
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <aside className="auth-aside" aria-hidden="true">
        <Logo />
        <blockquote>
          Yo te arreglo la <span className="g">bici</span>, vos me enseñás <span className="n">inglés</span>.
        </blockquote>
        <p className="small">Trueque de habilidades entre vecinos de Mendoza.</p>
      </aside>

      <div className="auth-top-mobile">
        <Logo size={28} />
      </div>

      <main className="auth-main">
        <div className="auth-panel">
          <button type="button" className="btn quiet small" onClick={onBack} style={{ marginBottom: 16, marginLeft: -12 }}>
            <ArrowLeft size={18} aria-hidden="true" /> Qué es Need
          </button>

          <div className="auth-switch" role="tablist" aria-label="Elegí cómo entrar">
            <button type="button" role="tab" aria-selected={mode === "login"} onClick={() => switchTo("login")}>
              Ya tengo cuenta
            </button>
            <button type="button" role="tab" aria-selected={mode === "register"} onClick={() => switchTo("register")}>
              Soy nuevo/a
            </button>
          </div>

          <h1>{copy.title}</h1>
          <p className="lede">{copy.lede}</p>

          <form className="auth-form" onSubmit={submit} noValidate>
            <TextField
              label="Email" type="email" autoComplete="email" inputMode="email"
              value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!error && !email.trim()}
            />
            <PasswordField
              label="Contraseña"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              hint={mode === "register" ? "Mínimo 6 caracteres." : undefined}
              value={password} onChange={(e) => setPassword(e.target.value)}
            />
            <Alert>{error}</Alert>
            <button type="submit" className="btn block" disabled={busy}>{busy ? copy.busy : copy.submit}</button>
          </form>

          <p className="muted" style={{ marginTop: 18, fontSize: "0.93rem" }}>
            {mode === "login" ? "¿Todavía no tenés cuenta? " : "¿Ya tenés cuenta? "}
            <button
              type="button" className="btn quiet small" style={{ padding: "0 4px", minHeight: 0, textDecoration: "underline" }}
              onClick={() => switchTo(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Creá una acá" : "Ingresá"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
