"use client";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { Avatar } from "./ui/Avatar";

// Pantalla de match: las dos mitades del boleto se juntan.
export function MatchCelebration({ me, person, onChat, onClose }) {
  const reduce = useReducedMotion();
  const primary = useRef(null);

  useEffect(() => {
    primary.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const snap = (from, delay) => (reduce ? {} : {
    initial: { x: from, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { type: "spring", stiffness: 260, damping: 18, delay },
  });

  return (
    <motion.div
      className="overlay" role="dialog" aria-modal="true" aria-labelledby="match-title" aria-describedby="match-desc"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="celebrate">
        <div className="pair" aria-hidden="true">
          <motion.span {...snap(-30, 0.1)}><Avatar uid={me.id} name={me.displayName} size={84} /></motion.span>
          <motion.span {...snap(30, 0.1)}><Avatar uid={person.id} name={person.displayName} size={84} /></motion.span>
        </div>

        <div>
          <p className="kicker">Encajaron</p>
          <h2 id="match-title" style={{ marginTop: 8 }}>¡Es un match!</h2>
        </div>
        <p id="match-desc">
          A vos y a {person.displayName} les sirve el trueque. Ya pueden hablar por chat para acordar día y lugar.
        </p>

        <div className="ticket" role="group" aria-label={`Vos das ${person.youGive.join(", ")}. Recibís ${person.youGet.join(", ")}.`}>
          <motion.div className="half give" aria-hidden="true" {...snap(-60, 0.35)}>
            <p className="half-label">Vos das</p>
            <ul>{person.youGive.map((s) => <li key={s}>{s}</li>)}</ul>
          </motion.div>
          <motion.div className="half get" aria-hidden="true" {...snap(60, 0.35)}>
            <p className="half-label">Recibís</p>
            <ul>{person.youGet.map((s) => <li key={s}>{s}</li>)}</ul>
          </motion.div>
        </div>

        <div className="actions">
          <button ref={primary} type="button" className="btn primary-light block" onClick={onChat}>
            <MessageCircle size={18} aria-hidden="true" /> Ir al chat
          </button>
          <button type="button" className="btn secondary block" onClick={onClose}>Seguir descubriendo</button>
        </div>
      </div>
    </motion.div>
  );
}
