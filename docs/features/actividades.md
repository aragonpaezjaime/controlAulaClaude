# Feature: Sistema de Actividades

Calificaciones de actividades con conversión a XP del alumno mediante regla de tres.

## Modelo de datos

- **`Actividad`**: `{ titulo, descripcion, grupo, puntosMaximos (1-10000), fecha, activa }`.
  `puntosMaximos` se fija al crear y **no se puede editar** después (evita alterar XP ya otorgado).
- **`EventoActividad`** (subtipo de `Evento`): `{ alumno, actividad, calificacion (0-15), xpGanado, feedback, fecha }`.

## Fórmula de XP

```
XP_ganado = round( (calificacion / 10) * puntosMaximos )
```

- Rango válido de calificación: `0` a `15` (permite puntos extra > 10).
- Calificaciones `0` no se guardan a menos que ya existiera una calificación previa (evita registrar ceros accidentales).

## Autoguardado de calificaciones

- Calificaciones y feedback se guardan individualmente al **blur** del input,
  sin botón global de guardar.
- Frontend llama `POST /api/actividades/:actividadId/calificar` con un array de **un solo elemento**:
  `{ calificaciones: [{ alumnoId, calificacion, feedback }] }`.
- Vista previa de XP en tiempo real mientras el usuario escribe (`xp-preview-{alumnoId}`).
- Indicador de estado por fila (`status-{alumnoId}`):
  - ⏳ guardando (`saving`)
  - ✅ guardado (`saved`, visible 3s)
  - ❌ error
- Aplicado a los campos: `calificacion` y `feedback`.

## Comportamiento del backend al calificar

`actividadController.calificarActividad`:

1. Valida que `calificacion` sea número entre 0 y 15.
2. Si **ya existe** `EventoActividad` para `{alumno, actividad}`:
   - Calcula `diferenciaXP = xpGanadoNuevo - xpGanadoAnterior`.
   - Actualiza el `EventoActividad` (calificación, xpGanado, feedback, fecha).
   - Suma `diferenciaXP` al `alumno.xp` (puede ser negativo).
3. Si **no existe**: crea `EventoActividad` y suma `xpGanado` al `alumno.xp`.
4. Procesa en batch: devuelve `{ exitosos: [...], errores: [...] }` sin abortar la operación entera ante errores individuales.

> Implicación para reescritura: el endpoint debe ser idempotente respecto al XP del alumno. Recalificar no duplica XP — solo aplica la diferencia.

## Navegación entre actividades (vista de revisión)

- Barra sticky con botones **Anterior / Siguiente**.
- Preserva la posición de scroll al cambiar de actividad.
- Actividades ordenadas por `fechaCreacion` ascendente.

## Mini-actividades en tarjetas de alumno (dashboard.html)

- Stat-box "Actividades" con id `mini-act-{id}` en cada tarjeta.
- Función: `cargarMiniActividades`.
- **Cache** `actividadesGrupoCache`: lista de actividades del grupo se carga **una sola vez** vía `GET /api/actividades/grupo/:grupoId`.
- Por cada alumno consulta:
  `GET /api/actividades/alumno/:alumnoId/calificaciones`.

### Semáforo visual (18x18px por actividad)

| Icono | Clase CSS | Condición |
|-------|-----------|-----------|
| ✓ verde | `act-ok` | calificación ≥ 9 |
| ◐ amarillo | `act-mid` | calificación 6-8 |
| ✗ rojo | `act-miss` | sin calificar o < 6 |

- Tooltip con nombre de la actividad y calificación.
- Máximo 6 iconos por fila (flex-wrap con max-width).

## Importación masiva (Plickers)

Existe un flujo paralelo de creación de actividades vía CSV de Plickers:
`POST /api/importar/plickers`. Crea una `Actividad` y `EventoActividad` por alumno,
usando la misma fórmula de XP. Ver `docs/api.md` (sección `/api/importar`).
