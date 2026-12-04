const express = require('express');
const verificarToken = require('../middlewares/auth');
const { retirarPostulacion } = require('../controllers/postulaciones');

const router = express.Router();

router.use(verificarToken);

// Retirar mi postulación
router.delete('/:id', retirarPostulacion);

module.exports = router;
