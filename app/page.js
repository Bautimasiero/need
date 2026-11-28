"use client";
import { useEffect, useRef, useState } from "react";
import { auth, db } from "../lib/firebase";
import { SKILLS } from "../lib/skills";
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import {
  doc, getDoc, setDoc, getDocs, addDoc, updateDoc, collection, query, where,
  limit, orderBy, onSnapshot, serverTimestamp, arrayUnion,
} from "firebase/firestore";

export default function App() {
  const [uid, setUid] = useState(undefined);
  const [me, setMe] = useState(null);
  const [tab, setTab] = useState("feed");

  useEffect(() => onAuthStateChanged(auth, async (u) => {
    setUid(u ? u.uid : null);
    if (!u) return setMe(null);
    const s = await getDoc(doc(db, "users", u.uid));
    setMe({ id: u.uid, ...(s.exists() ? s.data() : {}) });
  }), []);

  if (uid === undefined) return <p className="c">Cargando…</p>;
  if (!uid) return <Auth />;
  if (!me) return <p className="c">Cargando…</p>;
  const ready = me?.needs?.length && me?.offers?.length;

  return (
    <main className="w">
      <h1>Need</h1>
      <nav>
        {ready && <button className={tab === "feed" ? "on" : ""} onClick={() => setTab("feed")}>Descubrir</button>}
        {ready && <button className={tab === "matches" ? "on" : ""} onClick={() => setTab("matches")}>Matches</button>}
        <button className={tab === "profile" || !ready ? "on" : ""} onClick={() => setTab("profile")}>Mi perfil</button>
        <button onClick={() => signOut(auth)}>Salir</button>
      </nav>
      {!ready || tab === "profile" ? <Profile me={me} onSave={(p) => { setMe(p); setTab("feed"); }} />
        : tab === "feed" ? <Feed me={me} /> : <Matches me={me} />}
    </main>
  );
}

function Auth() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const go = async () => {
    setErr("");
    try {
      await (mode === "login" ? signInWithEmailAndPassword : createUserWithEmailAndPassword)(auth, email, pass);
    } catch (e) { setErr(e.code?.replace("auth/", "").replaceAll("-", " ") || "Error"); }
  };
  return (
    <main className="w">
      <h1>Need</h1>
      <p>Cambiá lo que sabés por lo que necesitás. Sin dinero: tu moneda es tu talento y tu tiempo.</p>
      <div className="card">
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Contraseña (mínimo 6)" type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
        {err && <p className="err">{err}</p>}
        <button className="btn" onClick={go}>{mode === "login" ? "Entrar" : "Crear cuenta"}</button>
        <p><button className="btn s" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "No tengo cuenta" : "Ya tengo cuenta"}</button></p>
      </div>
    </main>
  );
}

function Picker({ label, kind, value, onChange }) {
  const toggle = (s) => onChange(value.includes(s) ? value.filter((x) => x !== s) : [...value, s]);
  return (
    <div>
      <h3>{label}</h3>
      <div className="chips">
        {SKILLS.map((s) => (
          <button key={s} type="button" className={`chip ${kind} ${value.includes(s) ? "on" : ""}`} onClick={() => toggle(s)}>{s}</button>
        ))}
      </div>
    </div>
  );
}

function Profile({ me, onSave }) {
  const [f, setF] = useState({ displayName: me.displayName || "", city: me.city || "", bio: me.bio || "", needs: me.needs || [], offers: me.offers || [] });
  const [err, setErr] = useState("");
  const save = async () => {
    if (!f.displayName.trim()) return setErr("Poné tu nombre.");
    if (!f.needs.length || !f.offers.length) return setErr("Elegí al menos una necesidad y una ofrenda.");
    try {
      const data = { ...f, displayName: f.displayName.trim(), updatedAt: serverTimestamp() };
      await setDoc(doc(db, "users", me.id), data, { merge: true });
      onSave({ id: me.id, ...data });
    } catch { setErr("No se pudo guardar. Revisá tu conexión."); }
  };
  return (
    <div className="card">
      <h2>Tu perfil de intercambio</h2>
      <input placeholder="Nombre" value={f.displayName} onChange={(e) => setF({ ...f, displayName: e.target.value })} />
      <input placeholder="Ciudad / barrio" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} />
      <textarea rows={3} placeholder="Contá algo sobre vos" value={f.bio} onChange={(e) => setF({ ...f, bio: e.target.value })} />
      <Picker label="Necesito" kind="n" value={f.needs} onChange={(needs) => setF({ ...f, needs })} />
      <Picker label="Ofrezco" kind="o" value={f.offers} onChange={(offers) => setF({ ...f, offers })} />
      {err && <p className="err">{err}</p>}
      <button className="btn" onClick={save}>Guardar perfil</button>
    </div>
  );
}

// Matching: yo necesito lo que el otro ofrece Y el otro necesita lo que yo ofrezco
function Feed({ me }) {
  const [list, setList] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => { (async () => {
    const seen = new Set((await getDocs(query(collection(db, "swipes"), where("from", "==", me.id)))).docs.map((d) => d.data().to));
    const snap = await getDocs(query(collection(db, "users"), where("offers", "array-contains-any", me.needs.slice(0, 10)), limit(50)));
    const out = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .filter((u) => u.id !== me.id && !seen.has(u.id) && u.needs?.some((n) => me.offers.includes(n)))
      .map((u) => ({ ...u, give: u.offers.filter((o) => me.needs.includes(o)), get: u.needs.filter((n) => me.offers.includes(n)) }))
      .sort((a, b) => (b.give.length + b.get.length) - (a.give.length + a.get.length));
    setList(out);
  })(); }, [me]);

  const swipe = async (u, decision) => {
    setList((l) => l.filter((x) => x.id !== u.id));
    try {
      await setDoc(doc(db, "swipes", `${me.id}_${u.id}`), { from: me.id, to: u.id, decision, at: serverTimestamp() });
      if (decision !== "accept") return;
      const back = await getDoc(doc(db, "swipes", `${u.id}_${me.id}`)).catch(() => null);
      if (back?.exists() && back.data().decision === "accept") {
        const users = [me.id, u.id].sort();
        await setDoc(doc(db, "matches", users.join("_")), {
          users, names: { [me.id]: me.displayName, [u.id]: u.displayName }, confirmed: [], createdAt: serverTimestamp(),
        }).catch(() => {}); // si el otro lado ya lo creó, no pasa nada
        setToast(`¡Match con ${u.displayName}! Ya podés chatear.`);
      }
    } catch { setToast("No se pudo registrar tu decisión."); }
  };

  if (!list) return <p className="c">Buscando personas…</p>;
  const u = list[0];
  return (
    <div>
      {toast && <p className="card">{toast}</p>}
      {!u ? <div className="card"><h2>Por ahora no hay más gente</h2><p>Sumá más necesidades y ofrendas en tu perfil para ampliar los cruces.</p></div> : (
        <div className="card">
          <h2>{u.displayName}</h2>
          <p style={{ color: "var(--mut)" }}>{u.city}</p>
          <p>{u.bio}</p>
          <p>Te puede enseñar o dar: {u.give.map((s) => <span key={s} className="tag o">{s}</span>)}</p>
          <p>Necesita de vos: {u.get.map((s) => <span key={s} className="tag n">{s}</span>)}</p>
          <div className="row">
            <button className="btn s" onClick={() => swipe(u, "pass")}>Paso</button>
            <button className="btn" onClick={() => swipe(u, "accept")}>Me interesa</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Matches({ me }) {
  const [ms, setMs] = useState([]);
  const [open, setOpen] = useState(null);
  useEffect(() => onSnapshot(query(collection(db, "matches"), where("users", "array-contains", me.id)),
    (s) => setMs(s.docs.map((d) => ({ id: d.id, ...d.data() })))), [me.id]);
  if (open) return <Chat me={me} match={ms.find((m) => m.id === open)} back={() => setOpen(null)} />;
  if (!ms.length) return <div className="card"><h2>Todavía no tenés matches</h2><p>Cuando los dos se acepten, el chat se abre acá.</p></div>;
  return ms.map((m) => {
    const other = m.users.find((x) => x !== me.id);
    return (
      <div className="card" key={m.id}>
        <h3>{m.names?.[other] || "Usuario"}</h3>
        <p>{m.confirmed?.length === 2 ? "Intercambio completado" : "Coordinando"}</p>
        <button className="btn" onClick={() => setOpen(m.id)}>Abrir chat</button>
      </div>
    );
  });
}

function Chat({ me, match, back }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const end = useRef();
  useEffect(() => onSnapshot(query(collection(db, "matches", match.id, "messages"), orderBy("at")),
    (s) => setMsgs(s.docs.map((d) => ({ id: d.id, ...d.data() })))), [match.id]);
  useEffect(() => { end.current?.scrollIntoView(); }, [msgs]);
  const send = async () => {
    const body = text.trim(); if (!body) return;
    setText("");
    await addDoc(collection(db, "matches", match.id, "messages"), { sender: me.id, body, at: serverTimestamp() });
  };
  const other = match.users.find((x) => x !== me.id);
  const done = match.confirmed?.includes(me.id);
  return (
    <div className="card">
      <button className="btn s" onClick={back}>Volver</button>
      <h3>{match.names?.[other]}</h3>
      <div className="msgs">
        {msgs.map((m) => <div key={m.id} className={`m ${m.sender === me.id ? "me" : ""}`}>{m.body}</div>)}
        <div ref={end} />
      </div>
      <div className="row">
        <input value={text} placeholder="Escribí un mensaje" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
        <button className="btn" style={{ flex: "0 0 auto" }} onClick={send}>Enviar</button>
      </div>
      <p><button className="btn s" disabled={done} onClick={() => updateDoc(doc(db, "matches", match.id), { confirmed: arrayUnion(me.id) })}>
        {done ? "Ya confirmaste el intercambio" : "Confirmar que el intercambio se hizo"}</button></p>
    </div>
  );
}
