"use client";
import { motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { CalendarClock, MapPin } from "lucide-react";
import { summarize } from "../lib/availability";
import { Avatar } from "./ui/Avatar";
import { TradeTicket } from "./ui/TradeTicket";

const THRESHOLD = 110; // px de arrastre para decidir

const variants = {
  exit: (dir) => ({
    x: dir * 560,
    rotate: dir * 16,
    opacity: 0,
    transition: { duration: 0.32, ease: [0.4, 0, 1, 1] },
  }),
  exitReduced: { opacity: 0, transition: { duration: 0.15 } },
};

// Tarjeta arrastrable: derecha = Me interesa, izquierda = Paso.
export function SwipeCard({ person, depth, onSwipe }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-260, 260], reduce ? [0, 0] : [-9, 9]);
  const yes = useTransform(x, [24, THRESHOLD], [0, 1]);
  const no = useTransform(x, [-THRESHOLD, -24], [1, 0]);
  const isTop = depth === 0;

  return (
    <motion.article
      className={`swipe paper-card${isTop ? "" : " under"}`}
      style={{ x, rotate, zIndex: 10 - depth }}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 24 }}
      animate={{ opacity: 1, scale: isTop ? 1 : 0.955, y: isTop ? 0 : 16 }}
      exit={reduce ? "exitReduced" : "exit"}
      variants={variants}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={(_, info) => {
        if (info.offset.x > THRESHOLD || info.velocity.x > 650) onSwipe(1);
        else if (info.offset.x < -THRESHOLD || info.velocity.x < -650) onSwipe(-1);
      }}
      aria-hidden={isTop ? undefined : true}
      aria-label={isTop ? `Perfil de ${person.displayName}` : undefined}
    >
      <motion.span className="stamp yes" style={{ opacity: yes }} aria-hidden="true">Me interesa</motion.span>
      <motion.span className="stamp no" style={{ opacity: no }} aria-hidden="true">Paso</motion.span>

      <div className="card-head">
        <Avatar uid={person.id} name={person.displayName} photo={person.photo} size={76} />
        <div style={{ minWidth: 0 }}>
          <h2 className="card-name">{person.displayName}<span className="card-age">, {person.age}</span></h2>
          {person.city && <p className="card-place"><MapPin size={14} aria-hidden="true" /> {person.city}</p>}
        </div>
      </div>

      {person.bio && <p className="card-bio">{person.bio}</p>}
      {person.availability?.length > 0 && (
        <p className="card-avail"><CalendarClock size={15} aria-hidden="true" /> {summarize(person.availability)}</p>
      )}
      {person.needNote && (
        <p className="card-note"><b>Lo que busca:</b> {person.needNote}</p>
      )}

      <div className="perf" aria-hidden="true" />
      <TradeTicket youGive={person.youGive} youGet={person.youGet} />
    </motion.article>
  );
}
