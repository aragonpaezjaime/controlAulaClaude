const express = require('express');
const router = express.Router();

const {
  iniciarSalida,
  registrarRegreso,
  obtenerSalidasActivas,
  obtenerHistorial,
  marcarAlerta,
  obtenerInforme,
  migrarEstado,
  cerrarSalidasGrupo
} = require('../controllers/salidaController');

// POST /api/salidas/iniciar — Registrar nueva salida
router.post('/iniciar', iniciarSalida);

// PUT /api/salidas/:id/regresar — Registrar regreso
router.put('/:id/regresar', registrarRegreso);

// GET /api/salidas/activas/:grupoId — Salidas activas del grupo
router.get('/activas/:grupoId', obtenerSalidasActivas);

// GET /api/salidas/historial/:alumnoId — Historial de salidas
router.get('/historial/:alumnoId', obtenerHistorial);

// GET /api/salidas/informe/:grupoId — Informe de salidas del grupo
router.get('/informe/:grupoId', obtenerInforme);

// PUT /api/salidas/:id/alerta — Marcar alerta enviada
router.put('/:id/alerta', marcarAlerta);

// POST /api/salidas/migrar-estado — Migrar datos viejos al nuevo campo estado
router.post('/migrar-estado', migrarEstado);

// POST /api/salidas/cerrar-grupo/:grupoId — Cerrar salidas activas al finalizar clase
router.post('/cerrar-grupo/:grupoId', cerrarSalidasGrupo);

module.exports = router;
