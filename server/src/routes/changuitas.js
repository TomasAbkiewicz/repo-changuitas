const express = require('express');
const verificarToken = require('../middlewares/auth');
const {
  listarChanguitas, publicarChanguita, obtenerChanguita, cambiarEstado, obtenerContacto,
} = require('../controllers/changuitas');
const { postularme, listarPostulantes, elegirAyudante } = require('../controllers/postulaciones');
const { calificar } = require('../controllers/calificaciones');

const router = express.Router();

// Todas las rutas de changas necesitan token
router.use(verificarToken);

router.get('/', listarChanguitas);
router.post('/', publicarChanguita);
router.get('/:id', obtenerChanguita);
router.patch('/:id/estado', cambiarEstado);

// Teléfono de la otra parte (solo dueño y ayudante elegido)
router.get('/:id/contacto', obtenerContacto);

// Postulaciones de una changa
router.post('/:id/postulaciones', postularme);
router.get('/:id/postulaciones', listarPostulantes);
router.post('/:id/asignacion', elegirAyudante);

// Calificar a la otra parte
router.post('/:id/calificaciones', calificar);

module.exports = router;
