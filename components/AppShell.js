"use client";
import { Layers, MessagesSquare, UserRound } from "lucide-react";
import { Logo } from "./ui/Logo";
import { Avatar } from "./ui/Avatar";

const TABS = [
  { id: "discover", label: "Descubrir", Icon: Layers },
  { id: "matches", label: "Matches", Icon: MessagesSquare },
  { id: "profile", label: "Perfil", Icon: UserRound },
];

// Navegación: barra inferior con íconos en mobile, columna lateral en desktop.
export function AppShell({ me, tab, onTab, badge = 0, children, hideNavOnMobile = false }) {
  return (
    <div className={`shell has-shell${hideNavOnMobile ? " nav-hidden-mobile" : ""}`}>
      <nav className="nav" aria-label="Principal">
        <Logo />
        <ul>
          {TABS.map(({ id, label, Icon }) => (
            <li key={id}>
              <button
                type="button" className="nav-item" onClick={() => onTab(id)}
                aria-current={tab === id ? "page" : undefined}
              >
                <Icon size={22} aria-hidden="true" />
                <span>{label}</span>
                {id === "matches" && badge > 0 && (
                  <span className="badge" aria-label={`${badge} en curso`}>{badge}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="nav-me" onClick={() => onTab("profile")}>
          <Avatar uid={me.id} name={me.displayName} photo={me.photo} size={38} />
          <span style={{ minWidth: 0 }}>
            <b>{me.displayName}</b>
            <span className="meta-city">{me.city}</span>
          </span>
        </button>
      </nav>
      <main className="shell-main" id="contenido">
        {!hideNavOnMobile && <div className="mobile-brand"><Logo size={26} /></div>}
        {children}
      </main>
    </div>
  );
}
