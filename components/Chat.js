"use client";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, Check, CheckCheck, Handshake, Send } from "lucide-react";
import { Avatar } from "./ui/Avatar";
import { TradeLine } from "./ui/TradeTicket";
import { Alert } from "./ui/Alert";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { useMessages } from "../hooks/useMessages";
import { matchService } from "../services/matchService";

const timeFmt = new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dayFmt = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long" });

function toDate(ts) {
  if (!ts) return new Date();
  return typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
}

function dayLabel(d) {
  const today = new Date();
  const y = new Date(); y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Hoy";
  if (d.toDateString() === y.toDateString()) return "Ayer";
  return dayFmt.format(d);
}

const SUGGESTIONS = ["¡Hola! ¿Qué día te queda bien?", "¿Lo hacemos en tu casa o en la mía?", "Yo puedo los fines de semana."];

export function Chat({ me, match, onBack }) {
  const { messages, error, send } = useMessages(match.id, me.id);
  const [text, setText] = useState("");
  const [asking, setAsking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const inputId = useId();
  const other = match.other;

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const submit = async (e) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    try { await send(body); } catch { setText(body); }
  };

  const confirm = async () => {
    setConfirming(true);
    setConfirmError("");
    try {
      await matchService.confirm(match.id, me.id);
      setAsking(false);
    } catch {
      setConfirmError("No se pudo confirmar. Probá de nuevo.");
    }
    setConfirming(false);
  };

  let lastDay = "";

  return (
    <section className="chat" aria-label={`Chat con ${other.displayName}`}>
      <header className="chat-head">
        <button type="button" className="icon-btn back-btn" onClick={onBack} aria-label="Volver a Matches">
          <ArrowLeft size={22} aria-hidden="true" />
        </button>
        <Avatar uid={other.id} name={other.displayName} size={44} />
        <div className="who">
          <b>{other.displayName}</b>
          <TradeLine youGive={match.youGive} youGet={match.youGet} />
        </div>
      </header>

      <div className="msgs" ref={listRef} role="log" aria-live="polite" aria-label="Mensajes">
        {messages === null && <p className="muted" style={{ margin: "auto" }}>Cargando mensajes…</p>}

        {messages && messages.length === 0 && (
          <div className="chat-empty">
            <Handshake size={34} aria-hidden="true" />
            <p>Arranquen por acá: propongan día, lugar y cómo van a hacer el intercambio.</p>
            <div className="chips">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => { setText(s); inputRef.current?.focus(); }}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {messages?.map((m) => {
          const d = toDate(m.at);
          const label = dayLabel(d);
          const showDay = label !== lastDay;
          lastDay = label;
          const mine = m.sender === me.id;
          return (
            <Fragment key={m.id}>
              {showDay && <p className="day-sep">{label}</p>}
              <div className={`bubble-row ${mine ? "me" : "them"}`}>
                <span className="sr-only">{mine ? "Vos" : other.displayName}:</span>
                <p className="bubble">{m.body}</p>
                <time className="bubble-time" dateTime={d.toISOString()}>{timeFmt.format(d)}</time>
              </div>
            </Fragment>
          );
        })}
      </div>

      {match.completed ? (
        <div className="exchange-done" role="status">
          <CheckCheck size={30} aria-hidden="true" />
          <div>
            <b>Trueque completado</b>
            <p>Los dos confirmaron que el intercambio se hizo. ¡Gracias por darle una mano al barrio!</p>
          </div>
        </div>
      ) : (
        <div className="exchange-bar">
          {match.iConfirmed ? (
            <p role="status"><Check size={16} aria-hidden="true" style={{ verticalAlign: "-3px" }} /> Confirmaste el intercambio. Falta que {other.displayName} lo confirme.</p>
          ) : (
            <>
              <p>{match.otherConfirmed ? `${other.displayName} ya confirmó. ¿Ya lo hicieron?` : "¿Ya hicieron el intercambio? Confirmalo cuando esté hecho."}</p>
              <button type="button" className="btn yes small" onClick={() => setAsking(true)}>
                <Handshake size={16} aria-hidden="true" /> Confirmar intercambio
              </button>
            </>
          )}
        </div>
      )}

      <form className="composer" onSubmit={submit}>
        <label htmlFor={inputId} className="sr-only">Escribí un mensaje</label>
        <textarea
          id={inputId} ref={inputRef} className="textarea" rows={1} maxLength={1000}
          placeholder="Escribí un mensaje…" value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) submit(e); }}
        />
        <button type="submit" className="btn" aria-label="Enviar mensaje" disabled={!text.trim()}>
          <Send size={20} aria-hidden="true" />
        </button>
      </form>
      {error && <div style={{ padding: "0 10px 10px" }}><Alert>{error}</Alert></div>}

      <ConfirmDialog
        open={asking}
        title="¿Confirmás el intercambio?"
        confirmLabel="Sí, ya lo hicimos"
        cancelLabel="Todavía no"
        busy={confirming}
        onConfirm={confirm}
        onCancel={() => { setAsking(false); setConfirmError(""); }}
      >
        <p>
          Confirmá solo si el intercambio con {other.displayName} ya se hizo. No se puede deshacer.
          Cuando los dos confirmen, el trueque queda como completado.
        </p>
        {confirmError && <div style={{ marginTop: 12 }}><Alert>{confirmError}</Alert></div>}
      </ConfirmDialog>
    </section>
  );
}
