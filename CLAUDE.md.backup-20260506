# Control de Aula - Contexto del Proyecto

## ⚠️ Regla de Commits — OBLIGATORIA

**Antes de modificar cualquier archivo**, crear un commit con el estado actual del proyecto para tener un punto de restauración:

```bash
git add -A && git commit -m "snapshot antes de: <descripcion breve del cambio que se va a hacer>"
```

**Después de completar cada cambio funcional**, crear un commit descriptivo:

```bash
git add -A && git commit -m "<descripcion del cambio realizado>"
```

**Reglas:**
- Nunca acumular múltiples cambios sin commitear — un commit por cada cambio lógico
- Si el cambio es grande, dividirlo en commits incrementales
- Si por alguna razón no se puede hacer commit (repo no inicializado, conflictos, etc.), **avisar al usuario antes de continuar**
- Los mensajes de commit deben ser en español y descriptivos

## Descripcion General
Sistema de control de aula gamificado para docentes de secundaria tecnica #50. Permite gestionar asistencias, eventos disciplinarios, XP/HP de estudiantes y actividades.

## Stack Tecnologico
- **Backend**: Node.js + Express
- **Base de datos**: MongoDB con Mongoose
- **Frontend**: HTML/CSS/JS vanilla (sin frameworks)
- **Estilos**: CSS con variables personalizadas, tema oscuro/gaming

## Estructura del Proyecto
```
controlAulaClaude/
├── src/
│   ├── models/          # Modelos Mongoose (Grupo, Alumno, Evento, Actividad, Asistencia, Ajuste, ProgresoSnapshot)
│   ├── controllers/     # Logica de negocio
│   ├── routes/          # Rutas API REST
│   └── config/          # Configuracion DB
├── public/              # Frontend
│   ├── css/styles.css   # Estilos globales
│   ├── images/          # Logos e iconos
│   ├── sounds/          # Efectos de sonido
│   └── *.html           # Paginas del sistema
├── server.js            # Punto de entrada
└── package.json
```

## Paginas Principales del Frontend
- `index.html` - Seleccion de grupos
- `dashboard.html` - Vista principal del grupo con tarjetas de alumnos + widget de salidas
- `asistencia.html` - Toma de lista con modo clase activa
- `gestion-alumnos.html` - CRUD de estudiantes
- `ranking.html` - Tabla de posiciones por XP
- `historial.html` - Eventos del grupo
- `actividades.html` - Gestion de actividades con autoguardado y navegacion sticky
- `portal-estudiante-*.html` - Portal para que alumnos vean su progreso

## Sistema de Gamificacion
- **XP**: Puntos de experiencia (0-10000), se ganan con actividades
- **HP**: Salud/puntos de vida (0-100), se pierden con indisciplina
- **Niveles**: Basados en XP acumulado (sistema de insignias fue ELIMINADO en sesion 21 mar 2026)

## Sistema de Salidas del Aula
- Widget flotante en dashboard (bottom-right) muestra alumnos fuera del aula en tiempo real
- Polling cada 30s + timers locales cada 1s
- Alerta visual (borde rojo) y sonora (Web Audio API beep) al superar umbral (default 10min, configurable via localStorage `umbralSalidaMinutos`)
- Campo `estado` en EventoSalida: `activa` | `completada` | `no_regreso`
- Cierre automatico lazy: salidas >2h se marcan `no_regreso` al consultar activas
- Endpoint de informe: `GET /api/salidas/informe/:grupoId?desde=&hasta=` con desglose por alumno y alertas de no_regreso
- Migracion de datos viejos: `POST /api/salidas/migrar-estado` (ya ejecutado 2026-03-21, 186 marcadas no_regreso, 3 completada)

## Actividades - Autoguardado y Navegacion
- Calificaciones se guardan individualmente al salir del input (blur), sin boton global
- Indicador de estado por fila: ⏳ guardando, ✅ guardado (3s), ❌ error
- Barra sticky de navegacion entre actividades (Anterior/Siguiente) preserva scroll
- Actividades ordenadas por fechaCreacion asc para navegacion

## Endpoint Visualizador RPG
- `GET /api/progreso/visualizador/:alumnoId`
- Unifica EventoActividad, EventoDisciplinario y Ausencias en array normalizado
- Stats: totalBatallas, batallasGanadas, rachaMaxima, xpFinal, hpFinal

## Decisiones de Diseno Recientes
- Tarjetas de alumnos muestran numero de lista prominente
- Sistema de auto-guardado de asistencias cada 5 minutos
- Toggle entre vista grid y lista en dashboard
- Importacion de calificaciones desde CSV de Plickers
- Stat-box de actividades muestra mini-iconos compactos por actividad (ver seccion abajo)

## Cambios Sesion 4 Feb 2026
### Dashboard (dashboard.html)
- Tarjetas mas compactas: numero de lista AL LADO del nombre (dentro del header)
- Nombre en DOS LINEAS: primera linea nombre(s), segunda linea apellidos
- Vista lista/compacta: muestra apodo (nombrePreferido) si existe, sino nombre completo
- Clases CSS: `.alumno-nombre-grid` (dos lineas), `.alumno-nombre-lista` (compacto)

### Gestion Alumnos (gestion-alumnos.html)
- Botones Editar y Eliminar ahora estan UNO DEBAJO DEL OTRO (flex-direction: column)
- Esto hace visible el boton Eliminar que antes quedaba cortado

### Tabla Asistencias (tabla-asistencias.html)
- Select de alumnos en panel de justificacion: opciones con fondo oscuro (#1f2937) y texto claro
- Solucionado problema de texto blanco sobre blanco

## Cambios Sesion 21 Mar 2026 (version2 branch)
### Tarea 1 - Insignias ELIMINADAS
- Eliminados: Insignia.js, insigniaController.js, insigniaRoutes.js, gestion-insignias.html, insignias.html
- Removido campo `insignias` de Alumno.js
- Limpieza de populate/logica de insignias en estudianteController.js y grupoController.js
- Frontend: removido boton "Gestionar Insignias", stat-box reemplazado, limpieza en portal-estudiante

### Tarea 3 - Autoguardado de calificaciones (actividades.html)
- Eliminado boton "Guardar Calificaciones" global
- Guardado individual por alumno en blur de inputs (calificacion y feedback)
- Columna "Estado" con indicadores visuales por fila

### Tarea 4 - Barra sticky navegacion (actividades.html)
- Barra sticky top con Anterior/Siguiente entre actividades
- Preserva scroll al navegar
- Muestra titulo, puntos, posicion y fecha de actividad actual

### Tarea 5 - Sistema de salidas al baño
- Nuevos campos en EventoSalida: registradoPor, alertaEnviada, duracionMinutos (campo real), estado
- Nuevos archivos: salidaController.js, salidaRoutes.js
- Endpoints: iniciar, regresar, activas, historial, informe, alerta, migrar-estado
- Widget flotante en dashboard.html con timers en tiempo real
- Cierre automatico lazy de salidas >2h como no_regreso

### Tarea 6 - Endpoint visualizador RPG
- Nueva funcion obtenerVisualizadorRPG en progresoController.js
- Ruta GET /api/progreso/visualizador/:alumnoId

## Cambios Sesion 23 Mar 2026 (version2 branch)

### Modal de salida - Fix duplicado
- Habia DOS modales con id="modal-salida" y DOS funciones abrirModalSalida/confirmarSalida
- La segunda definicion (del widget) sobreescribia la primera (de la tarjeta), causando que el boton de salida en la tarjeta abriera el modal viejo con select de alumno
- Solucion: eliminado modal viejo (con selects) y funciones duplicadas
- Ahora hay UN solo modal y UNA funcion abrirModalSalida(alumnoId, nombreCompleto):
  - Desde tarjeta (con params): muestra nombre del alumno directamente
  - Desde widget (sin params): muestra select para elegir alumno
- confirmarSalida() ahora usa endpoint correcto `/api/salidas/iniciar` (antes usaba `/api/eventos/salida`)

### Mini-actividades en tarjetas de alumno (dashboard.html)
- Stat-box "Ultimos eventos" reemplazado por "Actividades"
- ID cambiado de `eventos-mini-{id}` a `mini-act-{id}`
- Funcion `cargarMiniEventos` reemplazada por `cargarMiniActividades`
- Carga actividades del grupo UNA vez (cache en `actividadesGrupoCache`) via `GET /api/actividades/grupo/:grupoId`
- Para cada alumno consulta `GET /api/actividades/alumno/:alumnoId/calificaciones`
- Muestra cuadrito compacto (18x18px) por actividad:
  - ✓ verde (act-ok): calificacion >= 9
  - ◐ amarillo (act-mid): calificacion 6-8
  - ✗ rojo (act-miss): sin calificar o calificacion < 6
- Tooltip muestra nombre de actividad y calificacion
- Maximo 6 iconos por fila, si hay mas bajan a siguiente fila (flex-wrap con max-width)
- Eliminada consulta de salidas/historial del stat-box (ya no se muestra resumen de salidas ahi)

### Campo numeroLista agregado a Alumno.js
- Nuevo campo `numeroLista` (Number, min: 1) en el modelo Alumno
- Se asigno automaticamente a los 279 alumnos de 8 grupos, ordenados alfabeticamente por apellido
- Necesario para que el ESP32 identifique alumnos por numero de lista

### Subproyecto ESP32 Salidas (esp32-salidas/)
- Dispositivo fisico ESP32 + ILI9341 para autoregistro de salidas por los alumnos
- Arquitectura serial (USB): ESP32 solo maneja UI, bridge Node.js en PC llama a la API
- Seleccion de grupo desde la pantalla (no requiere parametro al iniciar bridge)
- Protocolo: GRUPOS, SELGRUPO, SALIDA:{num}:{tipo}, REGRESO:{num}
- Bridge: `node esp32-salidas/bridge/bridge.js /dev/ttyUSB0`
- Ver `esp32-salidas/CLAUDE.md` para documentacion completa del subproyecto

## Cambios Sesion 7 Abr 2026 (version2 branch)

### Commits organizados
- Todo el trabajo de sesiones 21 y 23 mar que estaba sin commitear fue organizado en 9 commits logicos
- Branch version2 ahora tiene historial limpio separado de main

### Migracion MongoDB Atlas → Local
- BD `test` de Atlas migrada a `control-aula` en localhost
- 2360 documentos en 10 colecciones, integridad verificada (conteos e IDs identicos)
- `.env` apuntando a `mongodb://localhost:27017/control-aula`
- mongod habilitado al boot (`systemctl enable mongod`)

### Backups automaticos configurados
- Script `scripts/backup-mongodb.sh` creado y probado
- Crontab: domingos 03:00 AM, retencion 8 copias

### .gitignore ESP32
- Creado `esp32-salidas/.gitignore` para excluir `.pio/` y `node_modules/`

## API Endpoints Clave
- `GET/POST /api/grupos` - Gestion de grupos
- `GET/POST /api/alumnos` - Gestion de alumnos
- `POST /api/eventos/*` - Registrar eventos (salida, disciplina, etc.)
- `POST /api/xp/alumno/:id/ajustar-xp` - Modificar XP
- `POST /api/asistencia/grupo/auto-guardar` - Guardar asistencias
- `POST /api/salidas/iniciar` - Registrar salida del aula
- `PUT /api/salidas/:id/regresar` - Registrar regreso
- `GET /api/salidas/activas/:grupoId` - Salidas activas (con cierre lazy)
- `GET /api/salidas/informe/:grupoId` - Informe de salidas por grupo
- `GET /api/progreso/visualizador/:alumnoId` - Datos para visualizador RPG
- `GET /api/actividades/grupo/:grupoId` - Actividades del grupo
- `GET /api/actividades/alumno/:alumnoId/calificaciones` - Calificaciones de un alumno

## Notas para Claude
- El frontend usa variables CSS definidas en `/public/css/styles.css`
- Los colores principales son purpura (`--accent-purple`) y dorado (`--accent-gold`)
- Las notificaciones se crean dinamicamente con JS
- El estado de clase activa se guarda en sessionStorage
- Preferencias de vista se guardan en localStorage
- El sistema de insignias fue ELIMINADO — no agregar referencias a insignias
- EventoSalida usa discriminador Mongoose sobre modelo base Evento

## MongoDB Local

**Estado:** COMPLETADO (migrado 2026-04-07)

- BD: `control-aula` en `mongodb://localhost:27017/control-aula`
- Migrada desde Atlas (BD `test`) — 2360 documentos, 10 colecciones
- mongod habilitado al boot via systemctl (`sudo systemctl enable mongod`)
- Dump de Atlas conservado en `/home/jaime/backups/atlas-export/`
- Para arrancar el servidor: `npm run dev` (mongod ya corre automaticamente)

## Respaldos Automaticos (MongoDB Local)

**Estado:** COMPLETADO (configurado 2026-04-07)

- Script: `scripts/backup-mongodb.sh`
- Crontab: domingos 03:00 AM
- Ruta de backups: `/home/jaime/backups/control-aula/`
- Formato: `control-aula_YYYY-MM-DD_HH-MM.gz`
- Retencion: 8 backups (2 meses de backups semanales)
- Log: `/home/jaime/backups/control-aula/backup.log`

### Restaurar un backup
```bash
mongorestore --gzip --archive=/home/jaime/backups/control-aula/<archivo>.gz --db=control-aula --drop
```

---

## PENDIENTE: Monitor de Módulos (monitor-clase.js)

**Fecha:** 2026-05-02
**Estado:** Pendiente — plan aprobado, falta horario semanal del usuario para configurar
**Plan completo:** `/home/jaime/.claude/plans/cached-snuggling-wolf.md`

### Qué hace
Servicio Node.js que corre en background junto con el servidor y:
1. Cada 60s lee un archivo de horarios (`scripts/monitor-config.json`) y determina si el docente está en un módulo de clase
2. Si un módulo inició hace >3 min y no se ha tomado lista → `notify-send` sugiriendo tomar asistencia
3. Si faltan 5 min para terminar el módulo → `notify-send` recordando cerrar clase y apagar equipo

### Archivos a crear
- `scripts/monitor-clase.js` — servicio principal (loop cada 60s)
- `scripts/monitor-config.json` — horarios manuales + configuración

### Estructura del config
```json
{
  "horarios": [
    { "grupoId": "<mongoId>", "nombre": "Física 2°A", "dia": "Lunes", "horaInicio": "07:00", "horaFin": "07:50" }
  ],
  "minutosAntesAviso": 5,
  "minutosEsperaLista": 3,
  "cierreAutomatico": false
}
```

### Lógica del monitor
1. `cargarHorarios()` → lee config, filtra por día actual
2. `determinarModuloActual(horariosHoy)` → compara hora actual vs rangos → `{ modulo, minutosTranscurridos, minutosRestantes }` o null
3. `verificarAsistencia(grupoId, fecha)` → `GET /api/asistencia/grupo/:grupoId?fecha=HOY` → si array vacío, no hay lista
4. Notificaciones vía `child_process.exec('notify-send ...')` — guardar en memoria cuáles ya se enviaron para no spamear
5. Si `cierreAutomatico: true`, al terminar módulo llamar `POST /api/salidas/cerrar-grupo/:grupoId` y `POST /api/grupos/:id/incrementar-sesion`

### Integración con script `clase`
Modificar `/home/jaime/personal/segundo/clase`:
- `clase s` → también iniciar `monitor-clase.js` en background, guardar PID en `logs/monitor.pid`
- `clase stop` → también detener el monitor

### Endpoint opcional nuevo
`GET /api/asistencia/grupo/:grupoId/estado-hoy` — retorna `{ listaTomada: bool, totalRegistros: N, fecha }` (conveniencia; se puede resolver con endpoint existente)

### IMPORTANTE — Antes de implementar
1. Ejecutar `bash scripts/backup-mongodb.sh` y verificar respaldo
2. El usuario debe proporcionar su horario semanal completo para poblar monitor-config.json
3. Hacer commit snapshot antes de cualquier cambio
