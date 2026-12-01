"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { swipeService } from "../services/swipeService";

// Pila de perfiles compatibles para Descubrir (sin personas bloqueadas en ninguna dirección).
export function useCandidates(me, blocked) {
  const [list, setList] = useState(null); // null = cargando
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setList(null);
    setError("");
    try {
      setList(await swipeService.candidates(me));
    } catch {
      setList([]);
      setError("No pudimos buscar perfiles. Revisá tu conexión y probá de nuevo.");
    }
  }, [me]);

  useEffect(() => { load(); }, [load]);

  // Saca la tarjeta de la pila y registra la decisión. Devuelve { matched, matchId }.
  const decide = useCallback(async (other, decision) => {
    setList((l) => (l || []).filter((x) => x.id !== other.id));
    return swipeService.decide(me, other, decision);
  }, [me]);

  const visible = useMemo(() => list && list.filter((u) => !blocked.has(u.id)), [list, blocked]);
  return { list: visible, error, reload: load, decide };
}
