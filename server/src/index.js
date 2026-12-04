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
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/errores');

const app = express();

// Permite que el front (que corre en otro puerto) le pida datos a la API
app.use(cors());
// Convierte el body JSON de los pedidos en un objeto (req.body)
app.use(express.json());

// Rutas públicas (no necesitan token)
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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
