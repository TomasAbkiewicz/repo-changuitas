const express = require('express');
const { verSalud } = require('../controllers/salud');

const router = express.Router();

router.get('/', verSalud);

module.exports = router;
