# API REST — Referencia completa

Base URL: `http://localhost:3000`
Todos los endpoints están bajo el prefijo `/api`.

Convenciones generales:
- Respuestas en JSON con forma `{ success: boolean, mensaje?, data? | datos?, ... }`.
- Errores de validación → `400`; recursos no encontrados → `404`; errores internos → `500`.
- IDs son ObjectIds de MongoDB.
- Fechas se parsean en UTC; conviene enviar `YYYY-MM-DD`.

## Índice
- [/api/grupos](#apigrupos)
- [/api/alumnos](#apialumnos)
- [/api/eventos](#apieventos)
- [/api/asistencia](#apiasistencia)
- [/api/xp](#apixp)
- [/api/actividades](#apiactividades)
- [/api/salidas](#apisalidas)
- [/api/progreso](#apiprogreso)
- [/api/estudiante](#apiestudiante) (portal del alumno)
- [/api/analiticas](#apianaliticas)
- [/api/monitor](#apimonitor)
- [/api/backup](#apibackup)
- [/api/importar](#apiimportar)

---

## /api/grupos

### `POST /api/grupos`
Crea un grupo.
**Body:** `{ grado, grupo, nivel, materia, horario, cicloEscolar }`
**Response 201:** `{ success, mensaje, data: grupo }`
**Errores:** 400 validación, 400 duplicado (mismo identificador+ciclo+nivel).

### `GET /api/grupos`
Lista grupos.
**Query:** `activo` (`true`/`false`), `cicloEscolar`, `nivel`.
**Response:** `{ success, cantidad, data: [grupo...] }` con `numeroAlumnos` populado.

### `GET /api/grupos/:id`
Obtiene grupo por ID con `numeroAlumnos`.

### `PUT /api/grupos/:id`
Actualiza grupo. Body con cualquier campo del modelo.

### `DELETE /api/grupos/:id`
**Soft delete** — marca `activo: false`.

### `GET /api/grupos/:id/alumnos`
Lista alumnos activos del grupo ordenados por apellidos/nombre.

### `POST /api/grupos/:id/incrementar-sesion`
Incrementa `sesionesImpartidas` en +1.
**Response:** `{ data: grupo }` con nuevo contador.

### `POST /api/grupos/:id/duplicar`
Duplica un grupo con nuevo identificador.
**Body:** `{ nuevoIdentificador }` (obligatorio).
**Response 201:** `{ data: nuevoGrupo }`.

---

## /api/alumnos

### `POST /api/alumnos`
Crea alumno.
**Body:** `{ nombre, apellidos, grupo (ObjectId), xp?, salud? }` (defaults: xp=0, salud=100).
**Response 201:** alumno con grupo populado.

### `GET /api/alumnos`
Lista alumnos.
**Query:** `grupo`, `activo` (`true`/`false`), `busqueda` (text search).
Devuelve alumnos con grupo populado (campos: nombre, nivel, grado, cicloEscolar).

### `GET /api/alumnos/:id`
Obtiene alumno con grupo populado.

### `PUT /api/alumnos/:id`
Actualiza alumno. Si se incluye `grupo`, verifica que exista.

### `DELETE /api/alumnos/:id`
**Soft delete** — marca `activo: false`.

### `PATCH /api/alumnos/:id/cambiar-grupo`
**Body:** `{ nuevoGrupoId }`.

---

## /api/eventos

Sistema general de eventos. Tres subtipos: `Salida`, `Disciplinario`, `CalificacionActividad`.

### Salidas (subtipo)

#### `POST /api/eventos/salida`
**Body:** `{ alumno, tipoSalida, horaSalida?, descripcion?, observaciones? }`.
**Nota:** este endpoint coexiste con `/api/salidas/iniciar` (más nuevo, con estados). Para flujos nuevos preferir `/api/salidas`.

#### `PATCH /api/eventos/salida/:id/regreso`
**Body:** `{ horaRegreso? }` (default: ahora).
Falla si el regreso ya estaba registrado.

#### `GET /api/eventos/salidas/alumno/:alumnoId`
**Query:** `tipoSalida`, `fechaInicio`, `fechaFin`.

#### `GET /api/eventos/salidas-bano-semana/:alumnoId`
Conteo y lista de salidas tipo baño en la semana en curso.

### Disciplinarios

#### `POST /api/eventos/disciplinario`
Evento disciplinario individual. Descuenta HP al alumno y registra un `Ajuste` visible para el alumno.
**Body:** `{ alumno, tipoDisciplina, descripcion, puntosDescontados, observaciones? }`.
**Errores:** 400 si HP del alumno < puntosDescontados.

#### `POST /api/eventos/falta-grupal`
Aplica un descuento de HP a **todos los alumnos activos** del grupo y registra ajustes individuales.
**Body:** `{ grupo, descripcion?, puntosDescontados, observaciones? }`.

#### `GET /api/eventos/disciplinarios/alumno/:alumnoId`
**Query:** `fechaInicio`, `fechaFin`.
Devuelve `{ cantidad, totalPuntosDescontados, data: [...] }`.

### Consultas generales

#### `GET /api/eventos`
**Query:** `tipoEvento`, `fechaInicio`, `fechaFin`, `limite` (default 100).

#### `GET /api/eventos/historial`
Historial combinado con filtros avanzados.
**Query:** `grupoId`, `alumnoId`, `tipoEvento`, `fechaInicio`, `fechaFin`, `limite` (default 100).
Devuelve `{ cantidad, estadisticas: { total, salidas, disciplinarios, calificaciones }, data: [...] }`.

#### `GET /api/eventos/alumno/:alumnoId`
**Query:** `tipoEvento`, `fechaInicio`, `fechaFin`.

---

## /api/asistencia

### `POST /api/asistencia/grupo`
Registra asistencia masiva del grupo (modo "cierre", no upsert).
**Body:** `{ grupoId, asistencias: [{ alumnoId, estado, observaciones? }], fecha? }`.
Estados válidos: `presente`, `ausente`, `retardo`, `justificado`.

### `POST /api/asistencia/grupo/auto-guardar`
**Upsert** — actualiza la última asistencia del día o crea una nueva. Usado por el modo "clase activa" del frontend.
**Body:** igual al anterior.
**Response:** `{ data: { actualizadas, creadas, total, horaGuardado } }`.

### `GET /api/asistencia/grupo/:grupoId`
**Query:** `fecha` (default: hoy).

### `GET /api/asistencia/grupo/:grupoId/resumen`
**Query:** `fecha`.
Devuelve `{ data: { total, presentes, ausentes, retardos, justificados, sinRegistro } }`.

### `GET /api/asistencia/alumno/:alumnoId`
Estadísticas del alumno.
**Query:** `fechaInicio`, `fechaFin` (default: últimos 30 días).
Incluye `porcentajeAsistencia`.

### `GET /api/asistencia/grupo/:grupoId/tabla`
Matriz alumnos × fechas.
**Query:** `fechaInicio`, `fechaFin` (default: últimos 7 días).
Cada celda contiene array de asistencias (puede haber múltiples por día con su hora) o `null`.

### `PATCH /api/asistencia/alumno/:alumnoId/justificar`
Justifica todas las ausencias del alumno en un rango.
**Body:** `{ fechaInicio, fechaFin, motivo? }`.

### `PATCH /api/asistencia/:asistenciaId/justificar-individual`
Justifica una asistencia específica (solo si estado actual es `ausente`).
**Body:** `{ motivo? }`.

---

## /api/xp

### `POST /api/xp/alumno/:alumnoId/ajustar-xp`
**Body:** `{ cantidad, motivo, observaciones? }` (cantidad puede ser negativa; resultado clamp en 0).
Registra un `Ajuste` visible al alumno.
**Response data:** `{ alumno, xpAnterior, xpActual, cambio, nivel }`.

### `POST /api/xp/alumno/:alumnoId/ajustar-hp`
**Body:** `{ cantidad, motivo, observaciones? }`. HP clamp entre 0 y 100.

### `GET /api/xp/alumno/:alumnoId/historial`
**Query:** `limite` (default 50).
Devuelve `{ cantidad, estadisticas, data: [ajuste...] }`.

### `GET /api/xp/grupo/:grupoId/ranking`
**Query:** `limite` (default 50).
Ordena por XP desc; devuelve `{ estadisticas: { totalAlumnos, xpPromedio, hpPromedio }, data: [{ posicion, alumnoId, nombreCompleto, numeroLista, xp, hp }] }`.

### `POST /api/xp/grupo/:grupoId/ajustar-grupal`
Aplica XP a todos los alumnos del grupo o a una lista específica.
**Body:** `{ cantidad, motivo, observaciones?, alumnosIds? }` (si `alumnosIds` se omite, aplica a todos los activos del grupo).

---

## /api/actividades

### `POST /api/actividades`
**Body:** `{ titulo, descripcion, grupo, puntosMaximos (1-10000), fecha? }`.

### `GET /api/actividades/grupo/:grupoId`
**Query:** `soloActivas` (`true`/`false`).

### `GET /api/actividades/:actividadId/estadisticas`
Actividad con estadísticas de calificaciones.

### `PATCH /api/actividades/:actividadId`
Edita título, descripción y/o fecha. **No edita `puntosMaximos`** (intencional para no alterar XP otorgado).
**Body:** `{ titulo (obligatorio), descripcion?, fecha? }`.

### `PATCH /api/actividades/:actividadId/desactivar`
Marca `activa: false`.

### `POST /api/actividades/:actividadId/calificar`
Procesa calificaciones en batch. Si ya existe calificación, actualiza y ajusta diferencia de XP.
**Body:** `{ calificaciones: [{ alumnoId, calificacion (0-15), feedback? }] }`.
**Fórmula XP:** `XP = (calificacion / 10) * puntosMaximos` (redondeado).
**Response data:** `{ actividad, resultados: { exitosos: [...], errores: [...] } }`.

### `GET /api/actividades/alumno/:alumnoId/calificaciones`
Todas las calificaciones del alumno con la actividad populada.

---

## /api/salidas

Sistema de salidas con estados (`activa`, `completada`, `no_regreso`). Más nuevo y completo que `/api/eventos/salida`.
**Cierre automático lazy:** cualquier consulta a `activas` o `informe` cierra como `no_regreso` las salidas >2 horas sin regresar.

Tipos de salida: `baño`, `enfermería`, `agua`, `otros`.

### `POST /api/salidas/iniciar`
**Body:** `{ alumnoId, tipoSalida, descripcion?, registradoPor? }` (default `registradoPor: 'manual'`).
**Errores:** 400 si el alumno ya tiene una salida activa.

### `PUT /api/salidas/:id/regresar`
Marca completada y calcula `duracionMinutos`.
**Errores:** 400 si la salida no está en estado `activa`.

### `GET /api/salidas/activas/:grupoId`
Salidas activas del grupo con `minutosTranscurridos` calculado en vivo. Ejecuta cierre automático antes.

### `GET /api/salidas/historial/:alumnoId`
**Query:** `limite` (default 10).

### `PUT /api/salidas/:id/alerta`
Marca `alertaEnviada: true` (usado por el frontend cuando ya mostró la alerta visual).

### `GET /api/salidas/informe/:grupoId`
**Query:** `desde`, `hasta` (YYYY-MM-DD).
Agrega por alumno: totalSalidas, completadas, noRegreso, activas, duracionPromedio, porTipo. Incluye totales globales y lista de alumnos con `no_regreso` ordenada desc.

### `POST /api/salidas/migrar-estado`
Migración one-off: completa el campo `estado` en documentos viejos según `horaRegreso`.

### `POST /api/salidas/cerrar-grupo/:grupoId`
Marca todas las salidas activas del grupo como `no_regreso`. Usado al finalizar clase.

---

## /api/progreso

Snapshots históricos de XP/HP y datos para gráficas. Los endpoints de gráfica buscan al alumno por `claveZipGrade` (no por `_id`).

### `GET /api/progreso/estudiante/:claveZipGrade/xp`
**Query:** `dias` (default 90).
Devuelve `{ data: [{ fecha, xp }], meta: { alumno, totalDias, xpInicial, xpActual, diferencia } }`. Agrega punto del día actual si no hay snapshot de hoy.

### `GET /api/progreso/estudiante/:claveZipGrade/hp`
Misma estructura. `meta` incluye `hpPromedio`.

### `GET /api/progreso/estudiante/:claveZipGrade/estadisticas`
**Query:** `dias` (default 90). Devuelve estadísticas calculadas por el modelo `ProgresoSnapshot`.

### `GET /api/progreso/estudiante/:claveZipGrade/completo`
Todo-en-uno: XP + HP + estadísticas + datos del alumno. Útil para evitar 3 requests.

### `GET /api/progreso/grupo/:grupoId/promedio`
**Query:** `dias` (default 90).
Promedios diarios del grupo: `[{ fecha, xpPromedio, hpPromedio, totalAlumnos }]`.

### `GET /api/progreso/visualizador/:alumnoId`
Datos para el visualizador RPG. Unifica eventos de actividad (batallas), disciplinarios y ausencias en una timeline. Calcula stats: `totalBatallas`, `batallasGanadas`, `rachaMaxima`. Ver `docs/features/visualizador-rpg.md`.

---

## /api/estudiante (portal del alumno)

Endpoints consumidos por la interfaz pública del estudiante.

### `POST /api/estudiante/login`
**Body:** `{ claveZipGrade }`.
**Response:** `{ alumno: { id, nombre, apellidos, nombreCompleto, nombrePreferido, nombreParaMostrar, preferenciaNombre, avatar, avatarConfig, xp, salud, claveZipGrade, grupo } }`.
**Errores:** 401 clave incorrecta, 403 grupo inactivo.

### `GET /api/estudiante/perfil/:alumnoId`
Datos completos del alumno (mismo shape que login.alumno).

### `GET /api/estudiante/ranking/:grupoId`
Ranking del grupo ordenado por XP desc, salud como tiebreaker.
**Response:** `{ grupo, ranking: [...], estadisticas: { totalAlumnos, xpPromedio, saludPromedio, xpMaximo, xpMinimo } }`.

### `GET /api/estudiante/historial/:alumnoId`
Historial de ajustes XP/HP **visibles al alumno** (`visibleParaAlumno: true`).
**Query:** `tipo` (`xp`|`hp`), `desde`, `hasta` (YYYY-MM-DD), `limite` (default 50).
Devuelve historial formateado + estadísticas (`{ xp: { ganado, perdido, neto }, hp: {...}, motivoMasFrecuente }`).

### `GET /api/estudiante/salidas/:alumnoId`
Estadísticas de salidas (baño/enfermería principalmente).
**Query:** `periodo` (`semana`|`mes`|`trimestre`|`ciclo`, default `trimestre`).
Incluye `promedioPorSemana`, `ultimaSemana`, y `salidasRecientes` (últimas 10).

### `PUT /api/estudiante/perfil`
Actualiza preferencias del alumno.
**Body:** `{ claveZipGrade, preferenciaNombre?, avatarConfig? }`.
`preferenciaNombre` ∈ {`nombre`, `apellido`, `completo`}.
`avatarConfig` ∈ {`set1`, `set2`, `set3`, `set4`}.

---

## /api/analiticas

### `GET /api/analiticas`
Devuelve un blob agregado para el dashboard de analíticas. Excluye grupos cuyo identificador sea `PRUEBA` o `PRUEBA2`.

**Response `datos`:**
- `resumen`: `{ totalGrupos, totalAlumnos, totalSalidas, totalAsistencias, totalActividades, totalDisciplinarios }`
- `asistenciaGrupos`: por grupo `{ total, presentes, ausentes, retardos, justificados, pctAsistencia }`
- `salidasGrupos`: por grupo `{ totalSalidas, promDuracion, bano, agua, enfermeria }`
- `salidasPorTipo`: `[{ tipo, count }]`
- `salidasDia`: por día de la semana
- `salidasSemana`: tendencia semanal (formato `%Y-W%V`)
- `topSalidasAlumnos`: top 10
- `topAusenciasAlumnos`: top 10
- `xpGrupos`: por grupo `{ promXP, promHP, minXP, maxXP, totalAlumnos }`
- `duracionGrupos`: ordenado desc por promedio de duración
- `disciplinarios`: por tipo

---

## /api/monitor

### `GET /api/monitor/modulo-actual/:grupoId`
Consulta el horario configurado en `scripts/monitor-config.json` y determina si el grupo tiene clase **en este momento**.

**Response (en clase):**
```json
{ "data": {
  "enModulo": true,
  "nombre": "...",
  "horaInicio": "HH:MM",
  "horaFin": "HH:MM",
  "minutosEnClase": Number,
  "minutosRestantes": Number,
  "minutosEsperaLista": Number,
  "minutosAntesAviso": Number
}}
```

**Response (sin clase):** `{ data: { enModulo: false } }`.
**404** si `monitor-config.json` no existe.

---

## /api/backup

### `GET /api/backup/exportar-puntos`
Descarga CSV con todos los alumnos activos y sus puntos.
**Headers de respuesta:** `Content-Type: text/csv`, `Content-Disposition: attachment`.
**Columnas:** `nombre, apellidos, nombreCompleto, grupo, grado, nivel, materia, xp, salud, activo`.
**Nombre de archivo:** `backup-puntos-YYYY-MM-DDTHH-MM-SS.csv`.

---

## /api/importar

### `POST /api/importar/plickers`
Importa puntajes de Plickers desde un CSV. Crea una `Actividad` y `EventoActividad` por alumno.

**Content-Type:** `multipart/form-data`.
**Campos del form:**
- `archivo` (file, CSV de Plickers)
- `puntosTotales` (number, obligatorio)
- `grupoId` (string, obligatorio)
- `comentario` (string, opcional — se concatena al título)

**Comportamiento:**
- Skip de las primeras 6 líneas del CSV (encabezado de Plickers).
- Columnas usadas: 1 = firstName, 2 = lastName, 3 = score (`%`).
- Convierte porcentaje → calificación (0-10) → XP con `XP = (calificacion/10) * puntosTotales`.
- Busca alumno por nombre normalizado (sin acentos, lowercase).
- Actualiza XP del alumno (cap a 10000).
- Título de actividad: `Plickers - <comentario>` o `Plickers <dd/mm/yyyy>`.

**Response `datos`:** `{ procesados, actualizados, errores, noEncontrados: [...], detalles: [...], puntosTotales, actividadTitulo, actividadId }`.

---

## Notas para reimplementación

1. **Soft delete** en grupos y alumnos — no se borra, se marca `activo: false`. Mantener este comportamiento.
2. **Ajustes (`Ajuste`)** son el registro visible al alumno. Cualquier cambio de XP/HP (manual, disciplinario, falta grupal) debe crear un `Ajuste` con `visibleParaAlumno: true` para que aparezca en el historial del portal del estudiante.
3. **Coexistencia de `/api/eventos/salida` y `/api/salidas`** — el segundo es el sistema nuevo con estados. En la reescritura, unificar bajo `/api/salidas` y migrar el frontend.
4. **Identificación del estudiante**: en `/api/progreso/estudiante/*` se usa `claveZipGrade` como identificador, en el resto se usa `_id`. Considerar unificar.
5. **Zona horaria**: la API parsea fechas en UTC. El frontend opera en `America/Mazatlan` (UTC-7). El backend formatea algunas horas con `toLocaleString` en esa zona. Considerar manejo explícito.
6. **HP automático por ausencia**: el visualizador-rpg asume 5 HP perdidos por ausencia, pero **no** existe lógica que descuente HP automáticamente al registrar una ausencia. Es un cálculo solo de visualización.
7. **XP por asistencia desactivado**: hay código comentado en `asistenciaController.registrarAsistenciaGrupo` que otorgaba XP automático (presente=10, retardo=5). Si se reactiva, recordar también crear `Ajuste`.
