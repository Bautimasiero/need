# Need · Versión final

Cambios pedidos por el cliente tras validar el Prototipo 2. Prioridad: **confirmar que cada usuario es una
persona real y mayor de edad, y poder frenar a quien se porte mal.** Por tiempo se dejaron afuera las
puntuaciones y compartir el celular.

## 1. Qué cambió

| # | Pedido | Cómo quedó |
|---|---|---|
| 1 | Fecha de nacimiento obligatoria, mayores de 18, mostrar edad | Campo de fecha en "Sobre vos". Si da menos de 18 años, la app lo dice ("Need es solo para mayores de 18 años…") y no deja avanzar. La fecha se guarda **privada**: el resto solo ve la edad. |
| 2 | Foto de perfil obligatoria, sin Storage | Se elige o se saca con la cámara. El navegador la recorta cuadrada, la achica a 320 px y la guarda como JPEG en base64 dentro del perfil (unos 7–40 KB). Reemplaza al avatar de iniciales en toda la app. |
| 3 | Reportar y bloquear en el chat | Menú ⋮ del chat: **Reportar** (5 motivos + detalle opcional, y por defecto también bloquea) y **Bloquear / Desbloquear**. Con un bloqueo no pueden escribirse ni cruzarse en Descubrir. Quien bloqueó ve "Bloqueaste a X" y puede desbloquear. La otra persona ve "Este chat ya no está disponible". |
| 4 | Disponibilidad horaria | Nuevo paso "Horarios": grilla de 7 días × 3 franjas (mañana, tarde, noche), con atajos ("Días de semana a la tarde", "Fines de semana"). Se resume en el perfil y en las tarjetas ("Lun a Vie · tarde — Sáb · mañana"). |
| 5 | Categoría de cosas para prestar o regalar | Categoría nueva **Para prestar o regalar** con 8 cosas (herramientas, libros y apuntes, ropa, muebles, plantas, electrodomésticos, juguetes, bicicleta). Se eligen en Necesito y en Ofrezco y se cruzan igual que las habilidades. Llevan un ícono de paquete. |
| 6 | Match más llamativo | Fondo amarillo "sol de Mendoza" con rayos que giran lento, confeti de pedacitos de boleto en los colores de la marca, título con rebote y fotos de los dos. Con "reducir movimiento" no hay animación. |
| — | Perfiles existentes | Al entrar, un perfil viejo ve el aviso "Sumamos datos nuevos al perfil" y arranca en el primer paso que le falta, con sus datos cargados. Hasta completarlo no aparece en Descubrir ni puede deslizar. |

## 2. Decisiones

- **La fecha de nacimiento es privada.** Va en `users/{uid}/private/info`, que solo lee el dueño. El perfil
  público guarda solo `age`. Así "se muestra la edad, no la fecha" también vale para alguien que mire los
  datos con las herramientas del navegador. La edad pública se recalcula cada vez que la persona entra
  (por si cumplió años).
- **La fecha no se puede cambiar** una vez guardada. Evita que alguien pruebe fechas hasta pasar el control.
  Si alguien se equivoca, se corrige desde la consola de Firebase.
- **El control de edad está también en las reglas**, no solo en la app: el perfil se rechaza si `age < 18`
  o si la fecha privada no es de hace al menos 18 años. Las reglas cuentan 18 años como 6574 días, así
  que tienen un margen de 1 día por los bisiestos. El control exacto lo hace la app.
- **Foto sin Storage:** base64 dentro del documento. Las reglas solo aceptan `data:image/jpeg` o
  `data:image/webp` y hasta 200.000 caracteres. Es simple y no suma servicios. La contra es que cada
  perfil pesa algo más, pero con 320 px el tamaño es chico.
- **"Persona real" sin verificación de identidad:** pedimos foto de la cara y fecha, y lo reforzamos con
  reportes. Una verificación con DNI queda fuera del alcance de esta versión.
- **Reportes de solo escritura:** los crea un integrante del match sobre el otro, y la app no los puede
  leer. El equipo los revisa en la consola de Firebase (colección `reports`).
- **El bloqueo es en las dos direcciones** y lo hacen cumplir las reglas: con un bloqueo entre A y B,
  ninguno puede mandar mensajes ni swipes al otro. Solo quien bloqueó puede desbloquear.
- **Sin romper lo que ya funcionaba:** el match sigue exigiendo los dos "Me interesa" y el chat sigue siendo
  privado de los dos. Los tests de reglas lo prueban de nuevo.

## 3. Esquema de Firestore (cambios)

- `users/{uid}`: se suman `photo` (JPEG base64), `age` (número) y `availability` (lista de ids
  `"lun-tarde"`). Los campos anteriores siguen igual.
- `users/{uid}/private/info` (**nuevo**, solo el dueño): `birthDate` (timestamp).
- `reports/{id}` (**nuevo**): `reporter`, `reported`, `matchId`, `reason`
  (`perfil-falso | menor | acoso | estafa | otro`), `details`, `at`.
- `blocks/{bloqueador_bloqueado}` (**nuevo**): `blocker`, `blocked`, `at`.
- `swipes`, `matches` y `messages`: sin cambios de esquema. Swipes y mensajes suman controles (mayor de
  edad y sin bloqueo).

## 4. Hay que publicar las reglas nuevas

**Sí.** Sin las reglas nuevas, guardar el perfil falla (la subcolección privada no está permitida), y
también fallan los reportes y los bloqueos.

Publicalas **junto con el deploy de la app nueva**, no antes. Con las reglas nuevas y la app vieja, nadie
podría guardar el perfil ni deslizar, porque las reglas piden foto y edad.

- Desde la consola: Firebase → Firestore Database → **Reglas** → pegar `firestore.rules` → **Publicar**.
- O desde la terminal (requiere `npx firebase login` una vez):
  ```
  npx firebase deploy --only firestore:rules --project need-cb63c
  ```

## 5. Cómo probar

```
npm run test:rules        # 11 tests de las reglas en el emulador (levanta y apaga el emulador solo)
npm run emulators         # emulador de Auth + Firestore en local (proyecto demo-need)
```
Para usar la app con el emulador, levantala con `NEXT_PUBLIC_USE_EMULATOR=1` (en Windows:
`set NEXT_PUBLIC_USE_EMULATOR=1&& npm run dev`). Para cargar datos de demo en el emulador:
`FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 npm run seed`.

**Verificación hecha (en el emulador, sin tocar el proyecto real):**
- 11/11 tests de reglas, incluidos los que vuelven a probar el match y el chat privado.
- 23/23 chequeos de punta a punta con Playwright:
  - registro;
  - sin foto no avanza;
  - menor de 18 bloqueado (incluso si cumple 18 mañana);
  - foto procesada (7 KB);
  - horarios;
  - edad pública sin la fecha;
  - Descubrir con perfiles demo;
  - `--target` y match;
  - reporte guardado y bloqueo creado;
  - la otra persona no puede escribir;
  - al desbloquear vuelven a escribirse;
  - un perfil viejo completa sus datos al entrar;
  - en edición la fecha queda bloqueada.
- `npm run build` sin errores ni warnings.

## 6. Datos de demo

El seed suma a cada perfil demo edad (con su fecha privada), horarios, algunas cosas para prestar o
regalar y un **retrato ilustrado** en SVG. Es un dibujo, no la foto de una persona real. Esos retratos los
carga el seed con permisos de administrador. Si alguien entra como perfil demo y quiere editarlo, tiene
que subir una foto, porque las reglas solo aceptan JPEG o WebP desde la app.

## 7. Capturas (`docs/capturas/final/`)

| Archivo | Pantalla |
|---|---|
| `01-bienvenida` | Bienvenida (la tarjeta de ejemplo ya tiene foto y edad) |
| `03-onboarding-cosas` | Categoría "Para prestar o regalar" |
| `04-onboarding-menor` | Fecha de un menor: aviso y botón deshabilitado |
| `05-onboarding-sobre-vos` | Foto, nombre y fecha |
| `06-onboarding-horarios` | Grilla de horarios con atajos y resumen |
| `07-perfil-viejo-completar` | Un perfil existente completa los datos nuevos |
| `08-descubrir-tarjetas` | Tarjeta con foto, edad y horarios |
| `10-match-celebracion` | Match con colores nuevos |
| `12-chat-menu` / `13-chat-reportar` | Menú del chat / reporte con motivo |
| `14-chat-bloqueado` / `15-chat-no-disponible` | Lo que ve quien bloquea / quien fue bloqueado |
| `16-perfil` / `17-editar-sobre-vos` | Perfil con edad y horarios / fecha bloqueada en edición |

![Match](capturas/final/10-match-celebracion-390.png)
![Descubrir](capturas/final/08-descubrir-tarjetas-1440.png)
![Reportar](capturas/final/13-chat-reportar-1440.png)
