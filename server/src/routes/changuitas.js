const express = require('express');
const verificarToken = require('../middlewares/auth');
const { listarChanguitas, publicarChanguita, obtenerChanguita } = require('../controllers/changuitas');

const router = express.Router();

// Todas las rutas de changas necesitan token
router.use(verificarToken);

router.get('/', listarChanguitas);
router.post('/', publicarChanguita);
router.get('/:id', obtenerChanguita);

module.exports = router;
