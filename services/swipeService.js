import {
  doc, getDoc, setDoc, getDocs, collection, query, where, limit, serverTimestamp,
} from "firebase/firestore";
import { getDb } from "../lib/firebase";
import { exchangeBetween, byAffinity } from "../lib/matching";

export const swipeService = {
  // Candidatos: ofrecen algo que necesito, necesitan algo que ofrezco y todavía no los evalué.
  // Solo perfiles verificados (mayores de edad con foto): los perfiles viejos sin completar no aparecen.
  async candidates(me) {
    const db = getDb();
    const mine = await getDocs(query(collection(db, "swipes"), where("from", "==", me.id)));
    const seen = new Set(mine.docs.map((d) => d.data().to));
    const snap = await getDocs(query(
      collection(db, "users"), where("offers", "array-contains-any", me.needs.slice(0, 10)), limit(50),
    ));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((u) => u.id !== me.id && !seen.has(u.id) && u.needs?.some((n) => me.offers.includes(n)))
      .filter((u) => u.age >= 18 && u.photo)
      .map((u) => ({ ...u, ...exchangeBetween(me, u) }))
      .sort(byAffinity);
  },

  // Registra la decisión. Si es "accept" y el otro ya me aceptó, crea el match.
  // Devuelve { matched, matchId }.
  async decide(me, other, decision) {
    const db = getDb();
    await setDoc(doc(db, "swipes", `${me.id}_${other.id}`), {
      from: me.id, to: other.id, decision, at: serverTimestamp(),
    });
    if (decision !== "accept") return { matched: false };

    const back = await getDoc(doc(db, "swipes", `${other.id}_${me.id}`)).catch(() => null);
    if (!(back?.exists() && back.data().decision === "accept")) return { matched: false };

    const users = [me.id, other.id].sort();
    const matchId = users.join("_");
    await setDoc(doc(db, "matches", matchId), {
      users,
      names: { [me.id]: me.displayName, [other.id]: other.displayName },
      confirmed: [],
      createdAt: serverTimestamp(),
    }).catch(() => {}); // si el otro lado ya lo creó, no pasa nada
    return { matched: true, matchId };
  },
};
