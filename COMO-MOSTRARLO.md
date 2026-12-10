# Cómo mostrar Changuitas en otra computadora

> 🌐 **Ahora la forma principal de mostrarlo es el link de internet**: está explicado en [DEPLOY.md](DEPLOY.md). Se abre desde cualquier compu o celular, sin pendrive.
>
> Esta guía (con pendrive) queda como **plan B**:
> - si en el lugar **no hay internet** o la página publicada no anda;
> - si te piden **modificar código en vivo** y querés ver el cambio al instante en tu compu.

Esta guía es para seguirla **sin saber nada de programación**. Andá paso por paso, en orden, sin saltearte ninguno.

En cada paso vas a ver:
- 👉 **Hacé esto:** lo que tenés que hacer.
- 📋 **Copiá esto:** un texto para copiar y pegar tal cual.
- ✅ **Tenés que ver:** cómo te das cuenta de que salió bien.

Vas a necesitar:
- Un **pendrive**.
- **Internet** en la otra computadora.
- Unos **20 minutos** la primera vez.

---

## PARTE 1 · En TU computadora (antes de salir de casa)

### Paso 1 · Copiar el proyecto al pendrive

👉 **Hacé esto:**
1. Enchufá el pendrive.
2. Abrí el **Explorador de archivos** (el ícono de la carpeta amarilla en la barra de abajo).
3. Andá a **Documentos** → **Changuitas**.
4. Vas a ver una carpeta que se llama **`repo changuitas`**. Hacé clic derecho sobre ella → **Copiar**.
5. Abrí el pendrive (aparece a la izquierda, por ejemplo "USB" o "D:"), hacé clic derecho en un lugar vacío → **Pegar**.
6. Esperá a que termine (son unos 80 MB, tarda uno o dos minutos).

✅ **Tenés que ver:** en el pendrive, la carpeta `repo changuitas`.

> 🔒 Esa carpeta tiene adentro un archivo secreto (`server\.env`) con la contraseña de tu base de datos. **No le pases el pendrive a nadie** ni subas ese archivo a internet.

---

## PARTE 2 · En la OTRA computadora

### Paso 2 · Instalar Node.js (solo la primera vez en esa compu)

Node.js es el programa que hace funcionar el proyecto.

👉 **Hacé esto:**
1. Abrí el navegador y entrá a: **https://nodejs.org**
2. Tocá el botón verde grande que dice **LTS**.
3. Abrí el archivo que se descargó.
4. Tocá **Next** (Siguiente) en todas las pantallas, aceptá los términos, y al final **Install** (Instalar).
   - ⚠️ Si aparece una casilla que dice *"Automatically install the necessary tools"*, **dejala SIN marcar**.
5. Cuando termine, tocá **Finish**.

> 💡 Si la compu ya tiene Node.js instalado, igual podés hacer este paso: no rompe nada.

### Paso 3 · Pasar el proyecto a la compu

👉 **Hacé esto:**
1. Enchufá el pendrive.
2. Copiá la carpeta **`repo changuitas`** del pendrive al **Escritorio** de esa compu (clic derecho → Copiar, y en el Escritorio clic derecho → Pegar).

✅ **Tenés que ver:** la carpeta `repo changuitas` en el Escritorio.

> ¿Por qué no lo abro directo desde el pendrive? Porque desde el pendrive anda mucho más lento.

### Paso 4 · Prender el SERVIDOR (ventana negra 1)

👉 **Hacé esto:**
1. Abrí la carpeta `repo changuitas` del Escritorio.
2. Entrá a la carpeta **`server`**.
3. Hacé **un clic en la barra de arriba**, donde dice el nombre de la carpeta (la "dirección"). Se pone azul.
4. Borrá lo que dice, escribí **`cmd`** y apretá **Enter**.

✅ **Tenés que ver:** se abre una **ventana negra**. Esa es la "terminal".

👉 **Hacé esto:** hacé clic adentro de la ventana negra, pegá esto (clic derecho pega) y apretá **Enter**:

📋 **Copiá esto:**
```
npm install
```
Esperá a que termine (puede tardar uno o dos minutos y muestra muchas letras). Cuando vuelve a aparecer el cursor titilando, pegá esto y apretá **Enter**:

📋 **Copiá esto:**
```
npm run dev
```

✅ **Tenés que ver** algo así:
```
Servidor escuchando en http://localhost:3001
```

> ⚠️ **NO cierres esta ventana negra.** Si la cerrás, se apaga el servidor y la página deja de andar. Minimizala si molesta.

> ⚠️ **Nunca escribas `npm run db:crear`.** Ese comando **borra todos los datos** de la base.

### Paso 5 · Prender la PÁGINA WEB (ventana negra 2)

👉 **Hacé esto:**
1. Volvé a la carpeta `repo changuitas` del Escritorio.
2. Ahora entrá a la carpeta **`client`**.
3. Igual que antes: clic en la barra de arriba, escribí **`cmd`** y **Enter**.

✅ **Tenés que ver:** se abre **otra** ventana negra (ahora tenés dos).

👉 **Hacé esto:** pegá esto y apretá **Enter**:

📋 **Copiá esto:**
```
npm install
```
Cuando termine, pegá esto y **Enter**:

📋 **Copiá esto:**
```
npm run dev
```

✅ **Tenés que ver** algo así:
```
VITE  ready
➜  Local:   http://localhost:5173/
```

> ⚠️ **Esta ventana tampoco la cierres.** Las dos ventanas negras tienen que quedar abiertas mientras mostrás la página.

### Paso 6 · Abrir la página

👉 **Hacé esto:** abrí el navegador (Chrome, Edge, el que sea) y escribí arriba:

📋 **Copiá esto:**
```
http://localhost:5173
```

✅ **Tenés que ver:** la pantalla verde de Changuitas con "Una mano, a pocas cuadras."

Entrá con tu cuenta, o con un usuario de prueba:

| Email | Contraseña |
|---|---|
| lucia@ejemplo.com | changuitas123 |
| martin@ejemplo.com | changuitas123 |
| sofia@ejemplo.com | changuitas123 |
| diego@ejemplo.com | changuitas123 |

> 💡 La primera vez puede tardar unos segundos en cargar los datos. Es normal: esperá y recargá la página.

🎉 **¡Listo! Ya está funcionando.**

### Paso 7 · Apagar todo (cuando terminaste)

👉 **Hacé esto:** cerrá las dos ventanas negras con la **X**. Listo.

---

## La próxima vez, en la misma compu

Ya no hace falta instalar nada. Solo:
1. **Paso 4**, pero escribiendo únicamente `npm run dev` (sin el `npm install`).
2. **Paso 5**, igual: solo `npm run dev`.
3. **Paso 6**: abrir `http://localhost:5173`.

---

## Si algo sale mal

**"npm no se reconoce como un comando interno o externo"**
→ Node.js no se instaló bien, o la ventana negra se abrió antes de instalarlo. Cerrá la ventana negra, hacé de nuevo el **Paso 2** y después abrí una ventana negra nueva.

**En la página aparece "No se pudo conectar con el servidor"**
→ La ventana negra 1 (la del `server`) está cerrada o tiene un error en rojo. Cerrala y hacé de nuevo el **Paso 4**.

**La ventana negra 1 muestra un error que habla de la base de datos o de "DATABASE_URL"**
→ Falta el archivo secreto. Fijate que dentro de `repo changuitas\server` haya un archivo llamado **`.env`**. Si no está, copialo de nuevo desde tu compu (está en la misma carpeta). Si no tenés acceso a tu compu, mirá el **Plan B** de abajo.

**Dice "EADDRINUSE"**
→ Ya está prendido de antes. Cerrá **todas** las ventanas negras y empezá de nuevo desde el **Paso 4**.

**`npm install` tira error o se queda trabado**
→ Fijate que haya internet. Algunas redes de colegio bloquean descargas: probá conectar la compu a la **zona Wi‑Fi de tu celular** (el "hotspot") y repetí el paso.

**La página abre pero no carga datos (en la red del colegio)**
→ Puede que la red bloquee la conexión con la base de datos. Conectá la compu a la **zona Wi‑Fi de tu celular** y cerrá y volvé a hacer los **Pasos 4 y 5**.

---

## Plan B · Me olvidé el pendrive

El proyecto también está en internet, en GitHub. Lo único que **no** está ahí es el archivo secreto `.env`, porque tiene la contraseña.

1. Hacé el **Paso 2** (instalar Node.js).
2. Entrá a **https://github.com/TomasAbkiewicz/repo-changuitas**, tocá el botón verde **Code** → **Download ZIP**.
3. Abrí el ZIP descargado → **Extraer todo** → elegí el Escritorio. Entrá en las carpetas hasta ver `client` y `server`.
4. Armá el archivo secreto:
   1. Entrá a **https://neon.tech** con tu cuenta → abrí tu proyecto → botón **Connect** → copiá el texto largo que empieza con `postgresql://`.
   2. Entrá a la carpeta `server`, hacé clic derecho en un lugar vacío → **Nuevo** → **Documento de texto**.
   3. Abrilo y pegá estas tres líneas, cambiando lo de la primera por el texto que copiaste de Neon:
      ```
      DATABASE_URL=pegá-acá-el-texto-de-neon
      JWT_SECRET=changuitas-una-frase-larga-y-secreta
      PORT=3001
      ```
   4. Menú **Archivo** → **Guardar como**. Abajo, en "Tipo", elegí **Todos los archivos (\*.\*)**. En "Nombre" escribí **`.env`** y tocá **Guardar**.
5. Entrá a la carpeta `client`, buscá el archivo **`.env.example`**, copialo y pegalo en la misma carpeta. Renombrá la copia a **`.env`**. Si Windows pregunta si estás seguro, decí **Sí**.
6. Seguí desde el **Paso 4**.

---

## Extra · Abrir la página desde un celular

> 💡 Con el deploy ([DEPLOY.md](DEPLOY.md)) esto ya no hace falta: el link de Vercel se abre directo en el celular. Esto es solo para el plan B, sin internet.

Solo si querés mostrarla en un celular. La compu tiene que estar con los **Pasos 4 y 5** funcionando, y el celular conectado **al mismo Wi‑Fi** que la compu.

**1. Averiguar el "número" de la compu en la red**
- Abrí una ventana negra nueva (en cualquier carpeta: clic en la barra de arriba, `cmd`, Enter).
- 📋 Pegá esto y **Enter**:
  ```
  ipconfig
  ```
- Buscá la línea que dice **Dirección IPv4**. Al lado hay un número parecido a **`192.168.1.24`**. Anotalo: en los pasos de abajo, donde dice `TU-NÚMERO`, va ese número.

**2. Avisarle a la página dónde está el servidor**
- Entrá a la carpeta `client` y abrí el archivo **`.env`** con el **Bloc de notas** (clic derecho → Abrir con → Bloc de notas).
- Vas a ver: `VITE_API_URL=http://localhost:3001`. Cambiá **`localhost`** por **`TU-NÚMERO`**. Ejemplo:
  ```
  VITE_API_URL=http://192.168.1.24:3001
  ```
- Guardá (Ctrl + G o Archivo → Guardar).

**3. Avisarle al servidor que deje entrar al celular**
- Entrá a la carpeta `server` y abrí el archivo **`.env`** con el **Bloc de notas**.
- Al final, agregá esta línea (o, si ya hay una que empieza con `CORS_ORIGIN=`, reemplazala), con tu número:
  ```
  CORS_ORIGIN=http://localhost:5173,http://TU-NÚMERO:5173
  ```
  Ejemplo: `CORS_ORIGIN=http://localhost:5173,http://192.168.1.24:5173`
- Guardá.
- Cerrá la ventana negra 1 (la del `server`) y volvé a hacer el **Paso 4** (solo `npm run dev`).

> ¿Por qué? Por seguridad, el servidor solo responde a las páginas que están en esa lista. Desde el celular la página tiene otra dirección (la del número), así que hay que agregarla.

**4. Prender la página "abierta al celular"**
- Cerrá la ventana negra 2 (la del `client`) y volvé a hacer el **Paso 5**, pero en vez de `npm run dev` pegá esto:
  ```
  npm run dev -- --host
  ```
- ✅ Ahora tiene que aparecer también una línea **`Network: http://TU-NÚMERO:5173/`**.
- Si Windows muestra un cartel del **Firewall** preguntando por "Node.js", **marcá todas las casillas** y tocá **Permitir acceso**.

**5. Abrirla en el celular**
- En el navegador del celular escribí: **`http://TU-NÚMERO:5173`** (ejemplo: `http://192.168.1.24:5173`).

**6. Al terminar, dejalo como estaba**
- Volvé a abrir `client\.env` y poné de nuevo `localhost`:
  ```
  VITE_API_URL=http://localhost:3001
  ```
- En `server\.env`, la línea `CORS_ORIGIN` podés dejarla: no molesta.

> ¿El celular no abre la página? En la compu andá a **Configuración → Red e Internet → Wi‑Fi** → tu red → elegí **Red privada**, y repetí el punto 4. Si sigue sin andar, la red no deja que los dispositivos se vean: usá la **zona Wi‑Fi del celular** para conectar la compu, y abrí la página en ese mismo celular.
