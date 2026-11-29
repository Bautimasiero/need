import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getDb } from "../lib/firebase";

// users/{uid}: displayName, city, bio, needs[], offers[] (+ needNote opcional)
export const profileService = {
  async get(uid) {
    const snap = await getDoc(doc(getDb(), "users", uid));
    return { id: uid, ...(snap.exists() ? snap.data() : {}) };
  },

  async getMany(uids) {
    const list = await Promise.all(uids.map((uid) => this.get(uid).catch(() => ({ id: uid }))));
    return Object.fromEntries(list.map((p) => [p.id, p]));
  },

  async save(uid, profile) {
    const data = {
      displayName: profile.displayName.trim(),
      city: profile.city || "",
      bio: (profile.bio || "").trim(),
      needs: profile.needs,
      offers: profile.offers,
      needNote: (profile.needNote || "").trim(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(getDb(), "users", uid), data, { merge: true });
    return { id: uid, ...data };
  },
};
