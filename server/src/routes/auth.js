const express = require('express');
const { registrar, iniciarSesion } = require('../controllers/auth');

const router = express.Router();

// Rutas públicas: todavía no hay token
router.post('/registro', registrar);
router.post('/login', iniciarSesion);

module.exports = router;
