// Punto de entrada del servidor: configura Express y arranca a escuchar.
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const rutasAuth = require('./routes/auth');
const rutasBarrios = require('./routes/barrios');
const rutasCategorias = require('./routes/categorias');
const rutasChanguitas = require('./routes/changuitas');
const rutasPostulaciones = require('./routes/postulaciones');
const rutasUsuarios = require('./routes/usuarios');
const rutasMe = require('./routes/me');
const rutasSalud = require('./routes/salud');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');

const app = express();

// CORS: qué páginas web pueden pedirle datos a esta API desde el navegador.
// Se configuran en la variable CORS_ORIGIN, separadas por comas. Ejemplo:
//   CORS_ORIGIN=https://changuitas.vercel.app,http://localhost:5173
// Si no está definida, solo se permite el front local (http://localhost:5173).
// A cada una le sacamos los espacios y la "/" del final, porque el navegador
// manda el origen sin barra (https://changuitas.vercel.app).
const textoOrigenes = process.env.CORS_ORIGIN || 'http://localhost:5173';
const origenesPermitidos = textoOrigenes
  .split(',')
  .map((origen) => origen.trim().replace(/\/$/, ''))
  .filter((origen) => origen !== '');
app.use(cors({ origin: origenesPermitidos }));
// Convierte el body JSON de los pedidos en un objeto (req.body)
app.use(express.json());

// Rutas públicas (no necesitan token)
app.use('/salud', rutasSalud);
app.use('/auth', rutasAuth);
app.use('/barrios', rutasBarrios);
app.use('/categorias', rutasCategorias);

// Rutas que necesitan token (el middleware auth está dentro de cada archivo de rutas)
app.use('/changuitas', rutasChanguitas);
app.use('/postulaciones', rutasPostulaciones);
app.use('/usuarios', rutasUsuarios);
app.use('/me', rutasMe);

// Si ninguna ruta coincidió → 404
app.use(rutaNoEncontrada);
// Manejador central de errores (siempre va al final).
// En Express 5, si una función async falla, el error llega acá solo.
app.use(manejarErrores);

// En Render el puerto lo elige Render y lo pasa en la variable PORT.
// En la compu no viene, entonces usamos el 3001.
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
  console.log(`Orígenes permitidos (CORS): ${origenesPermitidos.join(', ')}`);
});
