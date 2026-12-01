import { initializeApp, getApps } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

// Con NEXT_PUBLIC_USE_EMULATOR=1 la app usa el emulador local (npm run emulators),
// sin tocar el proyecto real. Útil para probar reglas y datos de demo.
const useEmulator = process.env.NEXT_PUBLIC_USE_EMULATOR === "1";

const cfg = useEmulator
  ? { apiKey: "demo-key", authDomain: "localhost", projectId: "demo-need", appId: "demo" }
  : {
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
  if (!auth) {
    auth = getAuth(app());
    if (useEmulator) connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  return auth;
}

export function getDb() {
  if (!db) {
    db = getFirestore(app());
    if (useEmulator) connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return db;
}
