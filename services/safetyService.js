import {
  addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, where,
} from "firebase/firestore";
import { getDb } from "../lib/firebase";

// Motivos de reporte (los mismos que acepta firestore.rules).
export const REPORT_REASONS = [
  { id: "perfil-falso", label: "Perfil falso o foto que no es de la persona" },
  { id: "menor", label: "Parece menor de edad" },
  { id: "acoso", label: "Acoso, insultos o mensajes fuera de lugar" },
  { id: "estafa", label: "Estafa, pide plata o no cumplió el trueque" },
  { id: "otro", label: "Otro motivo" },
];

// reports/{id}: reporter, reported, matchId, reason, details, at  (solo se crean; se revisan en la consola)
// blocks/{bloqueador_bloqueado}: blocker, blocked, at
export const safetyService = {
  report({ matchId, reporter, reported, reason, details }) {
    return addDoc(collection(getDb(), "reports"), {
      reporter, reported, matchId, reason, details: (details || "").trim().slice(0, 500), at: serverTimestamp(),
    });
  },

  block(blocker, blocked) {
    return setDoc(doc(getDb(), "blocks", `${blocker}_${blocked}`), { blocker, blocked, at: serverTimestamp() });
  },

  unblock(blocker, blocked) {
    return deleteDoc(doc(getDb(), "blocks", `${blocker}_${blocked}`));
  },

  // Bloqueos en los que participo: los que hice yo y los que me hicieron.
  subscribe(uid, onData) {
    const db = getDb();
    const state = { byMe: new Set(), ofMe: new Set(), ready: [false, false] };
    const emit = () => { if (state.ready.every(Boolean)) onData({ byMe: new Set(state.byMe), ofMe: new Set(state.ofMe) }); };
    const fail = () => { state.ready = [true, true]; emit(); };
    const u1 = onSnapshot(query(collection(db, "blocks"), where("blocker", "==", uid)), (s) => {
      state.byMe = new Set(s.docs.map((d) => d.data().blocked)); state.ready[0] = true; emit();
    }, fail);
    const u2 = onSnapshot(query(collection(db, "blocks"), where("blocked", "==", uid)), (s) => {
      state.ofMe = new Set(s.docs.map((d) => d.data().blocker)); state.ready[1] = true; emit();
    }, fail);
    return () => { u1(); u2(); };
  },
};
