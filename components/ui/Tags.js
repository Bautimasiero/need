import { Package } from "lucide-react";
import { THINGS } from "../../lib/skills";

// Lista de habilidades/cosas con el color de su rol (need = Necesito, offer = Ofrezco).
// Las cosas para prestar o regalar llevan un ícono de paquete.
export function Tags({ items = [], kind }) {
  if (!items.length) return null;
  return (
    <ul className="tags">
      {items.map((s) => (
        <li key={s} className={`tag ${kind}`}>
          {THINGS.includes(s) && <Package size={13} aria-label="Cosa:" />}
          {s}
        </li>
      ))}
    </ul>
  );
}
