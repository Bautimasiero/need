import { doc, getDoc, updateDoc, writeBatch, serverTimestamp, Timestamp } from "firebase/firestore";
import { getDb } from "../lib/firebase";
import { ageFrom } from "../lib/age";

// users/{uid} (público): displayName, city, bio, needs[], offers[], needNote,
//                        photo (JPEG base64), age, availability[]
// users/{uid}/private/info (solo el dueño): birthDate — la fecha nunca se muestra a otros.
export const profileService = {
  async get(uid) {
    const snap = await getDoc(doc(getDb(), "users", uid));
    return { id: uid, ...(snap.exists() ? snap.data() : {}) };
  },

  async getMany(uids) {
    const list = await Promise.all(uids.map((uid) => this.get(uid).catch(() => ({ id: uid }))));
    return Object.fromEntries(list.map((p) => [p.id, p]));
  },

  // Fecha de nacimiento del propio usuario (Date o null).
  async getBirthDate(uid) {
    const snap = await getDoc(doc(getDb(), "users", uid, "private", "info"));
    return snap.exists() ? snap.data().birthDate.toDate() : null;
  },

  // Guarda el perfil. Si la fecha de nacimiento es nueva (perfil nuevo o viejo que se completa),
  // se escribe en el mismo batch: las reglas exigen que exista para aceptar el perfil.
  async save(uid, profile, { birthDate, isNewBirthDate }) {
    const db = getDb();
    const data = {
      displayName: profile.displayName.trim(),
      city: profile.city || "",
      bio: (profile.bio || "").trim(),
      needs: profile.needs,
      offers: profile.offers,
      needNote: (profile.needNote || "").trim(),
      photo: profile.photo,
      availability: profile.availability,
      age: ageFrom(birthDate),
      updatedAt: serverTimestamp(),
    };
    const batch = writeBatch(db);
    if (isNewBirthDate) batch.set(doc(db, "users", uid, "private", "info"), { birthDate: Timestamp.fromDate(birthDate) });
    batch.set(doc(db, "users", uid), data, { merge: true });
    await batch.commit();
    return { id: uid, ...data, birthDate };
  },

  // Mantiene la edad pública al día (por ejemplo, después de un cumpleaños).
  syncAge(uid, age) {
    return updateDoc(doc(getDb(), "users", uid), { age });
  },
};
