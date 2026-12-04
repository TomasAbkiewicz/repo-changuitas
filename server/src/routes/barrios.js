const express = require('express');
const { listarBarrios } = require('../controllers/barrios');

const router = express.Router();

router.get('/', listarBarrios);

module.exports = router;
