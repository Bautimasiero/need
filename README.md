# Need · trueque de habilidades

Next.js + Firebase (Auth + Firestore). Sin servidor propio.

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

## 3. Vercel
1. Subir la carpeta a un repo de GitHub.
2. vercel.com → Add New Project → importar el repo.
3. Environment Variables: cargar las 4 variables `NEXT_PUBLIC_FIREBASE_*`.
4. Deploy.
5. Firebase → Authentication → Settings → **Dominios autorizados** → agregar `tu-app.vercel.app`.

## Estructura de Firestore
- `users/{uid}`: displayName, city, bio, needs[], offers[]
- `swipes/{from_to}`: from, to, decision
- `matches/{uidA_uidB}`: users[], names{}, confirmed[]
  - `messages/{id}`: sender, body, at
