"use client";
import { CalendarClock, LogOut, MapPin, Pencil } from "lucide-react";
import { Avatar } from "./ui/Avatar";
import { Tags } from "./ui/Tags";
import { summarize } from "../lib/availability";

export function ProfileView({ me, onEdit, onSignOut }) {
  return (
    <div className="page">
      <div className="profile">
        <section className="profile-hero" aria-labelledby="profile-name">
          <Avatar uid={me.id} name={me.displayName} photo={me.photo} size={96} label={`Foto de ${me.displayName}`} />
          <div className="who">
            <p className="kicker">Tu perfil</p>
            <h1 id="profile-name" style={{ marginTop: 4 }}>{me.displayName}, {me.age}</h1>
            <p className="card-place"><MapPin size={14} aria-hidden="true" /> {me.city || "Sin departamento"} · {me.email}</p>
          </div>
          <button type="button" className="btn" onClick={onEdit}><Pencil size={18} aria-hidden="true" /> Editar perfil</button>
        </section>

        <div className="profile-cols">
          <section className="profile-block" aria-labelledby="p-need">
            <h2 id="p-need"><span className="swatch" style={{ background: "var(--need)" }} aria-hidden="true" /> Necesito</h2>
            <Tags items={me.needs} kind="need" />
            {me.needNote && <p className="card-note">{me.needNote}</p>}
          </section>
          <section className="profile-block" aria-labelledby="p-offer">
            <h2 id="p-offer"><span className="swatch" style={{ background: "var(--offer)" }} aria-hidden="true" /> Ofrezco</h2>
            <Tags items={me.offers} kind="offer" />
          </section>
          <section className="profile-block" aria-labelledby="p-avail">
            <h2 id="p-avail"><CalendarClock size={20} aria-hidden="true" /> Horarios</h2>
            <p>{summarize(me.availability)}</p>
          </section>
          <section className="profile-block" aria-labelledby="p-bio">
            <h2 id="p-bio">Sobre vos</h2>
            <p className={me.bio ? "" : "muted"}>{me.bio || "Todavía no contaste nada sobre vos. Un par de líneas ayudan a que te elijan."}</p>
          </section>
        </div>

        <div className="profile-foot">
          <p className="muted" style={{ fontSize: "0.9rem" }}>Need · Tu fecha de nacimiento no se muestra a nadie: solo tu edad.</p>
          <button type="button" className="btn secondary small" onClick={onSignOut}>
            <LogOut size={16} aria-hidden="true" /> Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
}
