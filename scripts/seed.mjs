#!/usr/bin/env node
// Datos de demo para Need.
//
//   npm run seed                         → crea/actualiza 12 perfiles demo
//   npm run seed -- --target <uid|email> → además, 3 perfiles demo compatibles "aceptan" a ese usuario
//   npm run seed -- --clean              → borra todo lo demo (perfiles, swipes, matches y chats)
//
// Credenciales: GOOGLE_APPLICATION_CREDENTIALS = ruta al JSON de la service account
// (se lee de la variable de entorno o de .env.local). Ese archivo NUNCA se commitea.

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

// ---------- Config ----------
if (existsSync(".env.local") && typeof process.loadEnvFile === "function") process.loadEnvFile(".env.local");

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("Uso: npm run seed [-- --target <uid|email>] [-- --clean]");
  process.exit(0);
}
const targetArg = args.includes("--target") ? args[args.indexOf("--target") + 1] : null;
const clean = args.includes("--clean");
if (args.includes("--target") && (!targetArg || targetArg.startsWith("--"))) fail("Falta el uid (o email) después de --target.");

const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!credPath) fail("Definí GOOGLE_APPLICATION_CREDENTIALS con la ruta al JSON de la service account (ver .env.example).");
if (!existsSync(resolve(credPath))) fail(`No encuentro el archivo de credenciales en: ${resolve(credPath)}`);

initializeApp({ credential: cert(JSON.parse(readFileSync(resolve(credPath), "utf8"))) });
const db = getFirestore();
const auth = getAuth();

// ---------- Perfiles demo ----------
// Las etiquetas tienen que ser idénticas a las de lib/skills.js (el matching compara strings).
const DEMO = [
  { uid: "demo01", displayName: "Lucía Ferrer", city: "Godoy Cruz", offers: ["Guitarra", "Inglés"], needs: ["Reparar bicicletas", "Plomería"],
    bio: "Doy clases de guitarra los sábados. Tomo mate en la plaza de Godoy Cruz casi todas las tardes.",
    needNote: "Se me rompió el cambio de la bici y la canilla del baño gotea." },
  { uid: "demo02", displayName: "Martín Quiroga", city: "Maipú", offers: ["Reparar bicicletas", "Carpintería"], needs: ["Inglés", "Diseño gráfico"],
    bio: "Tengo un tallercito en el garage. Arreglo bicis desde los 15 y hago muebles a medida.",
    needNote: "Quiero practicar inglés antes de un viaje en marzo." },
  { uid: "demo03", displayName: "Sofía Gil", city: "Capital", offers: ["Diseño gráfico", "Fotografía"], needs: ["Cocina", "Entrenamiento físico"],
    bio: "Diseñadora freelance. Saco fotos de eventos chicos y de emprendimientos del barrio.",
    needNote: "Quiero aprender a cocinar algo más que fideos." },
  { uid: "demo04", displayName: "Rubén Videla", city: "Guaymallén", offers: ["Plomería", "Electricidad"], needs: ["Programación", "Contabilidad básica"],
    bio: "Plomero matriculado, 30 años en el oficio. Mis hijos dicen que me tengo que modernizar.",
    needNote: "Necesito una planilla para llevar las cuentas de los trabajos." },
  { uid: "demo05", displayName: "Valentina Sosa", city: "Luján de Cuyo", offers: ["Cocina", "Repostería"], needs: ["Fotografía", "Jardinería"],
    bio: "Hago tortas por encargo. Si me das una mano con el jardín, te enseño mi budín de nuez.",
    needNote: "Tengo un patio lindo pero abandonado desde el invierno." },
  { uid: "demo06", displayName: "Facundo Herrera", city: "Las Heras", offers: ["Programación", "Clases de matemática"], needs: ["Guitarra", "Mudanzas / flete"],
    bio: "Estudio ingeniería en la UNCuyo y doy clases de matemática a chicos de secundaria.",
    needNote: "Me mudo a fin de mes y no tengo cómo llevar la heladera." },
  { uid: "demo07", displayName: "Carla Ortiz", city: "San Rafael", offers: ["Costura", "Cuidado de mascotas"], needs: ["Electricidad", "Redacción y corrección"],
    bio: "Hago arreglos de ropa y cuido perros cuando sus dueños se van de viaje.",
    needNote: "Tengo un enchufe en la cocina que hace chispas." },
  { uid: "demo08", displayName: "Jorge Morales", city: "Tunuyán", offers: ["Mudanzas / flete", "Jardinería"], needs: ["Idiomas (portugués)", "Costura"],
    bio: "Trabajo en una finca del Valle de Uco y tengo una camioneta que casi siempre está libre.",
    needNote: "Vienen turistas de Brasil a la finca y me cuesta entenderlos." },
  { uid: "demo09", displayName: "Micaela Ríos", city: "San Martín", offers: ["Idiomas (portugués)", "Redacción y corrección"], needs: ["Repostería", "Cuidado de mascotas"],
    bio: "Traductora. Viví tres años en Florianópolis y extraño hablar portugués.",
    needNote: "Viajo en enero y no tengo con quién dejar a mi gata." },
  { uid: "demo10", displayName: "Nicolás Pereyra", city: "Godoy Cruz", offers: ["Entrenamiento físico", "Electricidad"], needs: ["Diseño gráfico", "Cocina"],
    bio: "Profe de educación física. Entreno a un grupo de running en el Parque San Martín.",
    needNote: "Necesito un logo para el grupo de running." },
  { uid: "demo11", displayName: "Agustina Lucero", city: "Maipú", offers: ["Contabilidad básica", "Inglés"], needs: ["Carpintería", "Costura"],
    bio: "Contadora. Me encanta restaurar muebles viejos aunque todavía no sé bien cómo.",
    needNote: "Quiero arreglar una mesa de mi abuela que tiene una pata floja." },
  { uid: "demo12", displayName: "Diego Funes", city: "Rivadavia", offers: ["Jardinería", "Carpintería"], needs: ["Clases de matemática", "Programación"],
    bio: "Hago muebles con madera recuperada y tengo una huerta grande en el fondo de casa.",
    needNote: "Mi hijo rinde matemática en diciembre." },
];
const DEMO_IDS = DEMO.map((d) => d.uid);

// ---------- Acciones ----------
async function seedProfiles() {
  const batch = db.batch();
  for (const { uid, ...p } of DEMO) {
    batch.set(db.doc(`users/${uid}`), { ...p, demo: true, updatedAt: FieldValue.serverTimestamp() });
  }
  await batch.commit();
  console.log(`✔ ${DEMO.length} perfiles demo creados/actualizados.`);

  const password = process.env.SEED_DEMO_PASSWORD;
  if (!password) {
    console.log("  (Sin SEED_DEMO_PASSWORD: no se crean cuentas para ingresar como perfil demo.)");
    return;
  }
  for (const d of DEMO) {
    const data = { email: `${d.uid}@need.test`, password, displayName: d.displayName };
    try { await auth.updateUser(d.uid, data); } catch { await auth.createUser({ uid: d.uid, ...data }); }
  }
  console.log("✔ Cuentas demo listas: demo01@need.test … demo12@need.test (contraseña: SEED_DEMO_PASSWORD).");
}

// Misma regla de compatibilidad que lib/matching.js
function exchange(me, other) {
  return {
    youGet: other.offers.filter((o) => me.needs.includes(o)),
    youGive: other.needs.filter((n) => me.offers.includes(n)),
  };
}

async function seedTarget(target) {
  let uid = target;
  if (target.includes("@")) {
    try { uid = (await auth.getUserByEmail(target)).uid; } catch { fail(`No hay ningún usuario con el email ${target}.`); }
  }
  const snap = await db.doc(`users/${uid}`).get();
  const me = snap.data();
  if (!me?.needs?.length || !me?.offers?.length) {
    fail(`El usuario ${uid} todavía no completó su perfil (Necesito y Ofrezco). Completalo en la app y volvé a correr el seed.`);
  }

  // Descarto los demo que el usuario ya evaluó (no le aparecerían en Descubrir).
  const already = await db.collection("swipes").where("from", "==", uid).get();
  const seen = new Set(already.docs.map((d) => d.data().to));

  const ranked = DEMO
    .filter((d) => !seen.has(d.uid))
    .map((d) => ({ d, ...exchange(me, d) }))
    .filter((x) => x.youGet.length && x.youGive.length)
    .sort((a, b) => (b.youGet.length + b.youGive.length) - (a.youGet.length + a.youGive.length))
    .slice(0, 3);

  if (!ranked.length) {
    fail("Ningún perfil demo encaja con ese usuario. Sumale habilidades (por ejemplo Inglés en Ofrezco y Plomería en Necesito) y probá de nuevo.");
  }

  const batch = db.batch();
  for (const { d } of ranked) {
    batch.set(db.doc(`swipes/${d.uid}_${uid}`), { from: d.uid, to: uid, decision: "accept", at: FieldValue.serverTimestamp() });
  }
  await batch.commit();

  console.log(`✔ ${ranked.length} perfiles demo ya aceptaron a ${me.displayName || uid}:`);
  for (const { d, youGive, youGet } of ranked) {
    console.log(`   • ${d.displayName} (${d.city}) — da: ${youGive.join(", ")} ↔ recibe: ${youGet.join(", ")}`);
  }
  console.log("  Al tocar «Me interesa» en cualquiera de ellos, el match se genera al instante.");
  if (ranked.length < 3) console.log("  ⚠ Hay menos de 3 compatibles: sumá habilidades al perfil para tener más.");
}

async function cleanDemo() {
  const swipeDocs = [];
  for (const field of ["from", "to"]) {
    for (let i = 0; i < DEMO_IDS.length; i += 10) {
      const s = await db.collection("swipes").where(field, "in", DEMO_IDS.slice(i, i + 10)).get();
      swipeDocs.push(...s.docs);
    }
  }
  const matchDocs = (await db.collection("matches").where("users", "array-contains-any", DEMO_IDS.slice(0, 10)).get()).docs
    .concat((await db.collection("matches").where("users", "array-contains-any", DEMO_IDS.slice(10)).get()).docs);

  for (const m of matchDocs) await db.recursiveDelete(m.ref); // incluye los mensajes del chat
  const batch = db.batch();
  new Map(swipeDocs.map((d) => [d.id, d.ref])).forEach((ref) => batch.delete(ref));
  DEMO_IDS.forEach((id) => batch.delete(db.doc(`users/${id}`)));
  await batch.commit();
  for (const id of DEMO_IDS) await auth.deleteUser(id).catch(() => {});
  console.log(`✔ Datos demo borrados (${DEMO_IDS.length} perfiles, ${swipeDocs.length} swipes, ${matchDocs.length} matches).`);
}

function fail(msg) {
  console.error(`✖ ${msg}`);
  process.exit(1);
}

// ---------- Main ----------
try {
  if (clean) {
    await cleanDemo();
  } else {
    await seedProfiles();
    if (targetArg) await seedTarget(targetArg);
  }
  process.exit(0);
} catch (e) {
  fail(e.message);
}
