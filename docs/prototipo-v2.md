# Need · Prototipo v2

Plataforma de trueque de habilidades entre vecinos de Mendoza (ITU, UNCuyo). Sin dinero: la moneda es
el talento y el tiempo. Este documento resume qué cambió respecto de la v1 y por qué.

---

## 1. Dirección de diseño: "Boleto de trueque"

**Concepto.** Cada perfil es un boleto de feria de barrio partido en dos mitades que encajan como un
rompecabezas: a la izquierda **Vos das** y a la derecha **Recibís**. Es la metáfora central del trueque
("yo necesito lo que vos ofrecés y vos necesitás lo que yo ofrezco") y aparece en toda la app: en la
bienvenida, en la tarjeta de Descubrir, en la celebración del match (las dos mitades se juntan), en la
lista de matches y en el encabezado del chat. El logo es esa misma pieza: un círculo verde y damasco con
una pestaña que encastra.

**Calidez local.** Papel crema con grano, tinta marrón en vez de negro puro, sombras duras como un sticker
impreso (solo en tarjetas y acciones principales, no en todo), un sello de goma al deslizar
("ME INTERESA" / "PASO") y textos de vecinos de Mendoza: bicis, empanadas, la mesa de la abuela, el calefón.

### Paleta con roles semánticos

Cada color tiene un único significado y no se reutiliza para otra cosa.

| Rol | Color | Uso | Contraste sobre papel |
|---|---|---|---|
| **Ofrezco** / "Vos das" | Verde álamo `#2C6A43` | Chips de Ofrezco, mitad izquierda del boleto | 5,5:1 (AA) |
| **Necesito** / "Recibís" | Damasco `#A4500F` | Chips de Necesito, mitad derecha, nota de la necesidad | 4,8:1 (AA) |
| **Interés y logros** | Azul cielo `#1D4E89` | Botón "Me interesa", sello, "Confirmar intercambio", estado Completado, badge | 7,1:1 (AAA) |
| **Error** | Malbec `#8C1D47` | Mensajes de error (siempre con ícono y texto) | 7,5:1 (AAA) |
| **Tinta** | `#211D18` | Texto, acciones principales, **pestaña activa** de la navegación | 15:1 |
| Papel / tarjeta | `#F3ECE0` / `#FBF6EC` | Fondo con grano / superficies | — |
| Texto secundario | `#6A5F52` | Ayudas, metadatos | 5,3:1 (AA) |

El texto crema sobre verde (6:1) y sobre damasco (5,2:1) también pasa AA. La pestaña activa usa la
tinta, así que no se confunde ni con una necesidad ni con un error (problema 6 de la v1).

### Tipografía

| Rol | Fuente | Por qué |
|---|---|---|
| Títulos, nombres, números de pasos | **Gloock** (serif display, alto contraste) | Tiene carácter editorial y calidez de cartel de feria sin caer en lo retro. Distingue la marca de cualquier SaaS. |
| Interfaz y texto | **Schibsted Grotesk** (variable 400–900) | Muy legible en tamaños chicos, con tildes y ñ bien resueltas y peso suficiente para botones y etiquetas. |

**Criterio único:** Gloock nunca se usa en botones, inputs ni etiquetas, y Schibsted nunca en títulos de
pantalla. Se cargan con `next/font` (sin parpadeo de fuente ni pedidos a terceros en runtime).

### Interacción central

- **Pila de boletos con swipe** (`motion`): arrastrar a la derecha muestra el sello azul "ME INTERESA" y
  a la izquierda el sello de tinta "PASO". La opacidad del sello crece con la distancia y la tarjeta se
  inclina levemente. Si se suelta antes del umbral (110 px), vuelve a su lugar.
- **Sin depender del gesto:** botones redondos Paso / Me interesa y atajos de teclado ← →.
- **Match:** pantalla de celebración con los dos avatares. Las dos mitades del boleto entran desde los
  costados y encajan.
- `prefers-reduced-motion`: sin inclinación ni desplazamientos; solo fundidos cortos.

### Lo que evitamos a propósito

Sin gradientes violeta o azul, sin glassmorphism, sin Inter, Roboto ni Arial, sin emojis como íconos (todo es
`lucide-react`), sin hero de "plataforma del futuro", sin lorem ipsum, sin sombras difusas en todo
y sin tarjetas idénticas (cada pantalla tiene un elemento protagonista: el boleto, el chat o el perfil).

---

## 2. Problema v1 → Solución v2

| # | Problema en la v1 | Solución en la v2 |
|---|---|---|
| 1 | Vistas genéricas, sin identidad ni emoción. | Concepto "boleto de trueque" en toda la app: papel con grano, tinta cálida, sellos, mitades que encajan y una celebración de match. |
| 2 | El usuario nuevo caía directo en un login. | Pantalla de **Bienvenida** con titular, tarjeta de ejemplo y los 3 pasos (Publicá → Deslizá → Hagan match y coordinen). Recién después, login o registro. |
| 3 | Sin datos de prueba, Descubrir siempre vacío. | `scripts/seed.mjs` crea 12 perfiles demo de Mendoza que cubren las 20 habilidades, y `--target` hace que 3 perfiles compatibles ya hayan aceptado al usuario de la demo. |
| 4 | El estado vacío de Descubrir era un callejón sin salida. | Explica por qué no hay más gente (regla de compatibilidad) y ofrece **Editar mi perfil**, **Buscar de nuevo** y, si hay, **Ver mis matches**. |
| 5 | Perfil: inputs sin label, ciudad en texto libre, sin avatar y la lista de 20 habilidades repetida sin orden. | Onboarding en 3 pasos con progreso. Labels visibles, **select de los 18 departamentos**, avatar con iniciales y color derivado del uid, habilidades en **5 categorías con buscador** (sin distinguir tildes), **bloqueo** de la misma habilidad en Necesito y Ofrezco, nota opcional de la necesidad y feedback al guardar. |
| 6 | El rojo se usaba para la pestaña activa, las necesidades y los errores. | Paleta con roles fijos: verde = Ofrezco, damasco = Necesito, malbec = error y tinta = pestaña activa. Ningún color tiene dos significados. |
| 7 | Tipografía inconsistente (Georgia en el cuerpo, system-ui en títulos). | Dos fuentes con un criterio único: Gloock para títulos y Schibsted Grotesk para la interfaz. |
| 8 | Desktop: una columna de 560 px. Mobile: navegación arriba. | Mobile: **barra inferior con íconos**. Desktop: **barra lateral**, Descubrir con panel "Tu trueque" y Matches en **dos paneles** (lista y chat). |
| 9 | "Salir" pesaba lo mismo que las pestañas. | "Cerrar sesión" está dentro del **Perfil**, como acción secundaria. |
| 10 | Errores de Firebase crudos y en inglés. | `lib/authErrors.js` traduce los códigos más comunes (credencial inválida, email en uso, contraseña débil, demasiados intentos, sin conexión…) a mensajes en español con voseo, con ícono y `role="alert"`. |
| 11 | El chat no mostraba horarios y "Confirmar" no pedía confirmación. | Hora en cada mensaje (24 h), separadores Hoy / Ayer, burbujas bien diferenciadas, **diálogo de confirmación** nativo, estados intermedios ("Falta que X confirme") y un final claro: **Trueque completado**. |
| 12 | Todo en un archivo de 212 líneas. | Capas separadas: `components/` (vistas), `hooks/` (estado), `services/` (único acceso a Firebase) y `lib/` (lógica pura y configuración). Las vistas nunca llaman a Firestore. |

---

## 3. Estructura del código

```
app/
  layout.js            fuentes (next/font) y metadata
  page.js              orquestador: elige pantalla según sesión, perfil y pestaña
  globals.css          sistema visual (tokens de color, componentes)
  icon.svg             favicon con la marca
components/
  Welcome.js           bienvenida + 3 pasos
  AuthScreen.js        ingreso / registro con errores traducidos
  ProfileEditor.js     onboarding en 3 pasos (también se usa para editar)
  SkillPicker.js       categorías, buscador y bloqueo cruzado
  Discover.js          pila de tarjetas, botones, teclado, estado vacío
  SwipeCard.js         tarjeta arrastrable con sellos
  MatchCelebration.js  pantalla de match
  Matches.js           lista de matches + panel de chat
  Chat.js              mensajes, horarios, confirmación del intercambio
  ProfileView.js       perfil + cerrar sesión
  AppShell.js          navegación (inferior en mobile, lateral en desktop)
  StatusScreens.js     carga y falta de configuración
  ui/                  Avatar, Logo, TradeTicket, Tags, Field, Alert, ConfirmDialog, Toast
hooks/
  useSession.js        sesión de Firebase Auth + perfil
  useCandidates.js     pila de Descubrir y decisiones
  useMatches.js        matches en tiempo real (onSnapshot) + perfil del otro
  useMessages.js       mensajes en tiempo real (onSnapshot) y envío
services/
  authService.js       ingresar, registrarse, salir
  profileService.js    leer y guardar perfiles
  swipeService.js      candidatos + swipe + creación del match (misma lógica que la v1)
  matchService.js      suscripción y confirmación
  messageService.js    suscripción y envío de mensajes
lib/
  firebase.js          inicialización perezosa (una sola instancia)
  matching.js          regla de compatibilidad pura (sin Firebase)
  skills.js            catálogo (mismas 20 etiquetas) + categorías
  mendoza.js           18 departamentos
  avatar.js            color e iniciales del avatar
  authErrors.js        traducción de errores de Firebase Auth
scripts/
  seed.mjs             datos de demo (firebase-admin)
```

**Flujo de dependencias:** `components → hooks → services → lib/firebase`. Las vistas solo reciben datos y
callbacks.

### Patrones de diseño (para el diagrama de clases)

| Patrón | Dónde | Para qué |
|---|---|---|
| **Singleton** | `lib/firebase.js` (`getAuthInstance`, `getDb`) | Una única instancia de Firebase, creada recién cuando se usa. |
| **Facade / capa de servicios** | `services/*` | Esconden el SDK de Firebase detrás de operaciones del dominio (`swipeService.decide`, `matchService.confirm`). |
| **Observer** | `matchService.subscribe` y `messageService.subscribe` (`onSnapshot`) consumidos por `useMatches` y `useMessages` | La UI reacciona en tiempo real a cambios en Firestore. |
| **Container / Presentational** | `app/page.js` y los hooks (estado) frente a `components/` (presentación) | Separar qué se muestra de cómo se obtiene. |
| **Función pura de dominio** | `lib/matching.js` | La regla de compatibilidad se puede testear y explicar sin Firebase. |

### Firestore (sin cambios en reglas ni esquema)

`firestore.rules` no se tocó. El esquema es el mismo. Solo se agregaron campos opcionales en `users`, que las
reglas permiten porque únicamente validan `needs` y `offers`:
- `needNote`: detalle opcional de la necesidad ("se me rompió el cambio de la bici").
- `demo: true`: marca los perfiles creados por el seed.

---

## 4. Datos de demo (seed)

1. Firebase → Configuración del proyecto → **Cuentas de servicio** → *Generar nueva clave privada*.
2. Guardá el JSON **fuera del repo** o en `secrets/service-account.json`. `secrets/`, `service-account*.json`
   y `*-firebase-adminsdk-*.json` están en `.gitignore`.
3. En `.env.local`:
   ```
   GOOGLE_APPLICATION_CREDENTIALS=./secrets/service-account.json
   SEED_DEMO_PASSWORD=una-contraseña-para-los-perfiles-demo   # opcional
   ```
4. Comandos:
   ```
   npm run seed                              # 12 perfiles demo
   npm run seed -- --target <uid o email>    # 3 perfiles demo compatibles ya aceptaron a ese usuario
   npm run seed -- --clean                   # borra perfiles, swipes, matches y chats demo
   ```

**Guion sugerido para la presentación:** creá tu cuenta en vivo y completá el perfil. Después corré
`npm run seed -- --target tu@email`, recargá Descubrir y tocá «Me interesa» en el primer perfil: el match
aparece al instante, con la celebración y el chat. Si definiste `SEED_DEMO_PASSWORD`, podés abrir otra
ventana como `demo01@need.test` y responder el chat del otro lado.

`--target` elige los 3 perfiles demo con más cruces con ese usuario, usando la misma regla de compatibilidad
de la app. Saltea los que el usuario ya evaluó y avisa si hay menos de 3 compatibles.

---

## 5. Verificación

- `npm run build`: sin errores ni warnings.
- Flujo completo probado con Playwright contra el proyecto de Firebase real, con cuentas de prueba:
  registro → onboarding en 3 pasos → Descubrir vacío → otro usuario lo acepta (por **arrastre**) →
  aceptación mutua (por **botón** y por **teclado →**) → celebración → chat entre los dos → confirmación con
  diálogo de los dos lados → "Trueque completado" en ambos.
- El seed se validó sin conexión: sintaxis, las 24 etiquetas usadas existen en `lib/skills.js` y entre los
  12 perfiles cubren las 20 habilidades en Necesito y en Ofrezco. **Todavía no se ejecutó contra Firebase**
  porque falta la service account. Por eso las capturas de Descubrir muestran cuentas de prueba y no perfiles demo.
- Login con credenciales incorrectas → «El email o la contraseña no coinciden. Revisalos y probá de nuevo.»
- Accesibilidad: labels reales en todos los campos, foco visible (contorno de tinta de 3 px), diálogo
  nativo con foco atrapado, `aria-pressed` en chips y en "mostrar contraseña", `role="log"` en el chat,
  contraste AA en todos los textos y `prefers-reduced-motion` respetado (CSS + `useReducedMotion`).

### Corrección: "Editar perfil" no guardaba los cambios

**Síntoma:** al editar Necesito u Ofrezco y volver o recargar, seguían apareciendo las habilidades originales.

**Causa (reproducida con Playwright):** el guardado en Firestore funcionaba bien; el problema era del flujo
de edición.
1. En modo edición el único botón que guardaba ("Guardar cambios") aparecía recién en el paso 3. En los
   pasos 1 y 2 solo había "Cancelar" y "Siguiente", y salir por la navegación o por "Cancelar"
   descartaba los cambios sin avisar.
2. En mobile, el pie con esos botones quedaba tapado por la barra de navegación inferior (las dos fijas
   abajo y la barra encima), así que no se podía tocar ni "Siguiente" ni "Guardar".

**Solución** (sin tocar `firestore.rules` ni el esquema):
- En edición, "Guardar cambios" está disponible en todos los pasos (deshabilitado si no hay cambios) y
  guarda lo editado en todos ellos. Los pasos funcionan como secciones.
- El editor detecta cambios sin guardar. Salir por la navegación o por "Cancelar" muestra
  "¿Salir sin guardar?" y recargar o cerrar la pestaña dispara el aviso del navegador.
- En mobile, el pie del editor queda encima de la barra de navegación.
- Al guardar, el perfil se actualiza en el estado de la app, así que el cambio se ve al instante en Mi perfil
  y en Descubrir (que vuelve a buscar candidatos), y se mantiene al recargar.

## 6. Capturas (`docs/capturas/`)

Cada pantalla está a 1440 px y a 390 px (`*-1440.png` / `*-390.png`).

| Archivo | Pantalla |
|---|---|
| `01-bienvenida` | Bienvenida con los 3 pasos |
| `02-login-error` / `02-registro` | Ingreso con error traducido / registro |
| `03` → `05-onboarding-*` | Necesito, Ofrezco (con buscador y habilidad bloqueada) y Sobre vos |
| `06-perfil-guardado` | Feedback al guardar |
| `07-descubrir-vacio` | Estado vacío con acciones |
| `08-descubrir-tarjetas` | Pila de tarjetas |
| `09-descubrir-arrastrando` | Sello "ME INTERESA" durante el gesto (solo 1440) |
| `10-match-celebracion` | Celebración del match |
| `11-chat-vacio` / `12-chat-conversacion` | Chat nuevo con sugerencias / conversación con horarios |
| `13-chat-confirmar-dialogo` / `14-chat-completado` | Confirmación / estado final |
| `15-matches` | Lista de matches con estado |
| `16-perfil` | Perfil con "Cerrar sesión" |
| `17-editar-bloqueada` | Edición: habilidades bloqueadas por estar en la otra lista y "Guardar cambios" disponible en cualquier paso |
| `18-editar-aviso` | Aviso al salir con cambios sin guardar (solo 390) |

![Bienvenida](capturas/01-bienvenida-1440.png)
![Descubrir](capturas/08-descubrir-tarjetas-1440.png)
![Match](capturas/10-match-celebracion-390.png)
![Chat completado](capturas/14-chat-completado-1440.png)
