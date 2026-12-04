const express = require('express');
const verificarToken = require('../middlewares/auth');
const { obtenerMisDatos } = require('../controllers/me');

const router = express.Router();

// Todas las rutas de /me necesitan token
router.use(verificarToken);

router.get('/', obtenerMisDatos);

module.exports = router;
