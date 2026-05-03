const express = require('express');
const router = express.Router();
const { obtenerModuloActual } = require('../controllers/monitorController');

router.get('/modulo-actual/:grupoId', obtenerModuloActual);

module.exports = router;
