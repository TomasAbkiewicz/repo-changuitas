const express = require('express');
const verificarToken = require('../middlewares/auth');
const { obtenerPerfil } = require('../controllers/usuarios');

const router = express.Router();

router.use(verificarToken);

// Perfil público de un vecino
router.get('/:id', obtenerPerfil);

module.exports = router;
