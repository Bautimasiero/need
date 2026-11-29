import { collection, query, where, onSnapshot, doc, updateDoc, arrayUnion } from "firebase/firestore";
import { getDb } from "../lib/firebase";

// matches/{uidA_uidB}: users[], names{}, confirmed[]
export const matchService = {
  subscribe(uid, onData, onError) {
    const q = query(collection(getDb(), "matches"), where("users", "array-contains", uid));
    return onSnapshot(q, (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))), onError);
  },

  confirm(matchId, uid) {
    return updateDoc(doc(getDb(), "matches", matchId), { confirmed: arrayUnion(uid) });
  },
};
