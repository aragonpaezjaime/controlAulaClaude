const Alumno = require('../models/Alumno');
const Actividad = require('../models/Actividad');
const { EventoActividad } = require('../models/Evento');
const { calcularXP } = require('./actividadController');
const fs = require('fs');
const csv = require('csv-parser');

/**
 * Importar puntos XP desde archivo CSV de Plickers
 * POST /api/importar/plickers
 *
 * Crea una Actividad formal y calificaciones por alumno,
 * integrándose con el sistema de actividades existente.
 * Las calificaciones se pueden editar después como cualquier otra actividad.
 */
exports.importarPlickers = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                mensaje: 'No se proporcionó ningún archivo CSV'
            });
        }

        const puntosTotales = parseInt(req.body.puntosTotales, 10);
        if (!puntosTotales || isNaN(puntosTotales) || puntosTotales <= 0) {
            return res.status(400).json({
                success: false,
                mensaje: 'Debes especificar cuántos puntos vale la actividad'
            });
        }

        const grupoId = req.body.grupoId;
        if (!grupoId) {
            return res.status(400).json({
                success: false,
                mensaje: 'Se requiere el ID del grupo'
            });
        }

        const comentario = req.body.comentario ? req.body.comentario.trim() : null;
        const fechaHoy = new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const tituloActividad = comentario ? `Plickers - ${comentario}` : `Plickers ${fechaHoy}`;

        console.log(`📊 Importando Plickers - Actividad: "${tituloActividad}" (${puntosTotales} pts)`);

        const filePath = req.file.path;
        const resultados = {
            procesados: 0,
            actualizados: 0,
            errores: 0,
            noEncontrados: [],
            detalles: [],
            puntosTotales: puntosTotales,
            actividadTitulo: tituloActividad
        };

        const rows = [];

        // Leer el archivo CSV
        await new Promise((resolve, reject) => {
            fs.createReadStream(filePath, { encoding: 'utf8' })
                .pipe(csv({
                    skipLines: 6,
                    headers: false,
                    mapHeaders: ({ index }) => index.toString()
                }))
                .on('data', (row) => {
                    rows.push(row);
                })
                .on('end', resolve)
                .on('error', reject);
        });

        console.log(`📊 Total de filas leídas: ${rows.length}`);

        // Crear la Actividad formal
        const actividad = await Actividad.create({
            titulo: tituloActividad,
            descripcion: `Importación automática desde Plickers.${comentario ? ' ' + comentario : ''}`,
            grupo: grupoId,
            puntosMaximos: puntosTotales,
            fecha: new Date()
        });

        console.log(`✅ Actividad creada: ${actividad._id} - "${tituloActividad}"`);
        resultados.actividadId = actividad._id;

        // Normalizar texto para búsqueda (quitar acentos y convertir a minúsculas)
        const normalizarTexto = (texto) => {
            return texto
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');
        };

        // Cargar alumnos del grupo una sola vez
        const alumnosGrupo = await Alumno.find({ grupo: grupoId });
        const mapaAlumnos = new Map();
        for (const alumno of alumnosGrupo) {
            mapaAlumnos.set(normalizarTexto(alumno.nombreCompleto), alumno);
        }

        // Procesar cada fila
        for (const row of rows) {
            try {
                resultados.procesados++;

                const firstName = (row['1'] || '').trim();
                const lastName = (row['2'] || '').trim();
                const scoreRaw = (row['3'] || '').trim();

                if (!firstName || !lastName) {
                    resultados.errores++;
                    resultados.detalles.push({
                        fila: resultados.procesados,
                        error: 'Nombre o apellido vacío',
                        datos: row
                    });
                    continue;
                }

                // Parsear porcentaje
                let scorePorcentaje = 0;
                if (scoreRaw !== '-' && scoreRaw !== '') {
                    const scoreStr = scoreRaw.replace('%', '');
                    scorePorcentaje = parseInt(scoreStr, 10);
                    if (isNaN(scorePorcentaje)) scorePorcentaje = 0;
                }

                // Convertir porcentaje a calificación escala 0-10
                const calificacion = Math.round((scorePorcentaje / 10)) / 1; // ej: 80% → 8, 75% → 8, 33% → 3
                const calificacionDecimal = scorePorcentaje / 10; // 80% → 8.0, 75% → 7.5

                // Calcular XP usando la misma fórmula que el sistema de actividades
                const xpGanado = calcularXP(calificacionDecimal, puntosTotales);

                const nombreCompleto = `${firstName} ${lastName}`;
                const nombreNormalizado = normalizarTexto(nombreCompleto);

                console.log(`🔍 ${nombreCompleto} | ${scorePorcentaje}% → cal: ${calificacionDecimal} → XP: ${xpGanado}`);

                // Buscar en alumnos del grupo
                const alumno = mapaAlumnos.get(nombreNormalizado);

                if (!alumno) {
                    resultados.noEncontrados.push({
                        nombre: nombreCompleto,
                        score: scorePorcentaje,
                        puntosXP: xpGanado
                    });
                    console.log(`❌ No encontrado: ${nombreCompleto}`);
                    continue;
                }

                // Crear EventoActividad (CalificacionActividad)
                await EventoActividad.create({
                    alumno: alumno._id,
                    actividad: actividad._id,
                    calificacion: calificacionDecimal,
                    xpGanado: xpGanado,
                    feedback: `Plickers: ${scoreRaw}`,
                    fecha: new Date()
                });

                // Actualizar XP del alumno
                const xpAnterior = alumno.xp;
                alumno.xp = Math.min(alumno.xp + xpGanado, 10000);
                await alumno.save();

                resultados.actualizados++;
                console.log(`✅ ${nombreCompleto} | ${xpAnterior} → ${alumno.xp} XP (+${xpGanado})`);

            } catch (error) {
                resultados.errores++;
                resultados.detalles.push({
                    fila: resultados.procesados,
                    error: error.message,
                    datos: row
                });
                console.error(`❌ Error fila ${resultados.procesados}:`, error.message);
            }
        }

        // Eliminar archivo temporal
        fs.unlinkSync(filePath);

        res.json({
            success: true,
            mensaje: `Importación completada: ${resultados.actualizados} alumnos actualizados`,
            datos: resultados
        });

    } catch (error) {
        console.error('Error en importarPlickers:', error);

        if (req.file && req.file.path) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }

        res.status(500).json({
            success: false,
            mensaje: 'Error al procesar el archivo CSV',
            error: error.message
        });
    }
};
