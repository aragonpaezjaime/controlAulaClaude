const express = require('express');
const router = express.Router();
const analiticasController = require('../controllers/analiticasController');

// GET /api/analiticas - Datos agregados para dashboard
router.get('/', analiticasController.obtenerAnaliticas);

module.exports = router;
