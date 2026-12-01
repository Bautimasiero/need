"use client";
import { Check, Layers, MessagesSquare } from "lucide-react";
import { Avatar } from "./ui/Avatar";
import { TradeLine } from "./ui/TradeTicket";
import { Chat } from "./Chat";

export function matchStatus(m) {
  if (m.blockedByMe) return { tone: "blocked", label: "Bloqueado", hint: "Lo bloqueaste. Podés desbloquear desde el chat." };
  if (m.blockedMe) return { tone: "blocked", label: "No disponible", hint: "Este chat ya no está disponible." };
  if (m.completed) return { tone: "done", label: "Completado", hint: "Los dos confirmaron el intercambio." };
  if (m.iConfirmed) return { tone: "waiting", label: "Coordinando", hint: `Confirmaste. Falta ${m.other.displayName}.` };
  if (m.otherConfirmed) return { tone: "waiting", label: "Coordinando", hint: "Falta tu confirmación." };
  return { tone: "", label: "Coordinando", hint: "Acuerden día y lugar por chat." };
}

export function Matches({ me, matches, openId, onOpen, onClose, onGoDiscover, notify }) {
  const open = matches?.find((m) => m.id === openId);

  return (
    <div className={`page${openId ? " chat-mode" : ""}`}>
      <div className={`matches${openId ? " chat-open" : ""}`}>
        <div className="match-list-wrap">
          <div className="page-head">
            <div>
              <h1>Matches</h1>
              <p>Tus trueques en marcha y los que ya hicieron.</p>
            </div>
          </div>

          {matches === null && <p className="muted">Cargando tus matches…</p>}

          {matches && matches.length === 0 && (
            <div className="empty">
              <span className="empty-icon" aria-hidden="true"><MessagesSquare size={28} /></span>
              <h2>Todavía no tenés matches</h2>
              <p>Cuando vos y otra persona se elijan en Descubrir, el chat para coordinar aparece acá.</p>
              <div className="actions">
                <button type="button" className="btn" onClick={onGoDiscover}><Layers size={18} aria-hidden="true" /> Ir a Descubrir</button>
              </div>
            </div>
          )}

          {matches && matches.length > 0 && (
            <ul className="match-list">
              {matches.map((m) => {
                const st = matchStatus(m);
                return (
                  <li key={m.id}>
                    <button
                      type="button" className="match-item" onClick={() => onOpen(m.id)}
                      aria-current={m.id === openId ? "true" : undefined}
                    >
                      <Avatar uid={m.other.id} name={m.other.displayName} photo={m.other.photo} size={56} />
                      <span className="name-row">
                        <b>{m.other.displayName}</b>
                        <span className="muted" style={{ fontSize: "0.85rem" }}>{m.other.city}</span>
                      </span>
                      <TradeLine youGive={m.youGive} youGet={m.youGet} />
                      <span style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                        <span className={`status ${st.tone}`}>
                          {st.tone === "done" ? <Check size={13} strokeWidth={3} aria-hidden="true" /> : <span className="dot" aria-hidden="true" />}
                          {st.label}
                        </span>
                        <span className="muted" style={{ fontSize: "0.82rem" }}>{st.hint}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="chat-pane">
          {open
            ? <Chat key={open.id} me={me} match={open} onBack={onClose} notify={notify} />
            : openId
              ? <div className="chat-placeholder"><p>Abriendo el chat…</p></div>
              : (
                <div className="chat-placeholder">
                  <MessagesSquare size={32} aria-hidden="true" />
                  <p>Elegí un match para abrir el chat y coordinar el intercambio.</p>
                </div>
              )}
        </div>
      </div>
    </div>
  );
}
