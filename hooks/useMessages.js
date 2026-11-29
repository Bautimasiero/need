"use client";
import { useCallback, useEffect, useState } from "react";
import { messageService } from "../services/messageService";

// Mensajes de un chat en tiempo real.
export function useMessages(matchId, myId) {
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!matchId) return undefined;
    setMessages(null);
    return messageService.subscribe(matchId, setMessages, () => {
      setMessages([]);
      setError("No pudimos cargar los mensajes.");
    });
  }, [matchId]);

  const send = useCallback(async (body) => {
    const text = body.trim();
    if (!text) return;
    try {
      setError("");
      await messageService.send(matchId, myId, text.slice(0, 1000));
    } catch {
      setError("No se pudo enviar el mensaje. Probá de nuevo.");
      throw new Error("send-failed");
    }
  }, [matchId, myId]);

  return { messages, error, send };
}
