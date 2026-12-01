"use client";
import { motion, useReducedMotion } from "motion/react";
import { MapPin } from "lucide-react";
import { Logo } from "./ui/Logo";
import { Avatar } from "./ui/Avatar";
import { TradeTicket } from "./ui/TradeTicket";
import { portrait } from "../lib/portrait";

const LUCIA = portrait({ bg: "#7a3b2e", skin: "#d9a27e", hair: "#3b2416", shirt: "#2c6a43", long: true });

const STEPS = [
  {
    title: "Publicá lo que necesitás y ofrecés",
    text: "Elegís tus habilidades de una lista común, así los cruces son exactos y nadie se pierde por cómo lo escribió.",
  },
  {
    title: "Deslizá perfiles compatibles",
    text: "Solo ves gente que ofrece lo que necesitás y necesita lo que ofrecés. A la derecha te interesa, a la izquierda pasás.",
  },
  {
    title: "Hagan match y coordinen por chat",
    text: "Si los dos se eligen, se abre un chat privado para acordar día, lugar y cómo lo hacen. Cuando termina, lo confirman.",
  },
];

export function Welcome({ onRegister, onLogin }) {
  const reduce = useReducedMotion();
  const rise = (i) => (reduce ? {} : {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: 0.08 * i, ease: [0.2, 0.8, 0.2, 1] },
  });

  return (
    <div className="welcome">
      <header className="welcome-top">
        <Logo />
        <button type="button" className="btn quiet" onClick={onLogin}>Ingresar</button>
      </header>

      <main>
        <section className="welcome-hero" aria-labelledby="welcome-title">
          <div>
            <motion.p className="kicker" {...rise(0)}>Trueque de habilidades · Mendoza</motion.p>
            <motion.h1 id="welcome-title" {...rise(1)} style={{ marginTop: 14 }}>
              Lo que sabés hacer <em>vale</em>. Cambialo por lo que <span className="need-word">te falta</span>.
            </motion.h1>
            <motion.p className="welcome-lede" {...rise(2)}>
              Need junta a vecinos que se pueden dar una mano. Vos ofrecés lo que sabés y recibís lo que necesitás.
              No hay plata de por medio: la moneda es tu talento y tu tiempo.
            </motion.p>
            <motion.div className="welcome-cta" {...rise(3)}>
              <button type="button" className="btn" onClick={onRegister}>Crear mi cuenta</button>
              <button type="button" className="btn secondary" onClick={onLogin}>Ya tengo cuenta</button>
            </motion.div>
            <motion.p className="welcome-place" {...rise(4)}>
              <MapPin size={16} aria-hidden="true" /> Para vecinos de los 18 departamentos de Mendoza.
            </motion.p>
          </div>

          <motion.figure
            className="welcome-demo" aria-label="Ejemplo de tarjeta de intercambio" style={{ margin: 0 }}
            {...(reduce ? {} : {
              initial: { opacity: 0, rotate: 4, y: 24 },
              animate: { opacity: 1, rotate: 1.5, y: 0 },
              transition: { duration: 0.7, delay: 0.25, ease: [0.2, 0.8, 0.2, 1] },
            })}
          >
            <div className="paper-card" aria-hidden="true" />
            <div className="paper-card">
              <span className="stamp yes" aria-hidden="true">Me interesa</span>
              <div className="card-head">
                <Avatar uid="demo-lucia" name="Lucía Ferrer" photo={LUCIA} size={64} />
                <div>
                  <p className="card-name">Lucía<span className="card-age">, 34</span></p>
                  <p className="card-place"><MapPin size={14} aria-hidden="true" /> Godoy Cruz</p>
                </div>
              </div>
              <p className="card-bio">Doy clases de guitarra los sábados. Mi bici hace un ruido raro desde marzo.</p>
              <div className="perf" aria-hidden="true" />
              <TradeTicket youGive={["Reparar bicicletas"]} youGet={["Guitarra"]} />
            </div>
          </motion.figure>
        </section>

        <section aria-labelledby="como-funciona">
          <h2 id="como-funciona" className="sr-only">Cómo funciona</h2>
          <ol className="steps" style={{ listStyle: "none", margin: "0 auto" }}>
            {STEPS.map((s, i) => (
              <motion.li key={s.title} className="step" {...rise(5 + i)}>
                <span className="step-num" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </motion.li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="welcome-foot">
        Need · Prototipo v2 · Proyecto universitario ITU, UNCuyo, Mendoza
      </footer>
    </div>
  );
}
