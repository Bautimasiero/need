// Lista de habilidades con el color de su rol (need = Necesito, offer = Ofrezco).
export function Tags({ items = [], kind }) {
  if (!items.length) return null;
  return (
    <ul className="tags">
      {items.map((s) => <li key={s} className={`tag ${kind}`}>{s}</li>)}
    </ul>
  );
}
