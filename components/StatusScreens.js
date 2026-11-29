import { Logo } from "./ui/Logo";

export function LoadingScreen({ text = "Cargando…" }) {
  return (
    <div className="center-screen">
      <div className="loader" role="status">
        <div className="ticket" aria-hidden="true">
          <div className="half give" />
          <div className="half get" />
        </div>
        <p>{text}</p>
      </div>
    </div>
  );
}

// Se muestra si faltan las variables NEXT_PUBLIC_FIREBASE_* (en vez de romper la app).
export function ConfigMissing() {
  return (
    <div className="center-screen">
      <div style={{ maxWidth: 460, display: "grid", gap: 16, justifyItems: "center" }}>
        <Logo />
        <h1 style={{ fontSize: "2rem" }}>Falta configurar Firebase</h1>
        <p className="muted">
          Copiá <code>.env.example</code> como <code>.env.local</code>, completá las cuatro variables
          <code> NEXT_PUBLIC_FIREBASE_*</code> y reiniciá el servidor.
        </p>
      </div>
    </div>
  );
}
