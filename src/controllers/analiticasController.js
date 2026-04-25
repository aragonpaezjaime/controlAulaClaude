const mongoose = require('mongoose');
const Grupo = require('../models/Grupo');
const Alumno = require('../models/Alumno');
const Asistencia = require('../models/Asistencia');
const { EventoSalida, EventoDisciplinario, EventoActividad } = require('../models/Evento');
const Actividad = require('../models/Actividad');

// GET /api/analiticas
// Devuelve todos los datos agregados para el dashboard de analíticas
exports.obtenerAnaliticas = async (req, res) => {
  try {
    // Obtener grupos activos (excluir pruebas)
    const grupos = await Grupo.find({
      activo: true,
      grupo: { $nin: ['PRUEBA', 'PRUEBA2'] }
    }).lean();

    const grupoIds = grupos.map(g => g._id);
    const grupoMap = {};
    grupos.forEach(g => {
      grupoMap[g._id.toString()] = `${g.grado}°${g.grupo} ${g.materia}`;
    });

    // ========== ASISTENCIA POR GRUPO ==========
    const asistenciaPorGrupo = await Asistencia.aggregate([
      { $match: { grupo: { $in: grupoIds } } },
      { $group: {
        _id: '$grupo',
        total: { $sum: 1 },
        presentes: { $sum: { $cond: [{ $eq: ['$estado', 'presente'] }, 1, 0] } },
        ausentes: { $sum: { $cond: [{ $eq: ['$estado', 'ausente'] }, 1, 0] } },
        retardos: { $sum: { $cond: [{ $eq: ['$estado', 'retardo'] }, 1, 0] } },
        justificados: { $sum: { $cond: [{ $eq: ['$estado', 'justificado'] }, 1, 0] } }
      }}
    ]);

    const asistenciaGrupos = asistenciaPorGrupo.map(a => ({
      grupoId: a._id,
      grupo: grupoMap[a._id.toString()] || 'Desconocido',
      total: a.total,
      presentes: a.presentes,
      ausentes: a.ausentes,
      retardos: a.retardos,
      justificados: a.justificados,
      pctAsistencia: a.total > 0 ? Math.round((a.presentes / a.total) * 1000) / 10 : 0
    })).sort((a, b) => b.pctAsistencia - a.pctAsistencia);

    // ========== SALIDAS POR GRUPO ==========
    const salidasPorGrupo = await EventoSalida.aggregate([
      { $lookup: { from: 'alumnos', localField: 'alumno', foreignField: '_id', as: 'al' } },
      { $unwind: '$al' },
      { $match: { 'al.grupo': { $in: grupoIds } } },
      { $group: {
        _id: '$al.grupo',
        totalSalidas: { $sum: 1 },
        promDuracion: { $avg: '$duracionMinutos' },
        bano: { $sum: { $cond: [{ $eq: ['$tipoSalida', 'baño'] }, 1, 0] } },
        agua: { $sum: { $cond: [{ $eq: ['$tipoSalida', 'agua'] }, 1, 0] } },
        enfermeria: { $sum: { $cond: [{ $eq: ['$tipoSalida', 'enfermería'] }, 1, 0] } }
      }},
      { $sort: { totalSalidas: -1 } }
    ]);

    const salidasGrupos = salidasPorGrupo.map(s => ({
      grupoId: s._id,
      grupo: grupoMap[s._id.toString()] || 'Desconocido',
      totalSalidas: s.totalSalidas,
      promDuracion: s.promDuracion ? Math.round(s.promDuracion * 10) / 10 : 0,
      bano: s.bano,
      agua: s.agua,
      enfermeria: s.enfermeria
    }));

    // ========== SALIDAS POR TIPO (GLOBAL) ==========
    const salidasPorTipo = await EventoSalida.aggregate([
      { $group: { _id: '$tipoSalida', count: { $sum: 1 } } }
    ]);

    // ========== SALIDAS POR DIA DE SEMANA ==========
    const salidasPorDia = await EventoSalida.aggregate([
      { $group: { _id: { $dayOfWeek: '$fecha' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    const diasNombre = { 1: 'Dom', 2: 'Lun', 3: 'Mar', 4: 'Mié', 5: 'Jue', 6: 'Vie', 7: 'Sáb' };
    const salidasDia = salidasPorDia.map(s => ({
      dia: diasNombre[s._id] || s._id,
      diaNum: s._id,
      count: s.count
    }));

    // ========== SALIDAS POR SEMANA (TENDENCIA) ==========
    const salidasPorSemana = await EventoSalida.aggregate([
      { $group: {
        _id: { $dateToString: { format: '%Y-W%V', date: '$fecha' } },
        count: { $sum: 1 },
        fechaMin: { $min: '$fecha' }
      }},
      { $sort: { _id: 1 } }
    ]);

    const salidasSemana = salidasPorSemana.map(s => ({
      semana: s._id,
      count: s.count,
      fechaInicio: s.fechaMin
    }));

    // ========== TOP 10 ALUMNOS CON MAS SALIDAS ==========
    const topSalidas = await EventoSalida.aggregate([
      { $group: { _id: '$alumno', count: { $sum: 1 }, promDuracion: { $avg: '$duracionMinutos' } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'alumnos', localField: '_id', foreignField: '_id', as: 'al' } },
      { $unwind: '$al' },
      { $lookup: { from: 'grupos', localField: 'al.grupo', foreignField: '_id', as: 'gr' } },
      { $unwind: '$gr' }
    ]);

    const topSalidasAlumnos = topSalidas.map(s => ({
      nombre: `${s.al.nombre} ${s.al.apellidos}`,
      grupo: `${s.gr.grado}°${s.gr.grupo}`,
      count: s.count,
      promDuracion: s.promDuracion ? Math.round(s.promDuracion * 10) / 10 : 0
    }));

    // ========== TOP 10 ALUMNOS CON MAS AUSENCIAS ==========
    const topAusencias = await Asistencia.aggregate([
      { $match: { estado: 'ausente', grupo: { $in: grupoIds } } },
      { $group: { _id: '$alumno', ausencias: { $sum: 1 } } },
      { $sort: { ausencias: -1 } },
      { $limit: 10 },
      { $lookup: { from: 'alumnos', localField: '_id', foreignField: '_id', as: 'al' } },
      { $unwind: '$al' },
      { $lookup: { from: 'grupos', localField: 'al.grupo', foreignField: '_id', as: 'gr' } },
      { $unwind: '$gr' }
    ]);

    const topAusenciasAlumnos = topAusencias.map(a => ({
      nombre: `${a.al.nombre} ${a.al.apellidos}`,
      grupo: `${a.gr.grado}°${a.gr.grupo}`,
      ausencias: a.ausencias
    }));

    // ========== XP POR GRUPO ==========
    const xpPorGrupo = await Alumno.aggregate([
      { $match: { activo: true, grupo: { $in: grupoIds } } },
      { $group: {
        _id: '$grupo',
        promXP: { $avg: '$xp' },
        promHP: { $avg: '$salud' },
        minXP: { $min: '$xp' },
        maxXP: { $max: '$xp' },
        totalAlumnos: { $sum: 1 }
      }},
      { $sort: { promXP: -1 } }
    ]);

    const xpGrupos = xpPorGrupo.map(x => ({
      grupoId: x._id,
      grupo: grupoMap[x._id.toString()] || 'Desconocido',
      promXP: Math.round(x.promXP),
      promHP: Math.round(x.promHP),
      minXP: x.minXP,
      maxXP: x.maxXP,
      totalAlumnos: x.totalAlumnos
    }));

    // ========== DURACION PROMEDIO DE SALIDAS POR GRUPO ==========
    const duracionGrupos = salidasGrupos.map(s => ({
      grupo: s.grupo,
      promDuracion: s.promDuracion
    })).sort((a, b) => b.promDuracion - a.promDuracion);

    // ========== DISCIPLINARIOS ==========
    const disciplinarios = await EventoDisciplinario.aggregate([
      { $group: { _id: '$tipoDisciplina', count: { $sum: 1 }, totalPuntos: { $sum: '$puntosDescontados' } } }
    ]);

    // ========== RESUMEN GENERAL ==========
    const totalAlumnos = await Alumno.countDocuments({ activo: true, grupo: { $in: grupoIds } });
    const totalSalidas = await EventoSalida.countDocuments();
    const totalAsistencias = await Asistencia.countDocuments({ grupo: { $in: grupoIds } });
    const totalActividades = await Actividad.countDocuments();

    res.json({
      success: true,
      datos: {
        resumen: {
          totalGrupos: grupos.length,
          totalAlumnos,
          totalSalidas,
          totalAsistencias,
          totalActividades,
          totalDisciplinarios: disciplinarios.reduce((sum, d) => sum + d.count, 0)
        },
        asistenciaGrupos,
        salidasGrupos,
        salidasPorTipo: salidasPorTipo.map(s => ({ tipo: s._id, count: s.count })),
        salidasDia,
        salidasSemana,
        topSalidasAlumnos,
        topAusenciasAlumnos,
        xpGrupos,
        duracionGrupos,
        disciplinarios: disciplinarios.map(d => ({ tipo: d._id, count: d.count, totalPuntos: d.totalPuntos }))
      }
    });

  } catch (error) {
    console.error('Error en analíticas:', error);
    res.status(500).json({ success: false, mensaje: 'Error al obtener analíticas', error: error.message });
  }
};
