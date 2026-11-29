"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { matchService } from "../services/matchService";
import { profileService } from "../services/profileService";
import { exchangeBetween } from "../lib/matching";

// Matches en tiempo real, enriquecidos con el perfil del otro y el intercambio.
export function useMatches(me) {
  const [raw, setRaw] = useState(null);
  const [profiles, setProfiles] = useState({});
  const [error, setError] = useState("");
  const requested = useRef(new Set());

  useEffect(() => matchService.subscribe(me.id, setRaw, () => {
    setRaw([]);
    setError("No pudimos cargar tus matches.");
  }), [me.id]);

  // Trae (una sola vez) el perfil de cada persona con la que hay match.
  useEffect(() => {
    if (!raw) return;
    const missing = raw.map((m) => m.users.find((u) => u !== me.id)).filter((id) => id && !requested.current.has(id));
    if (!missing.length) return;
    missing.forEach((id) => requested.current.add(id));
    profileService.getMany(missing).then((p) => setProfiles((prev) => ({ ...prev, ...p })));
  }, [raw, me.id]);

  const matches = useMemo(() => {
    if (!raw) return null;
    return raw
      .map((m) => {
        const otherId = m.users.find((u) => u !== me.id);
        const other = { id: otherId, displayName: m.names?.[otherId] || "Vecino/a", ...(profiles[otherId] || {}) };
        const confirmed = m.confirmed || [];
        return {
          ...m,
          other,
          ...exchangeBetween(me, other),
          iConfirmed: confirmed.includes(me.id),
          otherConfirmed: confirmed.includes(otherId),
          completed: confirmed.length === 2,
        };
      })
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  }, [raw, profiles, me]);

  return { matches, error };
}
