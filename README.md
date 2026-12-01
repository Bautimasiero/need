# Need · trueque de habilidades

Next.js 14 + Firebase (Auth + Firestore). Sin servidor propio.
Detalle del Prototipo v2 (diseño, decisiones y capturas): [`docs/prototipo-v2.md`](docs/prototipo-v2.md).
Versión final (edad, foto, horarios, reportes y bloqueos): [`docs/version-final.md`](docs/version-final.md).

## 1. Firebase
1. console.firebase.google.com → Crear proyecto.
2. Build → Authentication → Sign-in method → habilitar **Email/Password**.
3. Build → Firestore Database → Crear base de datos (modo producción).
4. Pestaña **Reglas** de Firestore → pegar el contenido de `firestore.rules` → Publicar.
5. Configuración del proyecto → Tus apps → Web (</>) → copiar apiKey, authDomain, projectId, appId.

## 2. Local
```
npm install
cp .env.example .env.local   # completar con los datos de Firebase
npm run dev
```

## 3. Datos de demo (seed)
1. Firebase → Configuración del proyecto → **Cuentas de servicio** → *Generar nueva clave privada*.
2. Guardá el JSON fuera del repo o en `secrets/service-account.json` (las dos rutas están en `.gitignore`).
3. En `.env.local`, apuntá `GOOGLE_APPLICATION_CREDENTIALS` a ese archivo. Opcional: `SEED_DEMO_PASSWORD`
   para poder ingresar como los perfiles demo (`demo01@need.test` … `demo12@need.test`).

```
npm run seed                              # 12 perfiles demo de Mendoza
npm run seed -- --target <uid o email>    # 3 perfiles demo compatibles ya "aceptaron" a ese usuario
npm run seed -- --clean                   # borra todo lo demo (perfiles, swipes, matches, chats)
```
Para `--target`, el usuario tiene que haber completado su perfil en la app. Al tocar «Me interesa»
en uno de esos tres perfiles, el match se genera al instante: ideal para la presentación.

## 4. Reglas y emulador
- Cada vez que cambie `firestore.rules`, publicalas: consola de Firebase → Firestore → Reglas, o
  `npx firebase deploy --only firestore:rules --project <tu-proyecto>`.
- `npm run test:rules`: prueba las reglas en el emulador local (necesita Java 11 o superior).
- `npm run emulators`: Auth + Firestore locales. Con `NEXT_PUBLIC_USE_EMULATOR=1` la app los usa en vez del proyecto real.

## 5. Vercel
1. Subir la carpeta a un repo de GitHub.
2. vercel.com → Add New Project → importar el repo.
3. Environment Variables: cargar las 4 variables `NEXT_PUBLIC_FIREBASE_*`.
4. Deploy.
5. Firebase → Authentication → Settings → **Dominios autorizados** → agregar `tu-app.vercel.app`.

## Estructura del código
```
app/          layout (fuentes) y page.js (elige la pantalla según sesión y perfil)
components/   vistas (Welcome, AuthScreen, ProfileEditor, Discover, Matches, Chat…) y ui/ reutilizable
hooks/        estado: useSession, useCandidates, useMatches, useMessages, useBlocks
services/     único acceso a Firebase: auth, perfiles, swipes, matches, mensajes, reportes y bloqueos
lib/          config de Firebase, catálogo de habilidades, departamentos, matching puro, avatar, errores
scripts/      seed.mjs (firebase-admin)
tests/        rules.test.mjs (reglas de Firestore en el emulador)
```
Las vistas nunca llaman a Firestore: usan hooks, y los hooks usan services.

## Estructura de Firestore
- `users/{uid}`: displayName, city, bio, needs[], offers[], photo, age, availability[] (+ `needNote` opcional; `demo` en perfiles demo)
  - `private/info`: birthDate (solo la lee el dueño)
- `swipes/{from_to}`: from, to, decision
- `matches/{uidA_uidB}`: users[], names{}, confirmed[]
  - `messages/{id}`: sender, body, at
- `reports/{id}`: reporter, reported, matchId, reason, details, at (solo escritura)
- `blocks/{bloqueador_bloqueado}`: blocker, blocked, at
