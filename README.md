# Changuitas

Web donde los vecinos de un barrio de CABA publican tareas chicas de la casa (changas) diciendo cuánto pagan, y otros vecinos del barrio o de barrios limítrofes se postulan para hacerlas. Al final, los dos se califican.

- **Frontend:** React + Vite (`/client`)
- **Backend:** Node.js + Express (`/server`)
- **Base de datos:** PostgreSQL en Neon

---

## Cómo instalarlo y levantarlo

> 🌐 **Publicado en internet** (Vercel + Render + Neon): cómo hacerlo paso a paso en [DEPLOY.md](DEPLOY.md).
>
> 💾 **Plan B, con pendrive** (otra compu o celular, sin internet): [COMO-MOSTRARLO.md](COMO-MOSTRARLO.md).

### Qué hace falta
- **Node.js 22 o más nuevo** (trae `npm`). Para ver la versión: `node --version`.
- **Git**, para clonar el repositorio.
- Una base **PostgreSQL**. Usamos [Neon](https://neon.tech) (gratis, en la nube), así no hay que instalar Postgres en la compu.

### 1. Clonar el repositorio
```bash
git clone https://github.com/TomasAbkiewicz/repo-changuitas.git
cd repo-changuitas
```

### 2. Crear la base en Neon
1. Entrá a [neon.tech](https://neon.tech), creá una cuenta y un proyecto nuevo.
2. En **Connect**, copiá la *connection string*. Tiene esta forma:
   `postgresql://usuario:contraseña@ep-xxxx.aws.neon.tech/neondb?sslmode=require`

### 3. Configurar y levantar el servidor (API)
```bash
cd server
npm install
```
Copiá `server/.env.example` como `server/.env` y completalo:
```
DATABASE_URL=la connection string de Neon (paso 2)
JWT_SECRET=una frase larga y secreta inventada por vos
PORT=3001
CORS_ORIGIN=http://localhost:5173
```
`CORS_ORIGIN` es la lista (separada por comas) de páginas que pueden usar la API desde el navegador. Si no la ponés, se permite solo `http://localhost:5173`.

Creá las tablas y cargá los datos de ejemplo (barrios, categorías, 4 usuarios y 5 changas):
```bash
npm run db:crear
```
> ⚠️ `db:crear` **borra todas las tablas y las vuelve a crear**. Usalo solo la primera vez, o cuando quieras dejar la base como recién instalada. Se pierde todo lo que se haya cargado desde la app.

> **¿Ya tenías la base creada de antes?** El teléfono pasó a ser obligatorio. En vez de `db:crear`, corré `npm run db:migrar-telefono`: completa los teléfonos vacíos con uno de ejemplo, pasa los existentes al formato de WhatsApp y recién después hace la columna `NOT NULL`. **No borra nada** y se puede correr más de una vez.

Levantá el servidor:
```bash
npm run dev
```
Tiene que decir `Servidor escuchando en http://localhost:3001`. Para probarlo, abrí http://localhost:3001/barrios en el navegador: tienen que aparecer los 48 barrios.

### 4. Configurar y levantar la web (en otra terminal)
```bash
cd client
npm install
```
Copiá `client/.env.example` como `client/.env` (ya trae `VITE_API_URL=http://localhost:3001`). Después:
```bash
npm run dev
```
Abrí http://localhost:5173 y entrá con un usuario de prueba (ver más abajo), o creá una cuenta.

### Comandos útiles

| Dónde | Comando | Qué hace |
|---|---|---|
| `server` | `npm run dev` | Levanta la API y la reinicia sola cuando cambiás un archivo (nodemon) |
| `server` | `npm start` | Levanta la API sin reinicio automático |
| `server` | `npm run db:crear` | ⚠️ Borra y vuelve a crear las tablas con los datos de ejemplo |
| `server` | `npm run db:migrar-telefono` | Hace obligatorio el teléfono en una base que ya existía, sin borrar datos |
| `client` | `npm run dev` | Levanta la web con recarga automática |
| `client` | `npm run build` | Arma la versión final de la web en `client/dist` |
| `client` | `npm run lint` | Revisa el código del front buscando errores |

### Si algo no anda
- **"No se pudo conectar con el servidor"** en la web: el servidor no está levantado, o `VITE_API_URL` no apunta al puerto correcto. Si cambiás `client/.env`, reiniciá `npm run dev` del client.
- **El servidor dice "Error al ejecutar el SQL"** o no conecta: revisá que `DATABASE_URL` esté bien copiada, entera y sin espacios.
- **La primera carga tarda unos segundos:** Neon "duerme" la base cuando no se usa y tarda un poco en despertarla. Es normal.
- **Puerto ocupado (`EADDRINUSE`):** ya hay otro servidor en ese puerto. Cerralo o cambiá `PORT` en `server/.env` (y `VITE_API_URL` en `client/.env`).

---

## API

Dirección base: `http://localhost:3001`

- Todas las rutas, salvo `/auth/*`, `/barrios`, `/categorias` y `/salud`, piden el header `Authorization: Bearer <token>`. El token se obtiene al registrarse o al iniciar sesión y vence en 7 días.
- Los datos se mandan y se reciben en JSON (`Content-Type: application/json`).
- Los errores siempre tienen la misma forma: `{ "error": "mensaje en español" }`.

### Códigos HTTP

| Código | Cuándo |
|---|---|
| 200 | Salió bien |
| 201 | Se creó algo (usuario, changa, postulación, calificación) |
| 400 | Faltan datos o están mal formados |
| 401 | Sin token, token inválido o vencido, login incorrecto |
| 403 | No sos el dueño, la changa es de un barrio que no es el tuyo ni limítrofe, o pedís un contacto sin ser el dueño ni el ayudante |
| 404 | No existe (o la ruta no existe) |
| 409 | Ya existe: email repetido, postularse o calificar dos veces |
| 413 | El pedido pesa más de 100 KB |
| 422 | El pedido está bien armado pero una regla no lo permite (transición de estado inválida, postularse a la propia…) |
| 500 | Error inesperado (sin mostrar detalles internos) |

### Usuarios de prueba (del seed)

Contraseña de todos: `changuitas123`

| Email | Barrio | Teléfono (de ejemplo) |
|---|---|---|
| lucia@ejemplo.com | Almagro | 5491155550001 |
| martin@ejemplo.com | Caballito | 5491155550002 |
| sofia@ejemplo.com | Boedo | 5491155550003 |
| diego@ejemplo.com | Villa Crespo | 5491155550004 |

---

### Cuentas

#### `POST /auth/registro`
```json
{ "nombre": "Ana", "apellido": "Pérez", "email": "ana@mail.com", "telefono": "11 5555-5555", "password": "clave-segura", "barrioId": 2 }
```
**201** (el teléfono vuelve ya normalizado para WhatsApp)
```json
{ "token": "eyJhbGciOi...", "usuario": { "id": 8, "nombre": "Ana", "apellido": "Pérez", "email": "ana@mail.com", "telefono": "5491155555555", "barrioId": 2, "barrio": "Almagro" } }
```
El teléfono es obligatorio. Se aceptan estas formas (espacios, guiones y `+` no importan):

| Se escribe | Dígitos | Se guarda |
|---|---|---|
| `11 5555-5555` | 10 | `5491155555555` (se agrega 549) |
| `+54 9 11 5555-5555` | 13, empieza con 549 | `5491155555555` (igual) |
| `54 11 5555-5555` | 12, empieza con 54 sin el 9 | `5491155555555` (se agrega el 9) |

Errores:
- **400** "Falta el campo nombre", "El email no tiene un formato válido", "La contraseña tiene que tener al menos 8 caracteres", "El barrio elegido no existe".
- **400** "Falta el campo teléfono", "El teléfono no es válido. Ejemplo: 11 5555-5555" (ej. `1234` u `011 5555-5555`).
- **409** "Ya existe una cuenta con ese email".

#### `POST /auth/login`
```json
{ "email": "lucia@ejemplo.com", "password": "changuitas123" }
```
**200** `{ "token": "...", "usuario": { ... } }`

Errores:
- **400** "Faltan el email o la contraseña".
- **401** "Email o contraseña incorrectos" (el mismo mensaje si el email no existe).

#### `GET /me`
**200** `{ "id": 1, "nombre": "Lucía", "apellido": "Fernández", "email": "lucia@ejemplo.com", "telefono": "5491155550001", "barrioId": 2, "barrio": "Almagro" }`

Es el único lugar (junto con `/contacto`) donde aparece un teléfono: acá es el tuyo.

Error: **401** "Tenés que iniciar sesión".

#### `PUT /me`
Para cambiar la contraseña hay que mandar la actual. Si no se manda `passwordNueva`, la contraseña no cambia.
```json
{ "nombre": "Lucía", "apellido": "Fernández", "email": "lucia@ejemplo.com", "telefono": "11 5555-5555", "barrioId": 2,
  "passwordActual": "changuitas123", "passwordNueva": "otra-clave-1" }
```
**200** devuelve los datos actualizados (igual que `GET /me`), con el teléfono ya normalizado (`5491155555555`).

Errores:
- **400** "Falta el campo teléfono", "El teléfono no es válido. Ejemplo: 11 5555-5555".
- **400** "Para cambiar la contraseña tenés que escribir la actual", "La contraseña actual no es correcta".
- **409** "Ya existe una cuenta con ese email".

---

### Salud del servidor (pública)

#### `GET /salud`
**200** `{ "ok": true }` si el servidor anda y la base responde (hace un `SELECT 1`).

Render la usa como *health check*, y abrirla en el navegador despierta el servidor del plan gratis (ver [DEPLOY.md](DEPLOY.md)).

Error: **500** "Ocurrió un error inesperado en el servidor" si no llega a la base.

---

### Barrios y categorías (públicas)

#### `GET /barrios`
**200** `[ { "id": 1, "nombre": "Agronomía" }, { "id": 2, "nombre": "Almagro" }, ... ]` (los 48 barrios)

#### `GET /categorias`
**200** `[ { "id": 1, "nombre": "Jardín" }, { "id": 2, "nombre": "Mascotas" }, ... ]`

---

### Changas

#### `GET /changuitas?categoria=1`
Changas abiertas (`publicada` o `con_postulantes`) de mi barrio y de los limítrofes, sin las mías. El filtro `categoria` es opcional.

**200**
```json
[ { "id": 1, "titulo": "Cortar el pasto del fondo", "descripcion": "Patio de unos 30 m2. Tengo cortadora, solo falta quien la use.",
    "precio": 15000, "estado": "publicada", "fecha": "2026-12-06",
    "creadaEl": "2026-12-03", "categoriaId": 1, "categoria": "Jardín", "solicitanteId": 1, "solicitanteNombre": "Lucía",
    "solicitanteApellido": "Fernández", "barrio": "Almagro", "esLimitrofe": true, "reputacion": 4.5, "cantidadPostulantes": 3 } ]
```
`reputacion` es `null` si todavía nadie lo calificó. `cantidadPostulantes` no cuenta las postulaciones retiradas. No trae datos privados (ni teléfono ni email).
Error: **400** "El campo categoria no es válido" (por ejemplo, `?categoria=abc`).

#### `POST /changuitas`
```json
{ "titulo": "Cortar el pasto", "descripcion": "Fondo de 10 metros, tengo máquina.", "categoriaId": 1, "fecha": "2026-12-20", "precio": 15000 }
```
**201** `{ "id": 17 }`

Errores (**400**):
- Título fuera de 5–80 caracteres.
- Descripción fuera de 10–1000.
- "El precio tiene que ser un número entero mayor a 0".
- "La fecha no puede ser anterior a hoy", "La fecha no es válida" (ej. 31/02).
- "La categoría elegida no existe".

#### `GET /changuitas/:id`
Detalle. Además trae `esDuenio`, `cantidadPostulantes`, `miPostulacion` (o `null`), el ayudante (si hay) y `yaCalifique`.

Errores:
- **400** id inválido.
- **403** "Esta changa es de un barrio que no es el tuyo ni limítrofe".
- **404** "La changa no existe".

#### `PATCH /changuitas/:id/estado`
Solo el dueño.
```json
{ "estado": "realizada" }
```
**200** `{ "id": 17, "estado": "realizada" }`

| Desde | Puede pasar a |
|---|---|
| `publicada`, `con_postulantes` | `cancelada` |
| `asignada` | `realizada` o `cancelada` |
| `realizada`, `calificada`, `cancelada` | — |

Errores:
- **400** "El estado tiene que ser \"realizada\" o \"cancelada\"".
- **403** si no sos el dueño.
- **404** si la changa no existe.
- **422** "Una changa \"realizada\" no puede pasar a \"cancelada\"".

#### `GET /changuitas/:id/contacto`
Nombre y teléfono de **la otra parte**, para hablar por WhatsApp. Si lo pide el dueño, vienen los del ayudante; si lo pide el ayudante, los del dueño. Solo con la changa `asignada` o `realizada`.

**200** (lo pide Lucía, dueña de una changa que hace Martín)
```json
{ "nombre": "Martín", "telefono": "5491155550002" }
```
**200** (lo pide Martín, el ayudante elegido, sobre la misma changa)
```json
{ "nombre": "Lucía", "telefono": "5491155550001" }
```
Con eso el front arma el link `https://wa.me/5491155550002?text=Hola%20Mart%C3%ADn%2C%20te%20eleg%C3%AD...`

Errores (probados):

| Caso | Respuesta |
|---|---|
| Sin token | **401** `{ "error": "Tenés que iniciar sesión" }` |
| `/changuitas/999999/contacto` | **404** `{ "error": "La changa no existe" }` |
| Lo pide alguien que no es el dueño ni el ayudante elegido (por ejemplo, un postulante no elegido) | **403** `{ "error": "Solo el dueño y el ayudante elegido pueden ver el contacto" }` |
| La changa está `publicada`, `con_postulantes`, `calificada` o `cancelada` | **422** `{ "error": "El contacto se comparte solo cuando la changa está asignada o realizada" }` |
| `/changuitas/abc/contacto` | **400** `{ "error": "El campo id no es válido" }` |

---

### Postulaciones

#### `POST /changuitas/:id/postulaciones`
```json
{ "mensaje": "Tengo experiencia, lo hago el sábado" }
```
El mensaje es opcional (máximo 300). **201** `{ "id": 9 }`. Si era la primera postulación, la changa pasa a `con_postulantes`.

Errores:
- **403** changa de otro barrio.
- **404** la changa no existe.
- **409** "Ya te postulaste a esta changa".
- **422** "No te podés postular a una changa tuya", "Esta changa ya no recibe postulaciones".

#### `DELETE /postulaciones/:id`
Retirar mi postulación. **200** `{ "mensaje": "Retiraste tu postulación" }`. Si no quedan pendientes, la changa vuelve a `publicada`.

Errores:
- **403** "Esta postulación no es tuya".
- **404** la postulación no existe.
- **422** "Solo podés retirar una postulación pendiente".

#### `GET /changuitas/:id/postulaciones`
Solo el dueño. **200**
```json
[ { "id": 9, "mensaje": "Tengo experiencia", "estado": "pendiente", "minutosDesde": 12, "usuarioId": 2,
    "nombre": "Martín", "apellido": "Gómez", "barrio": "Caballito", "reputacion": 4.8, "changasHechas": 3 } ]
```
Error: **403** "Solo el dueño de la changa puede hacer esto".

#### `POST /changuitas/:id/asignacion`
Elegir ayudante (solo el dueño).
```json
{ "postulacionId": 9 }
```
**200** `{ "mensaje": "Elegiste ayudante" }`. La changa pasa a `asignada`, la elegida a `seleccionada` y las demás a `no_seleccionada`.

Errores:
- **400** falta `postulacionId`.
- **403** si no sos el dueño.
- **404** "Esa postulación no existe en esta changa".
- **422** si la changa no está `con_postulantes` o la postulación no está `pendiente`.

---

### Calificaciones

#### `POST /changuitas/:id/calificaciones`
El dueño califica al ayudante y el ayudante al dueño, una vez cada uno, cuando la changa está `realizada`.
```json
{ "puntaje": 5, "comentario": "Llegó puntual y dejó todo impecable" }
```
**201** `{ "estadoChanguita": "realizada" }`. Con la segunda calificación devuelve `"calificada"`.

Errores:
- **400** "El puntaje tiene que ser un número entero del 1 al 5".
- **403** "Solo pueden calificar el dueño y el ayudante de la changa".
- **404** la changa no existe.
- **409** "Ya calificaste esta changa".
- **422** "Solo se puede calificar una changa realizada".

---

### Perfiles y "Mis changas"

#### `GET /usuarios/:id`
Perfil público. **200**
```json
{ "id": 1, "nombre": "Lucía", "apellido": "Fernández", "barrioId": 2, "barrio": "Almagro", "desde": "2026-12",
  "reputacion": 4.5, "cantidadCalificaciones": 2, "changasPublicadas": 6, "changasHechas": 0, "cantidadComentarios": 1,
  "esMiPerfil": false,
  "comentarios": [ { "id": 3, "puntaje": 5, "comentario": "Muy clara", "mes": "2026-12", "autorId": 2,
                     "autorNombre": "Martín", "autorApellido": "Gómez", "changa": "Pintar la reja" } ],
  "changasAbiertas": [ { "id": 1, "titulo": "Cortar el pasto del fondo", "precio": 15000, "fecha": "2026-12-06", "categoria": "Jardín" } ] }
```
`changasAbiertas` viene vacía si su barrio no es el tuyo ni limítrofe.

Errores: **400** id inválido; **404** "El usuario no existe".

#### `GET /me/changuitas?tipo=publicadas` · `GET /me/changuitas?tipo=postulaciones`
**200**
```json
[ { "id": 17, "titulo": "Cortar el pasto", "precio": 15000, "estado": "asignada", "fecha": "2026-12-20",
    "cantidadPostulantes": 2, "otroId": 2, "otroNombre": "Martín", "otroApellido": "Gómez", "yaCalifique": false } ]
```
- `tipo=publicadas`: `otro…` es el ayudante.
- `tipo=postulaciones`: `otro…` es el dueño, y además vienen `postulacionId` y `estadoPostulacion`.

Error: **400** "El tipo tiene que ser \"publicadas\" o \"postulaciones\"".

---

## Reglas que controla la API

Todas se validan en el servidor; el front solo muestra los mensajes.

| # | Regla | Si no se cumple |
|---|---|---|
| 1 | Solo se ven y se postulan changas de tu barrio o limítrofes | 403 (y no aparecen en el listado) |
| 2 | No te podés postular a una changa tuya | 422 |
| 3 | No te podés postular dos veces | 409 |
| 4 | Solo te podés postular si está `publicada` o `con_postulantes` | 422 |
| 5 | Solo se retira una postulación `pendiente` y si la changa no está asignada | 422 |
| 6 | Elegir ayudante, marcar realizada y cancelar: solo el dueño | 403 |
| 7 | El elegido tiene que ser un postulante `pendiente` de esa changa | 404 / 422 |
| 8 | Al elegir, la postulación pasa a `seleccionada` y las demás a `no_seleccionada` | (lo hace el servidor) |
| 9 | No se cancela una changa `realizada` o `calificada` | 422 |
| 10 | Solo se califica una changa `realizada`, y solo el dueño y el ayudante | 422 / 403 |
| 11 | Una calificación por persona y changa, puntaje entero de 1 a 5 | 409 / 400 |
| 12 | La fecha no puede ser anterior a hoy | 400 |
| 13 | Precio entero mayor a 0; título de 5 a 80; descripción de 10 a 1000 | 400 |
| 14 | Email válido y único; contraseña de al menos 8 caracteres | 400 / 409 |
| 15 | Teléfono obligatorio, se guarda en formato WhatsApp (549 + 10 dígitos) | 400 |
| 16 | El teléfono solo se comparte entre dueño y ayudante asignado (`/contacto`), con la changa `asignada` o `realizada`. No aparece en ningún otro endpoint | 403 / 422 |

Además, los textos se guardan sin espacios a los costados y con `<` y `>` escapados.
