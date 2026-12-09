# Cómo levantar Changuitas para mostrarlo

Guía paso a paso para dos casos:

- **Caso A:** levantar el proyecto en **otra computadora** (por ejemplo, la del colegio).
- **Caso B:** abrir la página desde un **celular o tablet**, con el proyecto corriendo en la compu.

Changuitas son dos programas que tienen que estar prendidos a la vez, cada uno en su terminal:

| Programa | Carpeta | Puerto | Qué hace |
|---|---|---|---|
| Servidor (API) | `server` | 3001 | Recibe los pedidos y habla con la base de datos (Neon, en internet) |
| Web | `client` | 5173 | La página que se ve en el navegador |

> La base de datos está en Neon, en internet. Por eso, cualquier compu que levante el servidor con el mismo `.env` ve **los mismos datos** (usuarios, changas, calificaciones).

---

## Caso A · En otra computadora

### Qué llevar
- El archivo **`server/.env`** de tu compu, en un pendrive o mandado a vos mismo. Tiene la conexión a la base y **no está en GitHub a propósito** (tiene la contraseña de la base).
  - No lo subas a GitHub ni se lo pases a nadie.
  - Si lo perdés: entrá a [neon.tech](https://neon.tech) con tu cuenta → tu proyecto → **Connect** → copiá la *connection string* y armá el `.env` de nuevo (ver el paso 3).

### 1. Instalar lo necesario (una sola vez)
1. **Node.js 22 o más nuevo:** bajalo de [nodejs.org](https://nodejs.org) (la versión que dice **LTS**) e instalalo con todo lo que viene marcado.
2. **Git** (opcional): de [git-scm.com](https://git-scm.com). Si no podés instalarlo, en el paso 2 está la opción sin Git.
3. Cerrá y volvé a abrir la terminal (PowerShell) y fijate que esté todo:
   ```powershell
   node --version
   ```
   Tiene que decir `v22` o un número más alto.

### 2. Bajar el proyecto
**Con Git:**
```powershell
git clone https://github.com/TomasAbkiewicz/repo-changuitas.git
cd repo-changuitas
```
**Sin Git:** en la página del repositorio en GitHub, botón verde **Code** → **Download ZIP**. Descomprimilo y abrí una terminal adentro de la carpeta (en el Explorador de archivos: clic derecho en la carpeta → **Abrir en Terminal**).

### 3. Poner el archivo `.env` del servidor
Copiá tu `.env` adentro de la carpeta **`server`**. Tiene que quedar así: `repo-changuitas\server\.env`.

Si lo tenés que armar de nuevo, se crea con el Bloc de notas con estas tres líneas:
```
DATABASE_URL=la connection string de Neon
JWT_SECRET=la misma frase que tenías antes
PORT=3001
```
> Si usás un `JWT_SECRET` distinto, no pasa nada grave: solo hay que volver a iniciar sesión.

> ⚠️ **No corras `npm run db:crear`.** Ese comando **borra toda la base** y la deja con los datos de ejemplo. La base ya existe, no hace falta crearla.

### 4. Levantar el servidor (terminal 1)
```powershell
cd server
npm install
npm run dev
```
- `npm install` se hace solo la primera vez (baja las librerías, tarda un ratito).
- Tiene que aparecer: **`Servidor escuchando en http://localhost:3001`**.
- Para comprobarlo, abrí http://localhost:3001/barrios en el navegador: tienen que aparecer los 48 barrios.
- **Dejá esta terminal abierta.** Si la cerrás, se apaga el servidor.

### 5. Levantar la web (terminal 2)
Abrí **otra** terminal en la carpeta del proyecto:
```powershell
cd client
npm install
copy .env.example .env
npm run dev
```
- `npm install` y `copy .env.example .env` se hacen solo la primera vez.
- Tiene que aparecer: `Local: http://localhost:5173/`.
- **Dejá esta terminal abierta también.**

### 6. Abrir la página
Entrá a **http://localhost:5173** en el navegador. Podés usar tu cuenta o un usuario de prueba:

| Email | Contraseña | Barrio |
|---|---|---|
| lucia@ejemplo.com | changuitas123 | Almagro |
| martin@ejemplo.com | changuitas123 | Caballito |
| sofia@ejemplo.com | changuitas123 | Boedo |
| diego@ejemplo.com | changuitas123 | Villa Crespo |

> La primera vez puede tardar unos segundos en cargar: Neon "despierta" la base. Es normal.

### Para apagar todo
En cada terminal, apretá **Ctrl + C** (si pregunta, contestá `S` y Enter).

---

## Caso B · Desde un celular o tablet

El proyecto corre en la compu y el celular lo abre por el Wi‑Fi.

**Requisito:** la compu y el celular tienen que estar conectados **a la misma red** (el mismo router o el mismo Wi‑Fi).

### 1. Averiguar la dirección de la compu en la red (su "IP")
En una terminal de la compu:
```powershell
ipconfig
```
Buscá la línea **"Dirección IPv4"** de la conexión Wi‑Fi (o de **Ethernet**, si la compu está conectada por cable al mismo router). Es algo como `192.168.1.24`. En los pasos de abajo, donde dice `TU-IP`, poné ese número.

> La IP puede cambiar si te conectás a otra red. Si cambiás de Wi‑Fi, repetí este paso.

### 2. Decirle a la web dónde está el servidor
Abrí el archivo **`client/.env`** con el Bloc de notas y cambiá la línea por:
```
VITE_API_URL=http://TU-IP:3001
```
Por ejemplo: `VITE_API_URL=http://192.168.1.24:3001`.

> **¿Por qué?** Si queda `localhost`, el celular buscaría el servidor **adentro del celular** y no lo encontraría. Con la IP, va a buscarlo a la compu.

### 3. Levantar el servidor (terminal 1)
Igual que siempre:
```powershell
cd server
npm run dev
```

### 4. Levantar la web "abierta a la red" (terminal 2)
Igual que siempre, pero con `-- --host` al final:
```powershell
cd client
npm run dev -- --host
```
Ahora, además de `Local`, aparece una línea **`Network: http://TU-IP:5173/`**. Esa es la dirección para el celular.

> Si la web ya estaba prendida, apagala con Ctrl + C y volvé a levantarla así. Si no, no toma el cambio del `.env`.

### 5. Permitir el acceso en Windows
La primera vez, Windows puede mostrar una ventana de **Firewall** preguntando si dejás que **Node.js** use la red. Marcá **las dos opciones (redes privadas y públicas)** y tocá **Permitir acceso**.

> Si no apareció la ventana y el celular no carga la página: en Windows andá a **Configuración → Red e Internet → Wi‑Fi → (tu red)** y elegí **Red privada**. Después volvé a levantar las dos terminales.

### 6. Abrirla en el celular
En el navegador del celular escribí:
```
http://TU-IP:5173
```
Por ejemplo `http://192.168.1.24:5173`. Tiene que empezar con **http://** (sin la "s").

### 7. Al terminar
Volvé a dejar `client/.env` como estaba, así en la compu sigue andando normal:
```
VITE_API_URL=http://localhost:3001
```

---

## Si algo no anda

| Qué pasa | Qué hacer |
|---|---|
| `node` no se reconoce como comando | Node no está instalado, o falta cerrar y volver a abrir la terminal después de instalarlo. |
| La página dice **"No se pudo conectar con el servidor"** | La terminal del servidor está cerrada o dio error. Mirá la terminal 1. En el celular, revisá que `client/.env` tenga la IP y que hayas reiniciado la web. |
| El servidor no conecta con la base | Revisá que `server/.env` esté en la carpeta `server`, completo y sin espacios. Fijate que haya internet. |
| El celular no abre la página | ¿Mismo Wi‑Fi? ¿Usaste `--host`? ¿Diste permiso en el Firewall (paso 5)? ¿Escribiste `http://` y el `:5173`? |
| En el Wi‑Fi del colegio no anda nada | Algunas redes públicas bloquean que los dispositivos se vean entre sí, o bloquean la conexión a Neon. **Solución:** prendé la **zona Wi‑Fi del celular** (hotspot), conectá la compu ahí y abrí la página en ese mismo celular. |
| `EADDRINUSE` (puerto ocupado) | Ya hay otro servidor prendido en ese puerto. Cerrá la otra terminal, o reiniciá la compu. |

---

## Antes de la defensa (checklist)
- [ ] Llevo `server/.env` en el pendrive (y sé sacarlo de Neon si lo pierdo).
- [ ] Node 22+ instalado en la compu donde lo voy a mostrar.
- [ ] Probé `npm install` y `npm run dev` en las dos carpetas **antes** del día (necesita internet).
- [ ] Sé con qué usuario voy a entrar y tengo datos cargados para mostrar.
- [ ] Si lo muestro en el celular: tengo a mano el hotspot por si el Wi‑Fi falla.
