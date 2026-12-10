# CLAUDE.md · Changuitas

Este archivo es el handoff del proyecto. Leelo completo antes de tocar código y seguilo en cada sesión.

## 0. Contexto y cómo trabajamos

- Es un proyecto escolar individual (Proyecto de Producción, 5° año). Se evalúa con **defensa oral y modificación de código en vivo**: el alumno tiene que entender y poder cambiar todo lo que escribas.
- Por eso el código tiene que ser **simple, legible y en español** (nombres de variables, rutas, comentarios y mensajes de error). Preferí lo explícito a lo "inteligente". Nada de abstracciones que no hagan falta.
- **Un sprint por vez.** Cuando te pidan "Sprint N", hacé solo ese. No adelantes trabajo de otros sprints.
- Al terminar cada sprint:
  1. Probá que funcione (levantar server y front, probar los endpoints nuevos).
  2. Explicá lo que hiciste archivo por archivo, en pocas líneas y en español.
  3. Hacé un commit con el mensaje `Sprint N: <resumen>`.
- No agregues librerías fuera de la lista de la sección 2 sin preguntar.
- El diseño en Figma es un **contrato**: las pantallas tienen que respetar lo diseñado (sección 7). No inventes pantallas ni funcionalidades fuera del alcance (sección 1).
- Si algo de este archivo es ambiguo, preguntá antes de decidir.

## 1. El producto

**Changuitas** es una web donde los vecinos de un mismo barrio publican tareas chicas de la casa (cortar el pasto, armar un mueble, pasear al perro) diciendo cuánto pagan, y otros vecinos del barrio se postulan para hacerlas. El que publica elige a un postulante, se hace el trabajo y al final los dos se califican. Cada usuario tiene una reputación (promedio de calificaciones).

**Dos roles (la misma cuenta puede usar los dos):**
- **Solicitante:** publica la changa y paga.
- **Ayudante:** se postula y hace la changa.

**Hiperlocal (CABA):** cada usuario se registra en un barrio de la Ciudad de Buenos Aires y ve y se postula a changas de **su barrio y de los barrios limítrofes**. Cada changa muestra de qué barrio es.

### Qué SÍ hace
1. Registro (nombre, email, teléfono, contraseña, barrio de una lista) e inicio/cierre de sesión.
2. Publicar changa: título, descripción, categoría, fecha y precio.
3. Listar changas abiertas del propio barrio y de los limítrofes, con filtro por categoría.
4. Ver el detalle de una changa (vista postulante y vista dueño).
5. Postularse con mensaje opcional y retirar la postulación si todavía no eligieron a nadie.
6. El dueño ve los postulantes con su reputación y elige a uno.
7. El dueño marca la changa como realizada o la cancela.
8. Calificar a la otra parte (1 a 5 estrellas + comentario opcional), una sola vez por changa.
9. Perfil público: reputación, changas publicadas, changas hechas, comentarios.
10. Mi perfil: editar datos, barrio y contraseña.
11. "Mis changas": las que publiqué y a las que me postulé, con su estado.
12. Contacto por WhatsApp entre el dueño y el ayudante elegido (botón "Hablar por WhatsApp" que abre `wa.me` con un mensaje armado). El chat es el de WhatsApp: la app no tiene chat propio.

### Qué NO hace (no implementar)
Pagos dentro de la app, chat, mapas o geolocalización (no se calculan distancias ni cuadras), ver changas de barrios que no sean el propio o limítrofes, verificación de identidad, notificaciones (mail, SMS, push), app móvil nativa, trabajos que requieren matrícula, más de un ayudante por changa, panel de administración.

## 2. Stack

- **Frontend:** React + Vite + `react-router-dom`. Llamadas a la API con `fetch` nativo (un solo archivo `api.js`). CSS plano con variables (sin Tailwind ni librerías de UI).
- **Backend:** Node.js + Express. Librerías permitidas: `express`, `pg`, `bcrypt`, `jsonwebtoken`, `cors`, `dotenv`. Dev: `nodemon`.
- **Base de datos:** PostgreSQL en la nube (Neon). SQL escrito a mano con consultas **parametrizadas** (`$1, $2…`). Sin ORM.
- **Validaciones:** escritas a mano en funciones propias (más fácil de explicar en la defensa).

### Estructura de carpetas
```
/server
  src/
    index.js              # arranca Express
    db/pool.js            # conexión a Postgres
    db/schema.sql         # creación de tablas
    db/seed.sql           # barrios, categorías y datos de ejemplo
    middlewares/auth.js   # verifica JWT y carga req.usuario
    middlewares/errores.js# manejador central de errores
    utils/validar.js      # validaciones y limpieza de textos
    utils/ErrorHttp.js    # clase de error con status
    routes/               # un archivo por recurso
    controllers/          # lógica de cada endpoint
  .env.example
/client
  src/
    api.js                # todas las llamadas a la API
    styles/tokens.css     # colores y tipografía (sección 6)
    components/           # Header, Boton, Estado, Campo, FilaChanga…
    pages/                # una por pantalla (sección 7)
README.md
```

### Variables de entorno (`server/.env`)
```
DATABASE_URL=postgres://...
JWT_SECRET=algo-largo-y-secreto
PORT=3001
CORS_ORIGIN=http://localhost:5173   # orígenes permitidos, separados por comas
```
El front usa `VITE_API_URL=http://localhost:3001`.

**Deploy** (ver `DEPLOY.md`): front en Vercel (`client/`, con `vercel.json` que reescribe todas las rutas a `/index.html`), back en Render (`server/`, health check `GET /salud`), base en Neon. En Render, `CORS_ORIGIN` es la URL de Vercel; en Vercel, `VITE_API_URL` es la URL de Render. Cada `git push` a `main` redeploya los dos.

## 3. Base de datos

```sql
CREATE TABLE barrio (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL UNIQUE
);

-- Pares de barrios que se tocan. Se carga en los dos sentidos (A,B) y (B,A).
CREATE TABLE barrio_limitrofe (
  barrio_id INT NOT NULL REFERENCES barrio(id),
  limitrofe_id INT NOT NULL REFERENCES barrio(id),
  PRIMARY KEY (barrio_id, limitrofe_id),
  CHECK (barrio_id <> limitrofe_id)
);

CREATE TABLE categoria (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE usuario (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL,
  apellido VARCHAR(60) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  telefono VARCHAR(30) NOT NULL,  -- formato WhatsApp: 549 + 10 dígitos
  password_hash TEXT NOT NULL,
  barrio_id INT NOT NULL REFERENCES barrio(id),
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE changuita (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(80) NOT NULL,
  descripcion TEXT NOT NULL,
  precio INT NOT NULL CHECK (precio > 0),
  fecha DATE NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'publicada',
  solicitante_id INT NOT NULL REFERENCES usuario(id),
  ayudante_id INT REFERENCES usuario(id),
  categoria_id INT NOT NULL REFERENCES categoria(id),
  creada_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE postulacion (
  id SERIAL PRIMARY KEY,
  changuita_id INT NOT NULL REFERENCES changuita(id),
  usuario_id INT NOT NULL REFERENCES usuario(id),
  mensaje VARCHAR(300),
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
  creada_en TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (changuita_id, usuario_id)
);

CREATE TABLE calificacion (
  id SERIAL PRIMARY KEY,
  changuita_id INT NOT NULL REFERENCES changuita(id),
  autor_id INT NOT NULL REFERENCES usuario(id),
  destinatario_id INT NOT NULL REFERENCES usuario(id),
  puntaje INT NOT NULL CHECK (puntaje BETWEEN 1 AND 5),
  comentario VARCHAR(300),
  creada_en TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (changuita_id, autor_id)
);
```

**Decisiones de normalización (para la defensa):**
- La changa **no guarda el barrio**: se obtiene del solicitante (`usuario.barrio_id`).
- La **reputación no se guarda**: se calcula con `AVG(puntaje)` sobre `calificacion` donde `destinatario_id` es el usuario.
- Los barrios limítrofes son una relación **muchos a muchos** entre barrios, por eso van en su propia tabla.

**Barrios visibles para un usuario** (su barrio + limítrofes):
```sql
SELECT $1 AS barrio_id
UNION
SELECT limitrofe_id FROM barrio_limitrofe WHERE barrio_id = $1
```

**Seed:**
- Barrios: **los 48 barrios oficiales de CABA** (decisión del alumno en el Sprint 1). Los pares limítrofes se calcularon con los polígonos del dataset oficial (data.buenosaires.gob.ar/dataset/barrios): cuentan si comparten un tramo de borde; si solo se tocan en una esquina, no. **No cambies límites** sin que el alumno lo confirme.
- Categorías: Jardín, Mascotas, Arreglos, Mudanzas, Limpieza, Otros.
- 3 o 4 usuarios en barrios distintos de la zona, con changas de ejemplo.

## 4. Estados y reglas de negocio

### Estados de una changa
| Estado | Significa | Puede pasar a | Quién |
|---|---|---|---|
| `publicada` | Visible, sin postulantes | `con_postulantes`, `cancelada` | Sistema (1ª postulación) / dueño |
| `con_postulantes` | Al menos una postulación pendiente | `asignada`, `cancelada` | Dueño |
| `asignada` | Se eligió ayudante | `realizada`, `cancelada` | Dueño |
| `realizada` | Trabajo terminado | `calificada` | Sistema (cuando califican los dos) |
| `calificada` | Final | — | — |
| `cancelada` | Final | — | — |

Si se retiran todas las postulaciones de una changa `con_postulantes`, vuelve a `publicada`.

### Estados de una postulación
`pendiente`, `seleccionada`, `no_seleccionada`, `retirada`.

### Reglas (todas se validan en el servidor)
1. Solo se ven y se postulan changas cuyo solicitante es del barrio del usuario o de un barrio limítrofe.
2. No te podés postular a una changa tuya.
3. No te podés postular dos veces a la misma changa.
4. Solo te podés postular si está `publicada` o `con_postulantes`.
5. Solo se puede retirar una postulación `pendiente` y si la changa no está asignada.
6. Elegir ayudante, marcar realizada y cancelar: solo el dueño.
7. El ayudante elegido tiene que ser un postulante `pendiente` de esa changa.
8. Al elegir uno, esa postulación pasa a `seleccionada` y las demás a `no_seleccionada`.
9. No se puede cancelar una changa `realizada` o `calificada`.
10. Solo se califica una changa `realizada`, y solo pueden calificar el dueño y el ayudante (cada uno al otro).
11. Cada uno califica una sola vez por changa; puntaje entero de 1 a 5.
12. Fecha de la changa: no puede ser anterior a hoy.
13. Precio entero mayor a 0. Título entre 5 y 80 caracteres. Descripción entre 10 y 1000.
14. Email con formato válido y único. Contraseña de al menos 8 caracteres.
15. Teléfono obligatorio (registro y `PUT /me`). Se guarda normalizado para WhatsApp con `normalizarTelefono`: 10 dígitos → se agrega `549`; `549` + 10 dígitos → queda igual; `54` sin el 9 (12 dígitos) → se agrega el 9. Cualquier otro caso → 400 "El teléfono no es válido. Ejemplo: 11 5555-5555".
16. **Privacidad del teléfono:** solo se comparte entre el dueño y el ayudante asignado, por `GET /changuitas/:id/contacto`, y solo con la changa `asignada` o `realizada`. No aparece en ningún otro endpoint (listado, detalle, postulantes, perfil público, mis changas). Cada uno ve el suyo en `GET /me`.

## 5. API REST

Todas las rutas salvo `/auth/*`, `/barrios`, `/categorias` y `/salud` requieren `Authorization: Bearer <token>`.

| Método | Ruta | Qué hace |
|---|---|---|
| GET | /salud | `{ ok: true }` si el servidor y la base responden (`SELECT 1`). Health check de Render |
| POST | /auth/registro | Crea usuario, devuelve token |
| POST | /auth/login | Devuelve token |
| GET | /barrios | Lista de barrios |
| GET | /categorias | Lista de categorías |
| GET | /changuitas?categoria=ID | Changas abiertas (`publicada`/`con_postulantes`) de mi barrio y limítrofes, sin las mías. Cada una incluye `barrio` y `esLimitrofe` |
| POST | /changuitas | Publicar |
| GET | /changuitas/:id | Detalle (+ `esDuenio`, cantidad de postulantes, mi postulación si existe) |
| PATCH | /changuitas/:id/estado | Body `{ "estado": "realizada" \| "cancelada" }` |
| GET | /changuitas/:id/contacto | `{ nombre, telefono }` de la otra parte (dueño ↔ ayudante asignado), solo si está `asignada` o `realizada`. 403 si no sos ninguno de los dos, 422 si no está asignada ni realizada |
| POST | /changuitas/:id/postulaciones | Postularse `{ mensaje? }` |
| GET | /changuitas/:id/postulaciones | Ver postulantes con reputación (solo dueño) |
| DELETE | /postulaciones/:id | Retirar mi postulación |
| POST | /changuitas/:id/asignacion | Elegir ayudante `{ postulacionId }` |
| POST | /changuitas/:id/calificaciones | Calificar `{ puntaje, comentario? }` |
| GET | /usuarios/:id | Perfil público con reputación y comentarios |
| GET | /me | Mis datos |
| PUT | /me | Editar datos, teléfono (obligatorio), barrio y contraseña (pide la actual para cambiarla) |
| GET | /me/changuitas?tipo=publicadas\|postulaciones | Mis changas con su estado |

### Códigos HTTP
| Caso | Código |
|---|---|
| Creado | 201 |
| Datos faltantes o mal formados | 400 |
| Sin token o token inválido | 401 |
| No sos el dueño / changa de un barrio que no es el tuyo ni limítrofe | 403 |
| No existe | 404 |
| Email repetido, postulación repetida, calificación repetida | 409 |
| Transición de estado inválida, postularse a la propia | 422 |
| Error no controlado | 500 (manejador central, sin mostrar detalles internos) |

Formato de error siempre igual: `{ "error": "mensaje en español" }`.

### Seguridad
- Contraseñas con `bcrypt`. Nunca devolver `password_hash`.
- El teléfono es un dato privado: solo sale en `GET /me` (el propio) y en `GET /changuitas/:id/contacto` (regla 16).
- JWT con `id` del usuario, vence en 7 días.
- Consultas siempre parametrizadas (nada de concatenar SQL).
- Textos del usuario: `trim()` y escapar `<` y `>` antes de guardar.

## 6. Diseño (tokens)

Tipografía: **Plus Jakarta Sans** (Google Fonts), pesos 400, 600, 700, 800. Títulos en 800 con `letter-spacing: -0.03em`. Cejas en mayúsculas 11–12px, 700, `letter-spacing: 0.08em`.

```css
:root {
  --bosque: #004225;        /* header, botones principales */
  --bosque-oscuro: #013A20;
  --esmeralda: #008248;     /* precios, textos destacados */
  --lima: #E2F64B;          /* hero, números, estado Asignada */
  --rosa: #F8B8EC;          /* botón Publicar, estado Con postulantes */
  --crema: #F2EFE9;         /* fondos de sección */
  --blanco: #FFFFFF;
  --carbon: #121212;        /* texto principal */
  --pizarra: #555555;       /* texto secundario */
  --borde: #E6E4DF;
  --gris: #F3F3F3;          /* botón fantasma */
}
```
Botones y etiquetas con `border-radius: 9999px`. Tarjetas con radio 20–24px, sin sombras (diseño plano, borde de 1px). Contenedor centrado de `max-width: 1200px`. Regla de color: lima y rosa van sobre bosque o con texto oscuro; bosque va sobre crema o blanco.

Componentes a crear: `Header`, `Boton` (variantes bosque, lima, rosa, fantasma, borde), `Estado` (una por estado de changa), `Campo` (label + input), `FilaChanga`.

## 7. Pantallas (deben coincidir con el Figma)

1. **Login / Crear cuenta**: una pantalla con pestañas. Panel verde con mensaje a la izquierda, formulario a la derecha. Crear cuenta incluye selector de barrio.
2. **Home**: hero lima con "¿Qué hacemos hoy, {nombre}?", selector "Quiero ayudar / Necesito ayuda", datos del barrio; botones de categoría; tabla "Recién publicadas" (changa, categoría, cuándo, **barrio**, paga, botón Postularme). Donde el Figma dice "a X cuadras", va el nombre del barrio ("Almagro · limítrofe").
3. **Detalle, vista postulante**: datos de la changa (en "Dónde" va el barrio), tarjeta de quien publica, tarjeta lima con precio, mensaje opcional y botón Postularme.
4. **Detalle, vista dueño**: misma info, resumen de postulantes, tarjeta con estado, precio, Elegir ayudante / Editar / Cancelar.
5. **Publicar changa**: formulario (título, descripción, categoría en píldoras, fecha, precio) + vista previa.
6. **Postulantes**: tarjetas con avatar, reputación, mensaje, botones Ver perfil / Elegir.
7. **Mis changas**: pestañas Publiqué / Me postulé, tabla con estado y acción según estado.
8. **Calificar**: estrellas 1–5, comentario, botón Enviar.
9. **Perfil público**: banda verde con nombre y reputación, métricas, comentarios, changas abiertas.
10. **Mi perfil**: menú lateral + formulario de datos, barrio y contraseña.

## 8. Sprints

| Sprint | Backend | Frontend | Listo cuando |
|---|---|---|---|
| **1 · Base** | Express, conexión a Neon, `schema.sql`, `seed.sql` (con barrios y limítrofes, ver sección 3), `GET /barrios` y `/categorias`, manejador de errores | Vite + router, `tokens.css`, componentes base vacíos, rutas de las 10 pantallas | El front muestra los barrios traídos de la API |
| **2 · Cuentas** | Registro, login, JWT, middleware `auth`, `GET /me` | Pantalla 1, guardar token, rutas protegidas, Header | Te registrás, entrás y la sesión queda guardada |
| **3 · Changas** | Publicar, listar por barrio con filtro, detalle | Pantallas 2, 3 y 5 | Publicás y otro usuario del mismo barrio la ve |
| **4 · Postulaciones** | Postularse, retirar, ver postulantes, asignar, transiciones de estado | Pantallas 4 y 6 | Flujo publicar → postularse → elegir completo |
| **5 · Cierre y perfiles** | Realizada, cancelar, calificar, reputación, perfil público, `PUT /me`, mis changas | Pantallas 7, 8, 9 y 10 | Una changa llega a `calificada` |
| **6 · Validaciones** | Revisar todas las reglas y códigos HTTP, limpieza de textos. Probar cada endpoint (dejar ejemplos en el README) | Mensajes de error, estados vacíos, ajuste fino al Figma | Ninguna regla se saltea desde la API |
| **7 · Defensa** | README: cómo instalar y levantar | — | Levanta en limpio y se practicaron cambios en vivo |

### Práctica para el Sprint 7 (modificaciones en vivo típicas)
- Agregar un filtro (por ejemplo, precio máximo en `GET /changuitas`).
- Cambiar una regla (por ejemplo, título mínimo de 10 caracteres).
- Agregar un campo a un endpoint (por ejemplo, devolver la cantidad de postulantes en el listado).
