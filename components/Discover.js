"use client";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Check, Layers, Pencil, RotateCcw, X, ArrowRight, MessagesSquare } from "lucide-react";
import { SwipeCard } from "./SwipeCard";
import { MatchCelebration } from "./MatchCelebration";
import { Tags } from "./ui/Tags";
import { useCandidates } from "../hooks/useCandidates";

export function Discover({ me, blocked, onEditProfile, onOpenChat, onGoMatches, hasMatches, notify }) {
  const { list, error, reload, decide } = useCandidates(me, blocked);
  const [dir, setDir] = useState(1);
  const [match, setMatch] = useState(null); // { person, matchId }

  const top = list?.[0];

  const handle = useCallback(async (direction) => {
    if (!top || match) return;
    setDir(direction);
    const person = top;
    try {
      const res = await decide(person, direction > 0 ? "accept" : "pass");
      if (res.matched) setMatch({ person, matchId: res.matchId });
    } catch {
      notify("No se pudo registrar tu decisión. Revisá tu conexión.", "error");
    }
  }, [top, match, decide, notify]);

  // Atajos de teclado: ← Paso, → Me interesa
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || match) return;
      const tag = e.target?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag) || e.target?.isContentEditable) return;
      if (e.key === "ArrowRight") { e.preventDefault(); handle(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); handle(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handle, match]);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Descubrir</h1>
          <p>Personas que ofrecen lo que necesitás y necesitan lo que ofrecés.</p>
        </div>
      </div>

      <div className="discover">
        <div className="deck-col">
          {list === null && <DeckSkeleton />}

          {list && list.length > 0 && (
            <>
              <div className="deck" aria-live="polite">
                <AnimatePresence custom={dir} initial={false}>
                  {list.slice(0, 2).reverse().map((p) => (
                    <SwipeCard key={p.id} person={p} depth={list.indexOf(p)} onSwipe={handle} />
                  ))}
                </AnimatePresence>
              </div>

              <div className="deck-actions">
                <div className="round-wrap">
                  <button type="button" className="round" onClick={() => handle(-1)} aria-label={`Paso con ${top.displayName}`}>
                    <X size={30} strokeWidth={2.4} aria-hidden="true" />
                  </button>
                  <span aria-hidden="true">Paso</span>
                </div>
                <p className="deck-count">{list.length === 1 ? "Último perfil" : `${list.length} perfiles`}</p>
                <div className="round-wrap">
                  <button type="button" className="round yes" onClick={() => handle(1)} aria-label={`Me interesa ${top.displayName}`}>
                    <Check size={30} strokeWidth={2.6} aria-hidden="true" />
                  </button>
                  <span aria-hidden="true">Me interesa</span>
                </div>
              </div>
              <p className="kbd-hint">
                Arrastrá la tarjeta o usá <kbd aria-hidden="true">←</kbd> <kbd aria-hidden="true">→</kbd>
                <span className="sr-only">las flechas izquierda y derecha</span> del teclado.
              </p>
            </>
          )}

          {list && list.length === 0 && (
            <div className="empty">
              <span className="empty-icon" aria-hidden="true"><Layers size={28} /></span>
              {error ? (
                <>
                  <h2>No pudimos buscar perfiles</h2>
                  <p>{error}</p>
                  <div className="actions">
                    <button type="button" className="btn" onClick={reload}><RotateCcw size={18} aria-hidden="true" /> Probar de nuevo</button>
                  </div>
                </>
              ) : (
                <>
                  <h2>Ya viste a todos los que encajan con vos</h2>
                  <p>
                    Te mostramos solo a quienes ofrecen algo que necesitás y, a la vez, necesitan algo que ofrecés.
                    Si sumás habilidades a tu perfil, aparecen más cruces. También podés volver más tarde: se suman vecinos todo el tiempo.
                  </p>
                  <div className="actions">
                    <button type="button" className="btn" onClick={onEditProfile}><Pencil size={18} aria-hidden="true" /> Editar mi perfil</button>
                    <button type="button" className="btn secondary" onClick={reload}><RotateCcw size={18} aria-hidden="true" /> Buscar de nuevo</button>
                    {hasMatches && (
                      <button type="button" className="btn quiet" onClick={onGoMatches}>Ver mis matches <ArrowRight size={18} aria-hidden="true" /></button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <aside className="side" aria-label="Tu trueque">
          <div className="side-card">
            <div className="row">
              <h2>Tu trueque</h2>
              <button type="button" className="btn quiet small" onClick={onEditProfile}><Pencil size={16} aria-hidden="true" /> Editar</button>
            </div>
            <h3>Necesito</h3>
            <Tags items={me.needs} kind="need" />
            <h3>Ofrezco</h3>
            <Tags items={me.offers} kind="offer" />
          </div>
          <div className="side-card">
            <h3>Cómo se arma tu pila</h3>
            <ul className="howto">
              <li><Layers size={18} aria-hidden="true" /> Primero aparecen quienes tienen más cruces con vos.</li>
              <li><Check size={18} aria-hidden="true" /> Si los dos se eligen, es match y se abre el chat.</li>
              <li><MessagesSquare size={18} aria-hidden="true" /> Nadie ve tus decisiones de «Paso».</li>
            </ul>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {match && (
          <MatchCelebration
            me={me}
            person={match.person}
            onClose={() => setMatch(null)}
            onChat={() => { const id = match.matchId; setMatch(null); onOpenChat(id); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DeckSkeleton() {
  return (
    <div className="deck" aria-busy="true" aria-label="Buscando personas compatibles">
      <div className="paper-card" style={{ boxShadow: "none", borderColor: "var(--line)" }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <span className="skeleton" style={{ width: 64, height: 64, borderRadius: "50%" }} />
          <span className="skeleton" style={{ width: 140, height: 26 }} />
        </div>
        <span className="skeleton" style={{ display: "block", height: 16, marginTop: 18 }} />
        <span className="skeleton" style={{ display: "block", height: 16, marginTop: 8, width: "70%" }} />
        <span className="skeleton" style={{ display: "block", height: 104, marginTop: 28, borderRadius: 14 }} />
        <p className="muted" style={{ marginTop: 16, fontSize: "0.9rem" }}>Buscando personas que encajen con vos…</p>
      </div>
    </div>
  );
}
