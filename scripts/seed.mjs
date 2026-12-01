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
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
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

// Con el emulador (FIRESTORE_EMULATOR_HOST) no hacen falta credenciales.
const emulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
if (emulator) {
  initializeApp({ projectId: process.env.GCLOUD_PROJECT || "demo-need" });
  console.log(`(Usando el emulador en ${process.env.FIRESTORE_EMULATOR_HOST})`);
} else {
  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath) fail("Definí GOOGLE_APPLICATION_CREDENTIALS con la ruta al JSON de la service account (ver .env.example).");
  if (!existsSync(resolve(credPath))) fail(`No encuentro el archivo de credenciales en: ${resolve(credPath)}`);
  initializeApp({ credential: cert(JSON.parse(readFileSync(resolve(credPath), "utf8"))) });
}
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
// Datos de la versión final: edad (con fecha privada), retrato ilustrado, horarios y cosas.
const EXTRA = {
  "demo01":{"age":34,"look":["#7a3b2e","#d9a27e","#3b2416","#2c6a43",true],"availability":["sab-manana","sab-tarde","dom-tarde"]},
  "demo02":{"age":41,"look":["#2f5d62","#c98e6b","#1d1410","#a4500f",false],"availability":["lun-noche","mie-noche","vie-noche","sab-manana"],"addOffers":["Herramientas"]},
  "demo03":{"age":27,"look":["#5b4a8a","#e0b394","#6b3a1f","#1d4e89",true],"availability":["lun-tarde","mar-tarde","jue-tarde"]},
  "demo04":{"age":58,"look":["#6b5b1f","#b07c5b","#9a9a9a","#2f5d62",false],"availability":["lun-manana","mar-manana","mie-manana","jue-manana","vie-manana"]},
  "demo05":{"age":36,"look":["#8a3f5c","#d6a07c","#2a1a12","#e7c9a4",true],"availability":["mar-tarde","jue-tarde","dom-manana"],"addNeeds":["Plantas y plantines"]},
  "demo06":{"age":22,"look":["#35603a","#e3b896","#18110c","#7a3b2e",false],"availability":["lun-noche","mar-noche","sab-tarde","dom-tarde"],"addNeeds":["Bicicleta o monopatín"]},
  "demo07":{"age":45,"look":["#3e4f7a","#c48a66","#5a3420","#a4500f",true],"availability":["mie-tarde","vie-tarde","sab-manana"]},
  "demo08":{"age":50,"look":["#7a4a1c","#a8714f","#2d211a","#2c6a43",false],"availability":["sab-manana","sab-tarde","dom-manana"],"addOffers":["Plantas y plantines"]},
  "demo09":{"age":31,"look":["#2f5d62","#e6bb9a","#8c4a25","#5b4a8a",true],"availability":["lun-tarde","mie-tarde","vie-tarde"],"addOffers":["Libros y apuntes"]},
  "demo10":{"age":29,"look":["#1d4e89","#bf8661","#1a120d","#f6b81c",false],"availability":["lun-manana","mie-manana","vie-manana","sab-manana"],"addOffers":["Bicicleta o monopatín"]},
  "demo11":{"age":38,"look":["#8a3f5c","#dcae8a","#3d2416","#2f5d62",true],"availability":["mar-noche","jue-noche","dom-tarde"],"addNeeds":["Muebles"]},
  "demo12":{"age":47,"look":["#35603a","#b8805e","#4a3326","#7a4a1c",false],"availability":["sab-manana","sab-tarde","dom-manana","dom-tarde"],"addOffers":["Muebles"]},
};
for (const d of DEMO) {
  const e = EXTRA[d.uid];
  const [bg, skin, hair, shirt, long] = e.look;
  Object.assign(d, {
    age: e.age,
    availability: e.availability,
    photo: portrait({ bg, skin, hair, shirt, long }),
    offers: [...d.offers, ...(e.addOffers || [])],
    needs: [...d.needs, ...(e.addNeeds || [])],
  });
}
const DEMO_IDS = DEMO.map((d) => d.uid);

// Fecha de nacimiento coherente con la edad: cumple años dentro de 1 a 4 meses.
function birthDateFor(age, i) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + 30 + i * 7);
  d.setUTCFullYear(d.getUTCFullYear() - age - 1);
  return Timestamp.fromDate(d);
}

// Retrato ilustrado (SVG): igual que lib/portrait.js. Es un dibujo, no una foto real.
function portrait({ bg, skin, hair, shirt, long }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="${bg}"/>${long ? `<path d="M30 62 Q28 26 60 24 Q92 26 90 62 L92 96 L28 96 Z" fill="${hair}"/>` : ""}<path d="M18 120 Q20 86 60 84 Q100 86 102 120 Z" fill="${shirt}"/><rect x="52" y="70" width="16" height="18" rx="6" fill="${skin}"/><ellipse cx="60" cy="54" rx="22" ry="25" fill="${skin}"/><path d="M37 50 Q38 26 60 26 Q84 26 84 50 Q74 38 60 40 Q46 38 37 50 Z" fill="${hair}"/><circle cx="52" cy="56" r="2.4" fill="#211d18"/><circle cx="68" cy="56" r="2.4" fill="#211d18"/><path d="M53 66 Q60 71 67 66" stroke="#211d18" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

// ---------- Acciones ----------
async function seedProfiles() {
  const batch = db.batch();
  DEMO.forEach(({ uid, ...p }, i) => {
    batch.set(db.doc(`users/${uid}/private/info`), { birthDate: birthDateFor(p.age, i) });
    batch.set(db.doc(`users/${uid}`), { ...p, demo: true, updatedAt: FieldValue.serverTimestamp() });
  });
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
  await batch.commit();
  for (const id of DEMO_IDS) await db.recursiveDelete(db.doc(`users/${id}`)); // incluye private/info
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
