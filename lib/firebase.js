import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Si faltan variables, la app muestra un aviso en vez de romperse (y el build no falla).
export const isConfigured = Boolean(cfg.apiKey && cfg.projectId);

// Inicialización perezosa (patrón Singleton): una sola instancia, creada recién cuando se usa.
let auth = null;
let db = null;

function app() {
  return getApps().length ? getApps()[0] : initializeApp(cfg);
}

export function getAuthInstance() {
  if (!auth) auth = getAuth(app());
  return auth;
}

export function getDb() {
  if (!db) db = getFirestore(app());
  return db;
}
