const { EventoSalida } = require('../models/Evento');
const Alumno = require('../models/Alumno');

// Umbral en minutos para marcar como no_regreso (2 horas)
const UMBRAL_NO_REGRESO_MIN = 120;

/**
 * Cierre automático (lazy): marca como no_regreso las salidas activas
 * que superaron el umbral de 2 horas.
 * Se ejecuta antes de consultar salidas activas.
 */
async function cerrarSalidasVencidas() {
  const umbral = new Date(Date.now() - UMBRAL_NO_REGRESO_MIN * 60000);

  const resultado = await EventoSalida.updateMany(
    {
      estado: 'activa',
      horaRegreso: null,
      horaSalida: { $lt: umbral }
    },
    {
      $set: {
        estado: 'no_regreso',
        duracionMinutos: null
      }
    }
  );

  if (resultado.modifiedCount > 0) {
    console.log(`⚠️ ${resultado.modifiedCount} salida(s) marcada(s) como no_regreso (>2h)`);
  }

  return resultado.modifiedCount;
}

/**
 * Iniciar una salida del aula
 * POST /api/salidas/iniciar
 * Body: { alumnoId, tipoSalida, descripcion?, registradoPor? }
 */
exports.iniciarSalida = async (req, res) => {
  try {
    const { alumnoId, tipoSalida, descripcion, registradoPor } = req.body;

    if (!alumnoId || !tipoSalida) {
      return res.status(400).json({
        success: false,
        mensaje: 'alumnoId y tipoSalida son obligatorios'
      });
    }

    const alumno = await Alumno.findById(alumnoId);
    if (!alumno) {
      return res.status(404).json({
        success: false,
        mensaje: 'Alumno no encontrado'
      });
    }

    // Verificar que no tenga una salida activa
    const salidaActiva = await EventoSalida.findOne({
      alumno: alumnoId,
      estado: 'activa'
    });

    if (salidaActiva) {
      return res.status(400).json({
        success: false,
        mensaje: 'El alumno ya tiene una salida activa'
      });
    }

    const salida = new EventoSalida({
      alumno: alumnoId,
      tipoSalida,
      horaSalida: new Date(),
      estado: 'activa',
      descripcion: descripcion || undefined,
      registradoPor: registradoPor || 'manual'
    });

    await salida.save();

    res.status(201).json({
      success: true,
      salidaId: salida._id,
      alumno: {
        nombre: alumno.nombreCompleto,
        numeroLista: alumno.numeroLista
      },
      horaInicio: salida.horaSalida
    });

  } catch (error) {
    console.error('Error al iniciar salida:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error al registrar la salida',
      error: error.message
    });
  }
};

/**
 * Registrar regreso de una salida
 * PUT /api/salidas/:id/regresar
 */
exports.registrarRegreso = async (req, res) => {
  try {
    const { id } = req.params;

    const salida = await EventoSalida.findById(id);
    if (!salida) {
      return res.status(404).json({
        success: false,
        mensaje: 'Salida no encontrada'
      });
    }

    if (salida.estado !== 'activa') {
      return res.status(400).json({
        success: false,
        mensaje: `No se puede registrar regreso: la salida está en estado "${salida.estado}"`
      });
    }

    salida.horaRegreso = new Date();
    salida.duracionMinutos = Math.round((salida.horaRegreso - salida.horaSalida) / 60000);
    salida.estado = 'completada';
    await salida.save();

    res.json({
      success: true,
      duracionMinutos: salida.duracionMinutos,
      horaRegreso: salida.horaRegreso
    });

  } catch (error) {
    console.error('Error al registrar regreso:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error al registrar el regreso',
      error: error.message
    });
  }
};

/**
 * Obtener salidas activas de un grupo (con cierre automático de vencidas)
 * GET /api/salidas/activas/:grupoId
 */
exports.obtenerSalidasActivas = async (req, res) => {
  try {
    const { grupoId } = req.params;

    // Cierre automático lazy: cerrar salidas >2h
    await cerrarSalidasVencidas();

    // Obtener alumnos del grupo
    const alumnosDelGrupo = await Alumno.find({ grupo: grupoId, activo: true }).select('_id');
    const alumnoIds = alumnosDelGrupo.map(a => a._id);

    // Buscar salidas activas
    const salidas = await EventoSalida.find({
      alumno: { $in: alumnoIds },
      estado: 'activa'
    })
      .populate('alumno', 'nombre apellidos')
      .sort({ horaSalida: 1 })
      .lean();

    const ahora = new Date();
    const salidasConTiempo = salidas.map(salida => ({
      id: salida._id,
      alumno: {
        id: salida.alumno._id,
        nombre: `${salida.alumno.nombre} ${salida.alumno.apellidos}`
      },
      tipoSalida: salida.tipoSalida,
      horaSalida: salida.horaSalida,
      minutosTranscurridos: Math.round((ahora - new Date(salida.horaSalida)) / 60000),
      alertaEnviada: salida.alertaEnviada
    }));

    res.json({
      success: true,
      cantidad: salidasConTiempo.length,
      data: salidasConTiempo
    });

  } catch (error) {
    console.error('Error al obtener salidas activas:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error al obtener salidas activas',
      error: error.message
    });
  }
};

/**
 * Historial de salidas de un alumno
 * GET /api/salidas/historial/:alumnoId?limite=10
 */
exports.obtenerHistorial = async (req, res) => {
  try {
    const { alumnoId } = req.params;
    const limite = parseInt(req.query.limite) || 10;

    const salidas = await EventoSalida.find({ alumno: alumnoId })
      .sort({ fecha: -1 })
      .limit(limite)
      .lean();

    res.json({
      success: true,
      cantidad: salidas.length,
      data: salidas.map(s => ({
        id: s._id,
        tipoSalida: s.tipoSalida,
        horaSalida: s.horaSalida,
        horaRegreso: s.horaRegreso,
        duracionMinutos: s.duracionMinutos,
        estado: s.estado || (s.horaRegreso ? 'completada' : 'no_regreso'),
        fecha: s.fecha
      }))
    });

  } catch (error) {
    console.error('Error al obtener historial de salidas:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error al obtener el historial',
      error: error.message
    });
  }
};

/**
 * Marcar alerta enviada
 * PUT /api/salidas/:id/alerta
 */
exports.marcarAlerta = async (req, res) => {
  try {
    const { id } = req.params;

    const salida = await EventoSalida.findByIdAndUpdate(
      id,
      { alertaEnviada: true },
      { new: true }
    );

    if (!salida) {
      return res.status(404).json({
        success: false,
        mensaje: 'Salida no encontrada'
      });
    }

    res.json({ success: true });

  } catch (error) {
    res.status(500).json({
      success: false,
      mensaje: 'Error al marcar alerta',
      error: error.message
    });
  }
};

/**
 * Informe de salidas por grupo
 * GET /api/salidas/informe/:grupoId?desde=YYYY-MM-DD&hasta=YYYY-MM-DD
 */
exports.obtenerInforme = async (req, res) => {
  try {
    const { grupoId } = req.params;
    const { desde, hasta } = req.query;

    // Cierre automático antes de generar informe
    await cerrarSalidasVencidas();

    // Obtener alumnos del grupo
    const alumnosDelGrupo = await Alumno.find({ grupo: grupoId, activo: true })
      .select('_id nombre apellidos')
      .sort({ apellidos: 1, nombre: 1 })
      .lean();
    const alumnoIds = alumnosDelGrupo.map(a => a._id);

    // Filtro de fechas
    const filtroFecha = {};
    if (desde) filtroFecha.$gte = new Date(desde);
    if (hasta) {
      const fechaHasta = new Date(hasta);
      fechaHasta.setDate(fechaHasta.getDate() + 1);
      filtroFecha.$lt = fechaHasta;
    }

    const filtro = { alumno: { $in: alumnoIds } };
    if (Object.keys(filtroFecha).length > 0) {
      filtro.fecha = filtroFecha;
    }

    // Obtener todas las salidas del grupo en el periodo
    const salidas = await EventoSalida.find(filtro).lean();

    // Agregar por alumno
    const porAlumno = {};
    alumnosDelGrupo.forEach(a => {
      porAlumno[a._id.toString()] = {
        alumno: {
          id: a._id,
          nombre: `${a.nombre} ${a.apellidos}`
        },
        totalSalidas: 0,
        completadas: 0,
        noRegreso: 0,
        activas: 0,
        duracionPromedio: null,
        porTipo: { 'baño': 0, 'enfermería': 0, 'agua': 0, 'otros': 0 },
        duraciones: []
      };
    });

    salidas.forEach(s => {
      const key = s.alumno.toString();
      if (!porAlumno[key]) return;

      const info = porAlumno[key];
      info.totalSalidas++;

      const estado = s.estado || (s.horaRegreso ? 'completada' : 'no_regreso');
      if (estado === 'completada') info.completadas++;
      else if (estado === 'no_regreso') info.noRegreso++;
      else if (estado === 'activa') info.activas++;

      if (s.tipoSalida && info.porTipo[s.tipoSalida] !== undefined) {
        info.porTipo[s.tipoSalida]++;
      }

      if (s.duracionMinutos) {
        info.duraciones.push(s.duracionMinutos);
      }
    });

    // Calcular promedios y totales, construir resultado
    const informe = Object.values(porAlumno).map(info => {
      const suma = info.duraciones.reduce((a, b) => a + b, 0);
      info.duracionTotal = suma;
      if (info.duraciones.length > 0) {
        info.duracionPromedio = Math.round(suma / info.duraciones.length);
      }
      delete info.duraciones;
      return info;
    });

    // Alumnos con no_regreso (ordenados por cantidad desc)
    const alumnosNoRegreso = informe
      .filter(i => i.noRegreso > 0)
      .sort((a, b) => b.noRegreso - a.noRegreso);

    // Totales globales
    const totales = {
      totalSalidas: salidas.length,
      completadas: salidas.filter(s => (s.estado || (s.horaRegreso ? 'completada' : 'no_regreso')) === 'completada').length,
      noRegreso: salidas.filter(s => (s.estado || (s.horaRegreso ? 'completada' : 'no_regreso')) === 'no_regreso').length,
      activas: salidas.filter(s => s.estado === 'activa').length
    };

    res.json({
      success: true,
      periodo: {
        desde: desde || 'inicio',
        hasta: hasta || 'hoy'
      },
      totales,
      alumnosConNoRegreso: alumnosNoRegreso.length,
      alertas: alumnosNoRegreso,
      informe
    });

  } catch (error) {
    console.error('Error al generar informe de salidas:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error al generar el informe',
      error: error.message
    });
  }
};

/**
 * Migración: marcar salidas viejas sin horaRegreso como no_regreso
 * POST /api/salidas/migrar-estado
 */
exports.migrarEstado = async (req, res) => {
  try {
    // Marcar salidas sin horaRegreso y sin estado como no_regreso
    const sinRegreso = await EventoSalida.updateMany(
      {
        horaRegreso: null,
        $or: [
          { estado: { $exists: false } },
          { estado: null }
        ]
      },
      { $set: { estado: 'no_regreso' } }
    );

    // Marcar salidas con horaRegreso y sin estado como completada
    const conRegreso = await EventoSalida.updateMany(
      {
        horaRegreso: { $ne: null },
        $or: [
          { estado: { $exists: false } },
          { estado: null }
        ]
      },
      { $set: { estado: 'completada' } }
    );

    res.json({
      success: true,
      mensaje: 'Migración completada',
      resultados: {
        marcadasNoRegreso: sinRegreso.modifiedCount,
        marcadasCompletada: conRegreso.modifiedCount
      }
    });

  } catch (error) {
    console.error('Error en migración:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error en la migración',
      error: error.message
    });
  }
};

/**
 * Cerrar todas las salidas activas de un grupo como no_regreso
 * POST /api/salidas/cerrar-grupo/:grupoId
 * Se usa al finalizar clase para detener timers pendientes
 */
exports.cerrarSalidasGrupo = async (req, res) => {
  try {
    const { grupoId } = req.params;

    // Obtener alumnos del grupo
    const alumnos = await Alumno.find({ grupo: grupoId, activo: true }).select('_id');
    const alumnoIds = alumnos.map(a => a._id);

    // Marcar todas las salidas activas del grupo como no_regreso
    const resultado = await EventoSalida.updateMany(
      {
        alumno: { $in: alumnoIds },
        estado: 'activa'
      },
      {
        $set: {
          estado: 'no_regreso',
          duracionMinutos: null
        }
      }
    );

    console.log(`🔒 Clase finalizada: ${resultado.modifiedCount} salida(s) cerrada(s) como no_regreso`);

    res.json({
      success: true,
      mensaje: `${resultado.modifiedCount} salida(s) cerrada(s)`,
      cerradas: resultado.modifiedCount
    });

  } catch (error) {
    console.error('Error al cerrar salidas del grupo:', error);
    res.status(500).json({
      success: false,
      mensaje: 'Error al cerrar salidas',
      error: error.message
    });
  }
};
