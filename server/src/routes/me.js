const express = require('express');
const verificarToken = require('../middlewares/auth');
const { obtenerMisDatos, actualizarMisDatos, listarMisChanguitas } = require('../controllers/me');

const router = express.Router();

// Todas las rutas de /me necesitan token
router.use(verificarToken);

router.get('/', obtenerMisDatos);
router.put('/', actualizarMisDatos);
router.get('/changuitas', listarMisChanguitas);

module.exports = router;
