const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const CONFIG_PATH = path.join(__dirname, 'monitor-config.json');
const PORT = 3000;
const INTERVALO_MS = 60000;
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado'];

let notificado = {};

function horaAMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

function leerConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  } catch (err) {
    console.error('[monitor] Error leyendo config:', err.message);
    return null;
  }
}

function obtenerModuloActual(config) {
  const ahora = new Date();
  const diaHoy = DIAS[ahora.getDay()];
  const minutosAhora = ahora.getHours() * 60 + ahora.getMinutes();

  const modulo = config.horarios.find(h =>
    h.dia === diaHoy &&
    minutosAhora >= horaAMinutos(h.horaInicio) &&
    minutosAhora < horaAMinutos(h.horaFin)
  );

  if (!modulo) return null;

  const inicio = horaAMinutos(modulo.horaInicio);
  const fin = horaAMinutos(modulo.horaFin);

  return {
    ...modulo,
    minutosEnClase: minutosAhora - inicio,
    minutosRestantes: fin - minutosAhora
  };
}

function verificarAsistencia(grupoId, fecha) {
  return new Promise((resolve) => {
    const url = `http://localhost:${PORT}/api/asistencia/grupo/${grupoId}?fecha=${fecha}`;
    http.get(url, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const data = JSON.parse(body);
          resolve(data.success && data.cantidad > 0);
        } catch (e) {
          console.error('[monitor] Error parseando respuesta asistencia:', e.message);
          resolve(false);
        }
      });
    }).on('error', (err) => {
      console.error('[monitor] Error conectando a API:', err.message);
      resolve(false);
    });
  });
}

function notificar(titulo, cuerpo) {
  try {
    execSync(`notify-send -u normal "${titulo}" "${cuerpo}"`);
    console.log(`[monitor] Notificacion: ${titulo} — ${cuerpo}`);
  } catch (err) {
    console.error('[monitor] Error enviando notificacion:', err.message);
  }
}

async function tick() {
  const config = leerConfig();
  if (!config) return;

  const resultado = obtenerModuloActual(config);

  if (!resultado) {
    notificado = {};
    return;
  }

  const clave = `${resultado.grupoId}-${resultado.horaInicio}`;

  // Si cambio de modulo, resetear notificaciones
  const claves = Object.keys(notificado);
  if (claves.length === 0 || !notificado[clave]) {
    notificado = { [clave]: { lista: false, cierre: false } };
  }

  // Alerta de lista no tomada
  if (resultado.minutosEnClase >= config.minutosEsperaLista && !notificado[clave].lista) {
    const hoy = new Date();
    const fechaHoy = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
    const listaTomada = await verificarAsistencia(resultado.grupoId, fechaHoy);

    if (!listaTomada) {
      notificar(
        'Tomar lista',
        `Llevas ${resultado.minutosEnClase} min en ${resultado.nombre} y no has tomado lista`
      );
    }
    notificado[clave].lista = true;
  }

  // Alerta de cierre de clase
  if (resultado.minutosRestantes <= config.minutosAntesAviso && !notificado[clave].cierre) {
    notificar(
      'Clase por terminar',
      `Faltan ${resultado.minutosRestantes} min para terminar ${resultado.nombre}`
    );
    notificado[clave].cierre = true;
  }
}

console.log('[monitor] Monitor de clases iniciado');
tick();
setInterval(tick, INTERVALO_MS);
