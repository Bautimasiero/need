// Tests de firestore.rules contra el emulador:  npm run test:rules
import { readFileSync } from "node:fs";
import { test, before, after, beforeEach } from "node:test";
import {
  initializeTestEnvironment, assertSucceeds, assertFails,
} from "@firebase/rules-unit-testing";
import {
  doc, getDoc, setDoc, addDoc, deleteDoc, updateDoc, collection, writeBatch,
  Timestamp, serverTimestamp, arrayUnion,
} from "firebase/firestore";

let env;
const PHOTO = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";
const yearsAgo = (y, extraDays = 0) => {
  const d = new Date();
  d.setUTCFullYear(d.getUTCFullYear() - y);
  d.setUTCDate(d.getUTCDate() + extraDays);
  return Timestamp.fromDate(d);
};
const profile = (over = {}) => ({
  displayName: "Ana", city: "Capital", bio: "", needs: ["Plomería"], offers: ["Guitarra"],
  age: 30, photo: PHOTO, availability: ["lun-tarde"], ...over,
});
const db = (uid) => (uid ? env.authenticatedContext(uid) : env.unauthenticatedContext()).firestore();

// Escribe perfil público + fecha privada en un batch (como hace la app).
async function saveProfile(uid, data = profile(), birthDate = yearsAgo(30)) {
  const fs = db(uid);
  const b = writeBatch(fs);
  b.set(doc(fs, `users/${uid}/private/info`), { birthDate });
  b.set(doc(fs, `users/${uid}`), data);
  return b.commit();
}
const seed = (fn) => env.withSecurityRulesDisabled((ctx) => fn(ctx.firestore()));

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-need",
    firestore: { rules: readFileSync(new URL("../firestore.rules", import.meta.url), "utf8") },
  });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

// ---------- Perfil: edad, foto, disponibilidad ----------
test("perfil completo de un mayor de edad se guarda", async () => {
  await assertSucceeds(saveProfile("ana"));
});

test("menor de 18 no puede guardar la fecha ni el perfil", async () => {
  await assertFails(saveProfile("ana", profile({ age: 18 }), yearsAgo(17, 0)));
  await assertFails(setDoc(doc(db("ana"), "users/ana/private/info"), { birthDate: yearsAgo(17) }));
});

test("perfil sin fecha privada, sin foto, sin disponibilidad o con edad < 18 se rechaza", async () => {
  await assertFails(setDoc(doc(db("ana"), "users/ana"), profile()));
  await assertFails(saveProfile("ana", profile({ photo: "" })));
  await assertFails(saveProfile("ana", profile({ photo: "https://x.com/a.jpg" })));
  await assertFails(saveProfile("ana", profile({ availability: [] })));
  await assertFails(saveProfile("ana", profile({ age: 17 })));
  const noPhoto = profile(); delete noPhoto.photo;
  await assertFails(saveProfile("ana", noPhoto));
});

test("la fecha de nacimiento solo la lee el dueño y no se puede cambiar", async () => {
  await saveProfile("ana");
  await assertSucceeds(getDoc(doc(db("ana"), "users/ana/private/info")));
  await assertFails(getDoc(doc(db("beto"), "users/ana/private/info")));
  await assertFails(setDoc(doc(db("ana"), "users/ana/private/info"), { birthDate: yearsAgo(40) }));
  // Editar el perfil después (sin tocar la fecha) sigue funcionando
  await assertSucceeds(setDoc(doc(db("ana"), "users/ana"), profile({ bio: "Hola" })));
});

test("un perfil viejo (sin datos nuevos) no puede deslizar hasta completarlo", async () => {
  await seed((s) => setDoc(doc(s, "users/viejo"), { displayName: "V", needs: ["Cocina"], offers: ["Inglés"] }));
  await assertFails(setDoc(doc(db("viejo"), "swipes/viejo_ana"), { from: "viejo", to: "ana", decision: "accept" }));
});

// ---------- Lo que ya funcionaba: match y chat ----------
async function adults(...uids) { for (const u of uids) await saveProfile(u); }

test("match solo con los dos «Me interesa»", async () => {
  await adults("ana", "beto");
  await assertSucceeds(setDoc(doc(db("ana"), "swipes/ana_beto"), { from: "ana", to: "beto", decision: "accept" }));
  const m = { users: ["ana", "beto"], names: {}, confirmed: [] };
  await assertFails(setDoc(doc(db("ana"), "matches/ana_beto"), m));
  await assertSucceeds(setDoc(doc(db("beto"), "swipes/beto_ana"), { from: "beto", to: "ana", decision: "accept" }));
  await assertSucceeds(setDoc(doc(db("beto"), "matches/ana_beto"), m));
  await assertSucceeds(updateDoc(doc(db("ana"), "matches/ana_beto"), { confirmed: arrayUnion("ana") }));
});

test("con un «Paso» no hay match", async () => {
  await adults("ana", "beto");
  await setDoc(doc(db("ana"), "swipes/ana_beto"), { from: "ana", to: "beto", decision: "accept" });
  await setDoc(doc(db("beto"), "swipes/beto_ana"), { from: "beto", to: "ana", decision: "pass" });
  await assertFails(setDoc(doc(db("ana"), "matches/ana_beto"), { users: ["ana", "beto"], names: {}, confirmed: [] }));
});

async function withMatch() {
  await adults("ana", "beto", "caro");
  await seed(async (s) => {
    await setDoc(doc(s, "matches/ana_beto"), { users: ["ana", "beto"], names: {}, confirmed: [] });
  });
}

test("el chat es privado de los dos integrantes", async () => {
  await withMatch();
  const msg = (u) => ({ sender: u, body: "hola", at: serverTimestamp() });
  await assertSucceeds(addDoc(collection(db("ana"), "matches/ana_beto/messages"), msg("ana")));
  await assertFails(addDoc(collection(db("caro"), "matches/ana_beto/messages"), msg("caro")));
  await assertFails(getDoc(doc(db("caro"), "matches/ana_beto")));
  await assertFails(addDoc(collection(db("ana"), "matches/ana_beto/messages"), msg("beto")));
});

// ---------- Bloqueos ----------
test("bloquear: cortan el chat y los swipes en las dos direcciones", async () => {
  await withMatch();
  await assertSucceeds(setDoc(doc(db("ana"), "blocks/ana_beto"), { blocker: "ana", blocked: "beto", at: serverTimestamp() }));
  const msg = (u) => ({ sender: u, body: "hola", at: serverTimestamp() });
  await assertFails(addDoc(collection(db("beto"), "matches/ana_beto/messages"), msg("beto")));
  await assertFails(addDoc(collection(db("ana"), "matches/ana_beto/messages"), msg("ana")));
  await assertFails(setDoc(doc(db("beto"), "swipes/beto_ana"), { from: "beto", to: "ana", decision: "accept" }));
});

test("bloqueos: no se puede bloquear en nombre de otro; lo ven solo los dos; desbloquea quien bloqueó", async () => {
  await withMatch();
  await assertFails(setDoc(doc(db("caro"), "blocks/ana_beto"), { blocker: "ana", blocked: "beto", at: serverTimestamp() }));
  await assertFails(setDoc(doc(db("ana"), "blocks/ana_ana"), { blocker: "ana", blocked: "ana", at: serverTimestamp() }));
  await setDoc(doc(db("ana"), "blocks/ana_beto"), { blocker: "ana", blocked: "beto", at: serverTimestamp() });
  await assertSucceeds(getDoc(doc(db("beto"), "blocks/ana_beto")));
  await assertFails(getDoc(doc(db("caro"), "blocks/ana_beto")));
  await assertFails(deleteDoc(doc(db("beto"), "blocks/ana_beto")));
  await assertSucceeds(deleteDoc(doc(db("ana"), "blocks/ana_beto")));
  await assertSucceeds(addDoc(collection(db("beto"), "matches/ana_beto/messages"), { sender: "beto", body: "hola", at: serverTimestamp() }));
});

// ---------- Reportes ----------
test("reportes: solo un integrante del match, con motivo válido; nadie los lee", async () => {
  await withMatch();
  const r = (over = {}) => ({ reporter: "ana", reported: "beto", matchId: "ana_beto", reason: "acoso", details: "", at: serverTimestamp(), ...over });
  await assertSucceeds(addDoc(collection(db("ana"), "reports"), r()));
  await assertFails(addDoc(collection(db("ana"), "reports"), r({ reason: "me cae mal" })));
  await assertFails(addDoc(collection(db("caro"), "reports"), r({ reporter: "caro" })));
  await assertFails(addDoc(collection(db("ana"), "reports"), r({ reported: "caro" })));
  await assertFails(addDoc(collection(db("ana"), "reports"), r({ reporter: "beto", reported: "ana" })));
  const ref = await addDoc(collection(db("ana"), "reports"), r());
  await assertFails(getDoc(doc(db("ana"), `reports/${ref.id}`)));
});
