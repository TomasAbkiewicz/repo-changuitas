const express = require('express');
const { listarCategorias } = require('../controllers/categorias');

const router = express.Router();

router.get('/', listarCategorias);

module.exports = router;
