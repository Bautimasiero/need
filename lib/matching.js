// Regla de compatibilidad (pura, sin Firebase): yo necesito lo que el otro ofrece
// Y el otro necesita lo que yo ofrezco.
//   youGet  = lo que el otro ofrece y yo necesito  → "Recibís"
//   youGive = lo que el otro necesita y yo ofrezco → "Vos das"
export function exchangeBetween(me, other) {
  return {
    youGet: (other.offers || []).filter((o) => (me.needs || []).includes(o)),
    youGive: (other.needs || []).filter((n) => (me.offers || []).includes(n)),
  };
}

export function isComplementary(me, other) {
  const { youGet, youGive } = exchangeBetween(me, other);
  return youGet.length > 0 && youGive.length > 0;
}

// Más cruces primero (mismo criterio que la v1).
export function byAffinity(a, b) {
  return (b.youGet.length + b.youGive.length) - (a.youGet.length + a.youGive.length);
}
