const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../../scripts/monitor-config.json');
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'];

function horaAMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

const obtenerModuloActual = (req, res) => {
  try {
    const configRaw = fs.readFileSync(CONFIG_PATH, 'utf8');
    const config = JSON.parse(configRaw);

    const ahora = new Date();
    const diaHoy = DIAS[ahora.getDay()];
    const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const grupoId = req.params.grupoId;

    const modulo = config.horarios.find(h =>
      h.grupoId === grupoId &&
      h.dia === diaHoy &&
      minutosAhora >= horaAMinutos(h.horaInicio) &&
      minutosAhora < horaAMinutos(h.horaFin)
    );

    if (!modulo) {
      return res.json({ success: true, data: { enModulo: false } });
    }

    const inicio = horaAMinutos(modulo.horaInicio);
    const fin = horaAMinutos(modulo.horaFin);

    res.json({
      success: true,
      data: {
        enModulo: true,
        nombre: modulo.nombre,
        horaInicio: modulo.horaInicio,
        horaFin: modulo.horaFin,
        minutosEnClase: minutosAhora - inicio,
        minutosRestantes: fin - minutosAhora,
        minutosEsperaLista: config.minutosEsperaLista,
        minutosAntesAviso: config.minutosAntesAviso
      }
    });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({ success: false, mensaje: 'Archivo de configuracion no encontrado' });
    }
    res.status(500).json({ success: false, mensaje: 'Error al leer configuracion', error: err.message });
  }
};

module.exports = { obtenerModuloActual };
