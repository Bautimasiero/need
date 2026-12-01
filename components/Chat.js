"use client";
import { Fragment, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, Ban, Check, CheckCheck, Flag, Handshake, MoreVertical, Send, ShieldOff } from "lucide-react";
import { Avatar } from "./ui/Avatar";
import { TradeLine } from "./ui/TradeTicket";
import { Alert } from "./ui/Alert";
import { ConfirmDialog } from "./ui/ConfirmDialog";
import { ReportDialog } from "./ReportDialog";
import { useMessages } from "../hooks/useMessages";
import { matchService } from "../services/matchService";
import { safetyService } from "../services/safetyService";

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

export function Chat({ me, match, onBack, notify }) {
  const { messages, error, send } = useMessages(match.id, me.id);
  const [text, setText] = useState("");
  const [asking, setAsking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [askBlock, setAskBlock] = useState(false);
  const [blockBusy, setBlockBusy] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const menuRef = useRef(null);
  const inputId = useId();
  const other = match.other;
  const blocked = match.blockedByMe || match.blockedMe;

  // Cierra el menú de opciones al tocar afuera o con Esc.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (e) => { if (e.type === "keydown" ? e.key === "Escape" : !menuRef.current?.contains(e.target)) setMenuOpen(false); };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [menuOpen]);

  const block = async () => {
    setBlockBusy(true);
    try {
      await safetyService.block(me.id, other.id);
      setAskBlock(false);
      notify?.(`Bloqueaste a ${other.displayName}.`);
    } catch {
      notify?.("No se pudo bloquear. Probá de nuevo.", "error");
    }
    setBlockBusy(false);
  };

  const unblock = async () => {
    try {
      await safetyService.unblock(me.id, other.id);
      notify?.(`Desbloqueaste a ${other.displayName}.`);
    } catch {
      notify?.("No se pudo desbloquear. Probá de nuevo.", "error");
    }
  };

  const report = async ({ reason, details, alsoBlock }) => {
    await safetyService.report({ matchId: match.id, reporter: me.id, reported: other.id, reason, details });
    if (alsoBlock && !match.blockedByMe) await safetyService.block(me.id, other.id);
    setReporting(false);
    notify?.(alsoBlock ? "Gracias. Recibimos tu reporte y bloqueamos a la persona." : "Gracias. Recibimos tu reporte.");
  };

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
        <Avatar uid={other.id} name={other.displayName} photo={other.photo} size={44} />
        <div className="who">
          <b>{other.displayName}{other.age ? <span className="muted-age">, {other.age}</span> : null}</b>
          <TradeLine youGive={match.youGive} youGet={match.youGet} />
        </div>
        <div className="chat-menu" ref={menuRef}>
          <button
            type="button" className="icon-btn" aria-label="Opciones del chat" aria-haspopup="true"
            aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}
          >
            <MoreVertical size={22} aria-hidden="true" />
          </button>
          {menuOpen && (
            <ul className="menu-list">
              <li>
                <button type="button" onClick={() => { setMenuOpen(false); setReporting(true); }}>
                  <Flag size={18} aria-hidden="true" /> Reportar a {other.displayName}
                </button>
              </li>
              <li>
                {match.blockedByMe ? (
                  <button type="button" onClick={() => { setMenuOpen(false); unblock(); }}>
                    <ShieldOff size={18} aria-hidden="true" /> Desbloquear a {other.displayName}
                  </button>
                ) : (
                  <button type="button" className="danger-item" onClick={() => { setMenuOpen(false); setAskBlock(true); }}>
                    <Ban size={18} aria-hidden="true" /> Bloquear a {other.displayName}
                  </button>
                )}
              </li>
            </ul>
          )}
        </div>
      </header>

      <div className="msgs" ref={listRef} role="log" aria-live="polite" aria-label="Mensajes">
        {messages === null && <p className="muted" style={{ margin: "auto" }}>Cargando mensajes…</p>}

        {messages && messages.length === 0 && !blocked && (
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

      {blocked ? (
        <div className="blocked-bar" role="status">
          <Ban size={22} aria-hidden="true" />
          {match.blockedByMe ? (
            <>
              <p><b>Bloqueaste a {other.displayName}.</b> No pueden escribirse y no se van a cruzar en Descubrir.</p>
              <button type="button" className="btn secondary small" onClick={unblock}>Desbloquear</button>
            </>
          ) : (
            <p><b>Este chat ya no está disponible.</b> No se pueden enviar mensajes.</p>
          )}
        </div>
      ) : match.completed ? (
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

      {!blocked && (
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
      )}
      {error && !blocked && <div style={{ padding: "0 10px 10px" }}><Alert>{error}</Alert></div>}

      <ReportDialog open={reporting} name={other.displayName} onSubmit={report} onCancel={() => setReporting(false)} />

      <ConfirmDialog
        open={askBlock}
        title={`¿Bloquear a ${other.displayName}?`}
        tone="danger"
        confirmLabel="Bloquear"
        busy={blockBusy}
        onConfirm={block}
        onCancel={() => setAskBlock(false)}
      >
        <p>
          No van a poder escribirse y no se van a volver a cruzar en Descubrir. {other.displayName} no recibe
          un aviso, pero va a ver que el chat ya no está disponible. Podés desbloquear cuando quieras.
        </p>
      </ConfirmDialog>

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
