# Conceptos del dominio

Glosario de identificadores, sistemas auxiliares y convenciones que aparecen
transversalmente en el código y no son obvios de leer al pasar.

---

## `claveZipGrade`

Identificador alfanumérico que sirve como "login" del alumno en el portal del estudiante.

- **Origen**: importado de Plickers/ZipGrade (sistema externo usado por el docente para exámenes en papel). Cada alumno tiene una clave en esa plataforma; aquí se reutiliza.
- **Asignación inicial**: scripts `scripts/asignarClavesZipGrade.js` (asigna `CLAVE001`, `CLAVE002`, ... a los top 5 del grupo, formato de prueba) e `importarClavesZipGrade.js` (importa claves reales).
- **Formato real**: alfanumérico variable, almacenado en **mayúsculas** (uppercase automático del schema).
- **Unicidad**: única **por grupo** (índice compuesto sparse `{ grupo, claveZipGrade }`). Alumnos sin clave pueden coexistir.
- **Uso en API**: identificador en endpoints `/api/progreso/estudiante/:claveZipGrade/*` y body de `/api/estudiante/login`.

> Inconsistencia heredada: el resto de la API usa `alumnoId` (ObjectId). `/api/progreso/estudiante/*` es la única familia que usa `claveZipGrade`. Considerar unificar en reescritura.

---

## `numeroLista`

Posición del alumno en la lista de su grupo. Usado como avatar visual y para ordenamientos.

- **Campo**: `Alumno.numeroLista` (Number, opcional, min 1).
- **Asignación**: manual o por scripts de importación. No hay validación de unicidad por grupo (puede haber duplicados — el sistema no lo previene).
- **Renderizado**: como **círculo con el número** (`.num-lista-circle` en CSS) en dashboard, ranking, historial, tabla-asistencias.
- **Cuando no existe**: se renderiza vacío.

---

## Nombre del alumno: 3 representaciones

El alumno tiene 3 formas de nombre + una preferencia.

| Campo | Tipo | Default | Significado |
|-------|------|---------|-------------|
| `nombre` | String | required | Nombre(s) de pila (puede tener varios). |
| `apellidos` | String | required | Apellidos paterno + materno. |
| `nombrePreferido` | String | `null` | Palabra específica del nombre completo que el alumno prefiere (ej. de "José Antonio" prefiere "Antonio"). |
| `preferenciaNombre` | enum | `'completo'` | Formato para mostrar: `nombre` (solo pila), `apellido` (solo apellidos), `completo` (nombre + apellidos). |

**Métodos del modelo:**
- `nombreCompleto` (virtual) → `"<nombre> <apellidos>"`.
- `obtenerNombrePreferido()` → `nombrePreferido` si existe, sino la primera palabra de `nombre`.
- `obtenerNombreParaMostrar()` → según `preferenciaNombre` (delega a los campos).
- `establecerNombrePreferido(palabra)` → valida que esa palabra exista en el nombre completo.

**Capitalización automática**: el `pre('save')` de Alumno capitaliza la primera letra de cada palabra. "JAIME ARAGÓN PÁEZ" → "Jaime Aragón Páez".

---

## Avatares — ⚠️ Estado real

> **El sistema de avatares no está implementado en el frontend actual**, a pesar de tener:
> - Campos `avatar` y `avatarConfig` en `Alumno` (enum `set1`-`set4`, supuestamente RoboHash).
> - `AVATARES.md` en la raíz documentando integración con DiceBear (`bottts`).
> - Endpoint `PUT /api/estudiante/perfil` que acepta cambiar `avatarConfig`.

**Lo que realmente hace el frontend:** muestra el `numeroLista` dentro de un círculo CSS (`.num-lista-circle`). **Ni DiceBear ni RoboHash se importan en ningún HTML.**

**Conclusión para reescritura:**
- Si se va a implementar avatares: decidir qué proveedor (DiceBear/RoboHash/propio) y rehacer todos los HTML.
- Si no: eliminar campos `avatar` y `avatarConfig` del modelo y endpoints relacionados (`PUT /api/estudiante/perfil`).
- `AVATARES.md` debe archivarse o reescribirse — describe un sistema fantasma.

---

## Sonidos — ⚠️ Estado parcial

`SONIDOS_GAMING.md` lista 15 sonidos planeados (9 dashboard + 6 asistencia). En realidad solo existen 6 archivos en `public/sounds/`:

```
alert-ausente.mp3
check-presente.mp3
click.mp3
complete-fanfare.mp3
notify-justificado.mp3
warning-retardo.mp3
```

**Todos del flujo de asistencia**. Los 9 sonidos del dashboard (`xp-gain`, `xp-big-gain`, `xp-lose`, `hp-gain`, `hp-lose`, `success`, `error`, `complete`) **no existen**.

**Conclusión para reescritura:**
- O completar los archivos faltantes
- O remover las referencias en código que apunten a sonidos inexistentes
- O migrar a Web Audio API beeps (como ya hace el widget de salidas para la alerta de tiempo excedido).

---

## XP y HP — Sistema de gamificación

| Métrica | Rango | Default | Cap |
|---------|-------|---------|-----|
| XP (`alumno.xp`) | 0 a sin tope nominal | 0 | Hardcoded **10000** en frontend (barra de progreso del ranking) y en script `importarPlickers` (cap explícito). |
| HP (`alumno.salud`) | 0 a 100 | 100 | 100 por validator del schema. |

- **Niveles**: hubo sistema de niveles (`Math.floor(xp/100)+1`), está **comentado/desactivado** en el modelo.
- **HP por ausencia**: no automático. El visualizador-rpg muestra `hpPerdido: 5` por ausencia, pero es ficticio (ver `docs/features/visualizador-rpg.md`).
- **Cambios de XP/HP siempre crean un `Ajuste`** con `visibleParaAlumno: true` (ver `docs/modelos.md` — sección `Ajuste`).
- **Reglas de confirmación** (en el vault padre): restar más de 500 XP o 30 HP requiere confirmación al usuario.

---

## Modo clase activa

Estado del frontend (no del backend) que indica que la clase del grupo X está en curso.

- **Almacenado en**: `sessionStorage.claseActiva`.
- **Iniciado por**: `asistencia.html` al finalizar la toma de lista exitosamente.
- **Estructura:**
  ```json
  {
    "activa": true,
    "grupoId": "<ObjectId>",
    "fechaInicio": "<ISO>",
    "asistencias": { "<alumnoId>": { "estado", "alumnoId", "nombreCompleto" } }
  }
  ```
- **Consumido por:** `dashboard.html` (cambia "Tomar lista" por "Finalizar clase", muestra estado en cada tarjeta).
- **Limpiado por:** botón "Finalizar clase" en el dashboard. También llama a `POST /api/grupos/:id/incrementar-sesion` y `POST /api/salidas/cerrar-grupo/:grupoId`.

Detalles completos: `docs/asistencia.md`, `docs/dashboard.md`.

---

## Configuración del frontend en `localStorage`

| Key | Tipo | Default | Uso |
|-----|------|---------|-----|
| `umbralSalidaMinutos` | number | `10` | Minutos a partir de los cuales el widget de salidas activa la alerta. |

Otras configuraciones se pueden agregar siguiendo el mismo patrón (sin schema, leer con default).

---

## Tipos enumerados (recordatorio rápido)

| Concepto | Valores |
|----------|---------|
| Estado de asistencia | `presente`, `ausente`, `retardo`, `justificado` |
| Tipo de salida | `baño`, `enfermería`, `agua`, `otros` |
| Estado de salida | `activa`, `completada`, `no_regreso` |
| Tipo disciplinario | `indisciplina`, `teléfono`, `dormido`, `otros`, `falta_grupal` |
| Tipo de evento (discriminator) | `Salida`, `Disciplinario`, `CalificacionActividad` |
| Tipo de ajuste | `xp`, `hp` |
| Preferencia de nombre | `nombre`, `apellido`, `completo` |
| Avatar config | `set1`, `set2`, `set3`, `set4` (no usado) |
| Día de la semana (Grupo.horario) | `Lunes`, `Martes`, `Miércoles`, `Jueves`, `Viernes`, `Sábado` (con acentos) |
| Día de la semana (monitor-config) | `Lunes`, `Martes`, `Miercoles`, `Jueves`, `Viernes`, `Sabado` (sin acentos) |
| Registrado por (salida) | `esp32`, `manual` |
| Tendencia (snapshot stats) | `subiendo`, `bajando`, `estable`, `sin_datos` |

> Inconsistencia: los días de la semana usan diferentes convenciones de acentos según el contexto. Cuidado al unificar.
