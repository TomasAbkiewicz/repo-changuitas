# Cómo publicar Changuitas en internet (deploy)

Con esta guía, Changuitas queda **en internet**: se abre desde cualquier computadora o celular con un link, sin pendrive y sin instalar nada.

Andá paso por paso, en orden. En cada paso vas a ver:
- 👉 **Hacé esto:** lo que tenés que hacer.
- 📋 **Copiá esto:** un texto para copiar y pegar tal cual.
- ✅ **Tenés que ver:** cómo te das cuenta de que salió bien.

## Cómo queda armado

| Parte | Dónde vive | Qué hace |
|---|---|---|
| Página web (`client`) | **Vercel** | Lo que ve la gente en el navegador |
| Servidor (`server`) | **Render** | Recibe los pedidos de la página y habla con la base |
| Base de datos | **Neon** (igual que ahora) | Guarda usuarios, changas, calificaciones |

> 💡 La base es **la misma** que usás en tu compu. Lo que crees desde la página publicada se ve también en local, y al revés.

Vas a necesitar:
- Tu cuenta de **GitHub** (donde está el proyecto).
- Unos **30 minutos** la primera vez.
- El archivo **`server\.env`** de tu compu, para copiar dos valores. Está en **Documentos → Changuitas → repo changuitas → server**. Abrilo con el **Bloc de notas** (clic derecho → Abrir con → Bloc de notas). Tiene líneas así:
  ```
  DATABASE_URL=postgresql://...
  JWT_SECRET=...
  ```
  Cuando la guía diga "copiá el valor de DATABASE_URL", es **todo lo que está después del `=`**, sin el nombre y sin el `=`.

> 🔒 Esos valores son secretos. Solo se pegan en el panel de Render, en ningún otro lado.

---

## PASO 1 · Subir el servidor a Render

### 1.1 · Crear la cuenta
👉 **Hacé esto:**
1. Entrá a **https://render.com** y tocá **Get Started** (o **Sign In**).
2. Elegí **GitHub** para entrar con tu cuenta de GitHub y aceptá los permisos.

### 1.2 · Crear el servicio
👉 **Hacé esto:**
1. Arriba a la derecha, tocá **+ New** → **Web Service**.
2. En "Source Code" elegí **GitHub**. Si te pide permiso para ver tus repositorios, tocá **Configure GitHub** / **Connect** y dale acceso a **`repo-changuitas`**.
3. En la lista, elegí **`TomasAbkiewicz / repo-changuitas`**.

### 1.3 · Completar el formulario
👉 **Hacé esto:** completá cada campo **exactamente** así:

| Campo | Qué poner |
|---|---|
| **Name** | `changuitas-api` |
| **Language** | `Node` |
| **Branch** | `main` |
| **Region** | `Virginia (US East)` ← queda cerca de la base, así anda más rápido |
| **Root Directory** | `server` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | **Free** |

> Si al lado de "Build Command" aparece escrito `server/ $`, está bien: es porque pusiste `server` en Root Directory.

### 1.4 · Cargar las variables (Environment Variables)
Más abajo hay una sección **Environment Variables**. Cada variable tiene dos casillas: **NAME** (el nombre) y **value** (el valor). Con **+ Add Environment Variable** agregás otra fila.

👉 **Hacé esto:** cargá estas tres:

| NAME | value |
|---|---|
| `DATABASE_URL` | El valor de `DATABASE_URL` de tu `server\.env` (empieza con `postgresql://`) |
| `JWT_SECRET` | El valor de `JWT_SECRET` de tu `server\.env` |
| `CORS_ORIGIN` | `http://localhost:5173` ← **es provisorio**, en el Paso 3 lo cambiamos |

> ⚠️ Pegá los valores **sin comillas y sin espacios** al principio ni al final.

> ❌ **No agregues `PORT`.** Render elige el puerto solo.

### 1.5 · Health Check
👉 **Hacé esto:** abrí la sección **Advanced** y buscá **Health Check Path**. Poné:

📋 **Copiá esto:**
```
/salud
```
Si ves **Auto-Deploy**, dejalo en **On Commit** (o "Yes").

### 1.6 · Crear
👉 **Hacé esto:** tocá **Deploy Web Service** (abajo de todo).

✅ **Tenés que ver:** una pantalla con letras que van apareciendo (los "Logs"). Tarda unos 3 a 5 minutos. Termina bien cuando aparece:
```
Servidor escuchando en http://localhost:10000
==> Your service is live 🎉
```
(el número puede ser otro, no importa) y arriba un cartel verde que dice **Live**.

### 1.7 · Copiar la URL de Render
👉 **Hacé esto:** arriba, debajo del nombre `changuitas-api`, hay un link violeta parecido a:
```
https://changuitas-api.onrender.com
```
Copialo (hay un botoncito de copiar al lado) y **anotalo**. Lo vamos a llamar **URL-RENDER**.

> Puede que el tuyo tenga letras de más, como `https://changuitas-api-x7k2.onrender.com`. Usá **el que te aparezca a vos**.

✅ **Probalo:** abrí una pestaña nueva y entrá a `URL-RENDER/salud` (por ejemplo `https://changuitas-api.onrender.com/salud`). Tenés que ver:
```
{"ok":true}
```

---

## PASO 2 · Subir la página a Vercel

### 2.1 · Crear la cuenta
👉 **Hacé esto:**
1. Entrá a **https://vercel.com** y tocá **Sign Up** (o **Log In**).
2. Elegí **Continue with GitHub** y aceptá los permisos.
3. Si te pregunta para qué la vas a usar, elegí **Hobby** (gratis).

### 2.2 · Importar el proyecto
👉 **Hacé esto:**
1. Tocá **Add New…** → **Project**.
2. En la lista de repositorios, al lado de **`repo-changuitas`**, tocá **Import**.
   - Si no aparece: tocá **Adjust GitHub App Permissions** / **Configure GitHub App** y dale acceso a `repo-changuitas`.

### 2.3 · Configurar
👉 **Hacé esto:** en la pantalla "Configure Project":

| Campo | Qué poner |
|---|---|
| **Project Name** | `changuitas` |
| **Root Directory** | Tocá **Edit**, elegí la carpeta **`client`** y tocá **Continue** |
| **Framework Preset** | `Vite` (si no lo eligió solo, elegilo de la lista) |
| **Build and Output Settings** | No toques nada |

### 2.4 · La variable con la URL de Render
👉 **Hacé esto:** abrí **Environment Variables** y cargá:

| Key | Value |
|---|---|
| `VITE_API_URL` | Tu **URL-RENDER**, por ejemplo `https://changuitas-api.onrender.com` |

> ⚠️ **Sin barra al final** y sin `/salud`. Bien: `https://changuitas-api.onrender.com` · Mal: `https://changuitas-api.onrender.com/`

> ⚠️ Esta variable tiene que estar cargada **antes** de tocar Deploy. Si te olvidaste, mirá "La página dice No se pudo conectar con el servidor" al final.

### 2.5 · Publicar
👉 **Hacé esto:** tocá **Deploy**.

✅ **Tenés que ver:** después de 1 o 2 minutos, **"Congratulations!"** con una miniatura de la página.

### 2.6 · Copiar la URL de Vercel
👉 **Hacé esto:**
1. Tocá **Continue to Dashboard**.
2. Buscá **Domains**. Ahí aparece la dirección principal, parecida a:
   ```
   https://changuitas.vercel.app
   ```
   Copiala y **anotala**. La vamos a llamar **URL-VERCEL**.

> ⚠️ Usá la de **Domains** (la corta). Vercel también muestra direcciones largas como `changuitas-a1b2c3-tomas.vercel.app`: esas **no**.

> Si `changuitas` ya estaba usado por otra persona, Vercel te da otro nombre, por ejemplo `changuitas-five.vercel.app`. Usá **el que te aparezca a vos**.

---

## PASO 3 · Volver a Render y avisarle la URL de Vercel

### ¿Por qué hay que volver?
Cada parte necesita saber la dirección de la otra:
- La **página** (Vercel) necesita la URL de Render para saber **a quién pedirle los datos**. Eso lo hicimos en el Paso 2.
- El **servidor** (Render) necesita la URL de Vercel para saber **a quién dejar entrar**. Por seguridad, el servidor solo responde a las páginas que están en su lista (`CORS_ORIGIN`). Si una página que no está en la lista le pide datos, el navegador la bloquea.

Pero cada URL recién existe **después** de crear cada servicio. Por eso: primero Render, después Vercel con la URL de Render, y al final volvemos a Render con la URL de Vercel.

### 3.1 · Cambiar CORS_ORIGIN
👉 **Hacé esto:**
1. Entrá a **https://dashboard.render.com** y abrí **`changuitas-api`**.
2. En el menú de la izquierda, tocá **Environment**.
3. Tocá **Edit**, y en la fila de **`CORS_ORIGIN`** borrá `http://localhost:5173` y pegá tu **URL-VERCEL**, por ejemplo:
   ```
   https://changuitas.vercel.app
   ```
4. Tocá **Save, rebuild, and deploy** (si te da a elegir, siempre la opción que diga **deploy**).

✅ **Tenés que ver:** en **Events** o **Logs**, un deploy nuevo que en unos minutos termina con **Live**. En los Logs aparece:
```
Orígenes permitidos (CORS): https://changuitas.vercel.app
```

> 💡 ¿Querés que también funcione tu página local con el servidor de Render? Podés poner las dos, separadas por coma: `https://changuitas.vercel.app,http://localhost:5173`. No es necesario.

---

## PASO 4 · Probar que todo anda

👉 **Hacé esto, en orden:**

1. **El servidor:** abrí `URL-RENDER/salud`.
   ✅ Tenés que ver `{"ok":true}`. (Si tarda hasta un minuto, es normal: se estaba despertando.)
2. **La página:** abrí tu **URL-VERCEL**.
   ✅ Tenés que ver la pantalla verde "Una mano, a pocas cuadras."
3. **Registrarse:** tocá **Crear cuenta**, completá todo (con un teléfono válido, por ejemplo `11 5555-5555`) y elegí un barrio.
   ✅ Tenés que entrar a la Home: "¿Qué hacemos hoy, …?"
4. **Publicar:** tocá **Publicar changa**, completala y publicala.
   ✅ Tenés que verla en **Mis changas**.
5. **Recargar:** estando en el detalle de una changa (una dirección como `/changuitas/5`), apretá **F5**.
   ✅ La página tiene que volver a cargar igual, **sin** un error 404.

> Lo que crees en esta prueba queda guardado en la base de verdad (la misma de tu compu). Si querés, después cancelá la changa de prueba desde **Mis changas**.

🎉 **¡Listo! Changuitas ya está en internet.** El link para mostrar es tu **URL-VERCEL**.

---

## Antes de la defensa ⏰

El plan gratis de Render **se duerme** cuando nadie lo usa por unos 15 minutos. Cuando está dormido, el primer pedido tarda **hasta un minuto** en responder (mientras tanto, la página puede decir "No se pudo conectar con el servidor").

👉 **Hacé esto:** **5 minutos antes** de mostrar, abrí `URL-RENDER/salud` y esperá a ver `{"ok":true}`. Eso despierta al servidor **y** a la base. Después abrí la URL-VERCEL normalmente.

---

## Cómo se actualiza

No hay que hacer nada especial: **cada vez que subís cambios a GitHub (`git push` a `main`), Render y Vercel se actualizan solos.**
- Vercel tarda 1 o 2 minutos.
- Render tarda 3 a 5 minutos.

Para ver si ya terminó: en Vercel, pestaña **Deployments** (el de arriba dice **Ready**); en Render, pestaña **Events** (el último dice **Deploy live**).

> ⚠️ Si alguna vez cambiás **`VITE_API_URL`** en Vercel, hay que volver a publicar a mano: **Deployments** → en el de arriba tocá los tres puntitos **⋯** → **Redeploy**. (Las variables de Vercel se leen solo al publicar.)

---

## Si algo falla

**La página dice "No se pudo conectar con el servidor"**
1. ¿El servidor está dormido? Abrí `URL-RENDER/salud`, esperá el `{"ok":true}` y recargá la página.
2. Si sigue: apretá **F12** → pestaña **Console**. Si hay un error en rojo que dice **"blocked by CORS policy"**, es CORS (mirá el punto de abajo).
3. Si en la Console aparece `localhost:3001`: la página no tiene la URL de Render. En Vercel: **Settings** → **Environment Variables** → revisá `VITE_API_URL` → después **Deployments** → **⋯** → **Redeploy**.

**Error de CORS ("blocked by CORS policy")**
→ El servidor no tiene la URL de la página en su lista. En Render → **Environment** → revisá que **`CORS_ORIGIN`** sea **exactamente** tu URL-VERCEL:
- Con `https://` adelante.
- La de **Domains** (la corta), y que sea la misma que tenés abierta en el navegador.

Guardá con **Save, rebuild, and deploy** y esperá a que diga **Live**.

**Error 404 al recargar (F5) una página como `/changuitas/5`**
→ Vercel no encontró el archivo `client/vercel.json`. Revisá en Vercel → **Settings** → **Build and Deployment** → que **Root Directory** sea `client`. Después **Deployments** → **⋯** → **Redeploy**.

**El servidor tarda mucho en responder**
→ Es normal la primera vez después de un rato sin uso (se estaba despertando): hasta un minuto. Después anda rápido. Para la defensa, mirá "Antes de la defensa".

**`URL-RENDER/salud` muestra `{"error": ...}` (error de conexión a la base)**
→ El servidor anda pero no llega a la base.
1. En Render → **Environment**, revisá `DATABASE_URL`: tiene que ser igual a la de tu `server\.env`, entera, sin comillas ni espacios.
2. Entrá a **https://neon.tech** y fijate que tu proyecto esté activo.
3. En Render → **Logs** vas a ver el error completo.

**En Render el deploy dice "Failed"**
→ Abrí **Logs** y mirá las últimas líneas. Casi siempre es porque **Root Directory** no es `server` (Render → **Settings** → **Build & Deploy**). Corregilo y tocá **Manual Deploy** → **Deploy latest commit**.
