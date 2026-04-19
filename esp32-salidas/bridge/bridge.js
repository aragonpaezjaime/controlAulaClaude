/**
 * Bridge Serial ESP32 <-> API controlAulaClaude
 *
 * Uso: node bridge.js <puerto_serial> [url_api]
 *
 * El grupo se selecciona desde la pantalla del ESP32.
 *
 * Ejemplo:
 *   node bridge.js /dev/ttyUSB0
 *   node bridge.js /dev/ttyUSB0 http://localhost:3000/api
 */

const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

// ============================================
// CONFIGURACION
// ============================================
const SERIAL_PATH = process.argv[2];
const API_URL = process.argv[3] || 'http://localhost:3000/api';
const BAUD_RATE = 115200;

if (!SERIAL_PATH) {
    console.error('Uso: node bridge.js <puerto_serial> [url_api]');
    console.error('');
    console.error('Ejemplo:');
    console.error('  node bridge.js /dev/ttyUSB0');
    console.error('');
    console.error('Para ver puertos disponibles:');
    console.error('  ls /dev/ttyUSB* /dev/ttyACM* 2>/dev/null');
    process.exit(1);
}

// Mapa tipo salida: lo que envia ESP32 → lo que espera la API
const TIPOS_SALIDA = {
    'bano': 'baño',
    'agua': 'agua',
    'enfermeria': 'enfermería'
};

// ============================================
// HELPERS
// ============================================
function stripAcentos(str) {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
              .replace(/ñ/g, 'n').replace(/Ñ/g, 'N')
              .replace(/°/g, '');
}

// ============================================
// ESTADO
// ============================================
let grupos = [];           // Lista de grupos disponibles
let grupoActual = null;    // { _id, nombre }
let alumnos = {};          // numeroLista → { _id, nombre }

// ============================================
// FUNCIONES DE CARGA
// ============================================
async function cargarGrupos() {
    try {
        const res = await fetch(`${API_URL}/grupos`);
        const data = await res.json();

        if (!data.success) {
            console.error('❌ Error al cargar grupos');
            return false;
        }

        // Filtrar grupos de prueba y sin alumnos
        grupos = data.data
            .filter(g => !g.grupo.includes('PRUEBA') && g.numeroAlumnos > 0)
            .sort((a, b) => {
                if (a.grado !== b.grado) return a.grado - b.grado;
                return a.grupo.localeCompare(b.grupo);
            });

        console.log(`✅ ${grupos.length} grupos cargados`);
        return true;
    } catch (err) {
        console.error('❌ No se pudo conectar a la API:', err.message);
        return false;
    }
}

async function cargarAlumnos(grupoId) {
    try {
        const res = await fetch(`${API_URL}/alumnos?grupo=${grupoId}`);
        const data = await res.json();

        if (!data.success) return 0;

        alumnos = {};
        data.data.forEach(a => {
            if (a.numeroLista) {
                alumnos[a.numeroLista] = {
                    _id: a._id,
                    nombre: `${a.nombre} ${a.apellidos}`
                };
            }
        });

        return Object.keys(alumnos).length;
    } catch (err) {
        console.error('❌ Error al cargar alumnos:', err.message);
        return 0;
    }
}

// ============================================
// FUNCIONES API
// ============================================
async function registrarSalida(numeroLista, tipoEsp32) {
    const alumno = alumnos[numeroLista];
    if (!alumno) {
        return `ERROR:Numero ${numeroLista} no encontrado`;
    }

    const tipoSalida = TIPOS_SALIDA[tipoEsp32];
    if (!tipoSalida) {
        return `ERROR:Tipo de salida invalido`;
    }

    try {
        const res = await fetch(`${API_URL}/salidas/iniciar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                alumnoId: alumno._id,
                tipoSalida,
                registradoPor: 'esp32'
            })
        });

        const data = await res.json();

        if (data.success) {
            const nombre = stripAcentos(alumno.nombre);
            const nombreCorto = nombre.length > 30
                ? nombre.substring(0, 27) + '...'
                : nombre;
            console.log(`🚪 SALIDA: #${numeroLista} ${alumno.nombre} → ${tipoSalida}`);
            return `OK:${nombreCorto}:Salida registrada`;
        } else {
            console.log(`⚠️  RECHAZADO: #${numeroLista} ${alumno.nombre} → ${data.mensaje}`);
            const msg = (data.mensaje || 'Error desconocido').substring(0, 35);
            return `ERROR:${msg}`;
        }
    } catch (err) {
        console.error('❌ Error de conexion:', err.message);
        return `ERROR:Sin conexion al servidor`;
    }
}

async function registrarRegreso(numeroLista) {
    const alumno = alumnos[numeroLista];
    if (!alumno) {
        return `ERROR:Numero ${numeroLista} no encontrado`;
    }

    try {
        const activasRes = await fetch(`${API_URL}/salidas/activas/${grupoActual._id}`);
        const activasData = await activasRes.json();

        if (!activasData.success) {
            return `ERROR:Error al consultar salidas`;
        }

        const salidaActiva = activasData.data.find(s => s.alumno.id === alumno._id);

        if (!salidaActiva) {
            console.log(`⚠️  SIN SALIDA: #${numeroLista} ${alumno.nombre} intento registrar regreso`);
            return `ERROR:No tienes salida activa`;
        }

        const res = await fetch(`${API_URL}/salidas/${salidaActiva.id}/regresar`, {
            method: 'PUT'
        });

        const data = await res.json();

        if (data.success) {
            const nombre = stripAcentos(alumno.nombre);
            const nombreCorto = nombre.length > 30
                ? nombre.substring(0, 27) + '...'
                : nombre;
            console.log(`↩️  REGRESO: #${numeroLista} ${alumno.nombre} → ${data.duracionMinutos} min`);
            return `OK:${nombreCorto}:${data.duracionMinutos} min fuera`;
        } else {
            const msg = (data.mensaje || 'Error al registrar regreso').substring(0, 35);
            return `ERROR:${msg}`;
        }
    } catch (err) {
        console.error('❌ Error de conexion:', err.message);
        return `ERROR:Sin conexion al servidor`;
    }
}

// ============================================
// PROCESADOR DE COMANDOS SERIAL
// ============================================
async function procesarComando(linea, port) {
    // Ignorar lineas de debug del ESP32
    if (linea.startsWith('ESP32_SALIDAS:')) {
        console.log(`📟 ESP32: ${linea}`);
        return null;
    }

    // GRUPOS — ESP32 pide la lista de grupos
    if (linea === 'GRUPOS') {
        await cargarGrupos();
        for (const g of grupos) {
            const nombre = `${g.grado}${g.grupo} ${g.materia}`;
            // Truncar a 25 chars
            const nombreCorto = nombre.length > 25 ? nombre.substring(0, 22) + '...' : nombre;
            port.write(`GRUPO:${g._id}:${stripAcentos(nombreCorto)}\n`);
        }
        port.write(`FIN_GRUPOS:${grupos.length}\n`);
        console.log(`📋 Enviados ${grupos.length} grupos al ESP32`);
        return null; // Ya escribimos directamente
    }

    // SELGRUPO:{id} — ESP32 selecciona un grupo
    if (linea.startsWith('SELGRUPO:')) {
        const id = linea.substring(9);
        const grupo = grupos.find(g => g._id === id);

        if (!grupo) {
            return 'GRUPO_ERR:Grupo no encontrado';
        }

        grupoActual = { _id: grupo._id, nombre: `${grupo.grado}°${grupo.grupo}` };
        const cantidad = await cargarAlumnos(id);
        console.log(`📚 Grupo seleccionado: ${grupo.grado}°${grupo.grupo} ${grupo.materia} (${cantidad} alumnos)`);
        return `GRUPO_OK:${stripAcentos(grupoActual.nombre)} ${stripAcentos(grupo.materia)}:${cantidad}`;
    }

    // SALIDA:12:bano
    if (linea.startsWith('SALIDA:')) {
        if (!grupoActual) return 'ERROR:Selecciona un grupo primero';

        const partes = linea.substring(7).split(':');
        if (partes.length !== 2) return 'ERROR:Formato invalido';

        const numero = parseInt(partes[0]);
        const tipo = partes[1];
        if (isNaN(numero)) return 'ERROR:Numero invalido';

        return await registrarSalida(numero, tipo);
    }

    // REGRESO:12
    if (linea.startsWith('REGRESO:')) {
        if (!grupoActual) return 'ERROR:Selecciona un grupo primero';

        const numero = parseInt(linea.substring(8));
        if (isNaN(numero)) return 'ERROR:Numero invalido';

        return await registrarRegreso(numero);
    }

    return null;
}

// ============================================
// INICIO
// ============================================
async function main() {
    console.log('');
    console.log('========================================');
    console.log('  ESP32 Salidas - Bridge Serial ↔ API');
    console.log('========================================');
    console.log(`  Puerto: ${SERIAL_PATH}`);
    console.log(`  API:    ${API_URL}`);
    console.log('========================================');
    console.log('');

    // Verificar conexion a la API (reintentar hasta 15 veces, 2s entre intentos)
    const MAX_REINTENTOS = 15;
    let ok = false;
    for (let i = 1; i <= MAX_REINTENTOS; i++) {
        ok = await cargarGrupos();
        if (ok) break;
        if (i < MAX_REINTENTOS) {
            console.log(`⏳ Reintentando conexion a la API... (${i}/${MAX_REINTENTOS})`);
            await new Promise(r => setTimeout(r, 2000));
        }
    }
    if (!ok) {
        console.error('❌ No se pudo conectar a la API despues de 30 segundos');
        console.error('Verifica que el servidor este corriendo (node server.js)');
        process.exit(1);
    }

    // Abrir puerto serial
    let port;
    try {
        port = new SerialPort({
            path: SERIAL_PATH,
            baudRate: BAUD_RATE
        });
    } catch (err) {
        console.error(`❌ No se pudo abrir ${SERIAL_PATH}:`, err.message);
        const ports = await SerialPort.list();
        console.error('Puertos disponibles:');
        ports.forEach(p => console.error(`  ${p.path} — ${p.manufacturer || 'desconocido'}`));
        process.exit(1);
    }

    const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

    port.on('open', () => {
        console.log(`✅ Puerto serial abierto: ${SERIAL_PATH}`);
        console.log('🎧 Esperando comandos del ESP32...');
        console.log('');
    });

    port.on('error', (err) => {
        console.error('❌ Error serial:', err.message);
    });

    port.on('close', () => {
        console.log('⚠️  Puerto serial cerrado. Saliendo...');
        process.exit(0);
    });

    // Procesar cada linea recibida
    parser.on('data', async (linea) => {
        linea = linea.trim();
        if (!linea) return;

        const respuesta = await procesarComando(linea, port);

        if (respuesta) {
            port.write(stripAcentos(respuesta) + '\n');
        }
    });

    // Manejar cierre limpio
    process.on('SIGINT', () => {
        console.log('\n👋 Cerrando bridge...');
        port.close();
        process.exit(0);
    });
}

main();
