import { ArrowLeftRight } from "lucide-react";

// El corazón visual de Need: dos mitades que encajan.
//   youGive (verde, Ofrezco) ↔ youGet (damasco, Necesito)
export function TradeTicket({ youGive = [], youGet = [], compact = false, giveLabel = "Vos das", getLabel = "Recibís" }) {
  return (
    <div
      className={`ticket${compact ? " compact" : ""}`}
      role="group"
      aria-label={`${giveLabel}: ${youGive.join(", ")}. ${getLabel}: ${youGet.join(", ")}.`}
    >
      <div className="half give" aria-hidden="true">
        <p className="half-label">{giveLabel}</p>
        <ul>{youGive.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
      <div className="half get" aria-hidden="true">
        <p className="half-label">{getLabel}</p>
        <ul>{youGet.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
    </div>
  );
}

// Versión en una línea para listas: "Das X ↔ Recibís Y"
export function TradeLine({ youGive = [], youGet = [] }) {
  return (
    <p className="trade-line">
      <span className="sr-only">Intercambio: </span>
      <span className="give-t">Das {youGive.join(", ") || "—"}</span>
      <span className="get-t">
        <ArrowLeftRight size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6, color: "var(--muted)" }} />
        Recibís {youGet.join(", ") || "—"}
      </span>
    </p>
  );
}
