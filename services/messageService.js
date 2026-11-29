import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp } from "firebase/firestore";
import { getDb } from "../lib/firebase";

// matches/{id}/messages/{msg}: sender, body, at
export const messageService = {
  subscribe(matchId, onData, onError) {
    const q = query(collection(getDb(), "matches", matchId, "messages"), orderBy("at"));
    // serverTimestamps: "estimate" para que el mensaje recién enviado ya tenga hora.
    return onSnapshot(
      q,
      (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }))),
      onError,
    );
  },

  send(matchId, sender, body) {
    return addDoc(collection(getDb(), "matches", matchId, "messages"), {
      sender, body, at: serverTimestamp(),
    });
  },
};
