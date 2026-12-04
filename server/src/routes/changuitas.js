const express = require('express');
const verificarToken = require('../middlewares/auth');
const { listarChanguitas, publicarChanguita, obtenerChanguita } = require('../controllers/changuitas');
const { postularme, listarPostulantes, elegirAyudante } = require('../controllers/postulaciones');

const router = express.Router();

// Todas las rutas de changas necesitan token
router.use(verificarToken);

router.get('/', listarChanguitas);
router.post('/', publicarChanguita);
router.get('/:id', obtenerChanguita);

// Postulaciones de una changa
router.post('/:id/postulaciones', postularme);
router.get('/:id/postulaciones', listarPostulantes);
router.post('/:id/asignacion', elegirAyudante);

module.exports = router;
