"use client";
import { useEffect, useMemo, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { MessageCircle } from "lucide-react";
import { Avatar } from "./ui/Avatar";

const CONFETTI_COLORS = ["var(--offer)", "var(--need)", "var(--yes)", "var(--card)", "var(--ink)"];

// Pantalla de match: sol mendocino con rayos, confeti de boletos y las dos mitades que se juntan.
export function MatchCelebration({ me, person, onChat, onClose }) {
  const reduce = useReducedMotion();
  const primary = useRef(null);

  useEffect(() => {
    primary.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Posiciones fijas (pseudoaleatorias) para que no cambien en cada render.
  const confetti = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    left: (i * 37) % 100,
    top: (i * 53) % 90,
    rot: (i * 47) % 180 - 90,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    delay: (i % 7) * 0.12,
    w: 10 + (i % 3) * 6,
  })), []);

  const snap = (from, delay) => (reduce ? {} : {
    initial: { x: from, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: { type: "spring", stiffness: 260, damping: 18, delay },
  });

  return (
    <motion.div
      className="overlay celebration" role="dialog" aria-modal="true" aria-labelledby="match-title" aria-describedby="match-desc"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="sunburst" aria-hidden="true" />
      <div className="confetti" aria-hidden="true">
        {confetti.map((c, i) => (
          <motion.i
            key={i}
            style={{ left: `${c.left}%`, top: reduce ? `${c.top}%` : "-6%", width: c.w, background: c.color }}
            initial={reduce ? { rotate: c.rot } : { y: 0, rotate: c.rot, opacity: 0 }}
            animate={reduce ? { rotate: c.rot } : { y: "112vh", rotate: c.rot + 360, opacity: [0, 1, 1, 0.9] }}
            transition={reduce ? undefined : { duration: 3.2 + (i % 4) * 0.5, delay: c.delay, ease: "easeIn" }}
          />
        ))}
      </div>

      <div className="celebrate">
        <div className="pair" aria-hidden="true">
          <motion.span {...snap(-30, 0.1)}><Avatar uid={me.id} name={me.displayName} photo={me.photo} size={96} /></motion.span>
          <motion.span {...snap(30, 0.1)}><Avatar uid={person.id} name={person.displayName} photo={person.photo} size={96} /></motion.span>
        </div>

        <div>
          <p className="kicker">Encajaron</p>
          <motion.h2
            id="match-title" style={{ marginTop: 8 }}
            {...(reduce ? {} : { initial: { scale: 0.7, rotate: -4 }, animate: { scale: 1, rotate: -2 }, transition: { type: "spring", stiffness: 300, damping: 12, delay: 0.15 } })}
          >
            ¡Es un match!
          </motion.h2>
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
          <button ref={primary} type="button" className="btn block" onClick={onChat}>
            <MessageCircle size={18} aria-hidden="true" /> Ir al chat
          </button>
          <button type="button" className="btn secondary block" onClick={onClose}>Seguir descubriendo</button>
        </div>
      </div>
    </motion.div>
  );
}
