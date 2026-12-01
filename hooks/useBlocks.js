"use client";
import { useEffect, useMemo, useState } from "react";
import { safetyService } from "../services/safetyService";

// Bloqueos en tiempo real: a quién bloqueé y quién me bloqueó.
export function useBlocks(uid) {
  const [blocks, setBlocks] = useState({ byMe: new Set(), ofMe: new Set(), ready: false });

  useEffect(() => safetyService.subscribe(uid, (b) => setBlocks({ ...b, ready: true })), [uid]);

  // Cualquier bloqueo entre los dos, en cualquier dirección.
  const any = useMemo(() => new Set([...blocks.byMe, ...blocks.ofMe]), [blocks]);
  return { ...blocks, any };
}
