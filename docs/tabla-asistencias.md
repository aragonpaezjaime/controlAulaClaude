# Página: tabla-asistencias.html

Visualización histórica de asistencias del grupo en formato matriz
(alumnos × fechas). Permite también **justificar faltas** retroactivamente,
individualmente o por rango.

URL: `/tabla-asistencias.html?grupo=<grupoId>` (obligatorio).

## Layout

```
┌──────────────────────────────────────────────────────────┐
│  Header + botón ← Volver                                 │
├──────────────────────────────────────────────────────────┤
│  Filtros: Fecha inicio │ Fecha fin                       │
│  Botones: Última semana │ Cargar tabla │ Justificar      │
├──────────────────────────────────────────────────────────┤
│  Tabla: filas=alumnos, columnas=fechas, celdas=estado    │
├──────────────────────────────────────────────────────────┤
│  Panel de justificación (oculto, se muestra al pedir)    │
└──────────────────────────────────────────────────────────┘
```

## Tabla

- **Filas:** un alumno por fila (ordenados por apellidos).
- **Columnas:** una fecha por columna en el rango seleccionado.
- **Celdas:**
  - `null` si no hubo registro ese día.
  - Si hubo asistencia(s): muestra el estado (puede haber múltiples por día con su hora).
  - Click en una celda de tipo `ausente` permite **justificar individualmente**.
- Columna final por alumno: resumen (`total, presente, ausente, retardo, justificado`).

## Filtros y botones

- **Fecha inicio / Fecha fin** — rango (default: últimos 7 días si no se setea).
- **Última semana** — botón rápido para resetear el rango.
- **Cargar tabla** — dispara la consulta.
- **Justificar** — abre panel para justificar faltas de un alumno en un rango.

## Panel de justificación

- Selecciona alumno + rango de fechas + motivo.
- Submit → `PATCH /api/asistencia/alumno/:alumnoId/justificar` con `{ fechaInicio, fechaFin, motivo }`.
- Justifica **todas** las ausencias del alumno en ese rango (las cambia a `justificado`).

### Justificación individual (desde la tabla)
- Click en celda `ausente` → confirma motivo → `PATCH /api/asistencia/:asistenciaId/justificar-individual`.

## API consumida

| Operación | Endpoint |
|-----------|----------|
| Cargar tabla | `GET /api/asistencia/grupo/:grupoId/tabla?fechaInicio=&fechaFin=` |
| Lista de alumnos del grupo | `GET /api/grupos/:grupoId/alumnos` |
| Justificar rango | `PATCH /api/asistencia/alumno/:alumnoId/justificar` |
| Justificar individual | `PATCH /api/asistencia/:asistenciaId/justificar-individual` |

## Detalles para reescritura

1. **Múltiples asistencias por día son posibles** (el endpoint `tabla` las devuelve como array). El frontend muestra todas con su hora.
2. **Justificación individual solo aplica a estado `ausente`** — el backend rechaza con 400 si está en otro estado.
3. **Sin paginación**: si el rango es muy largo, la tabla puede crecer mucho horizontalmente. Considerar virtualización.

## Detalles relacionados
- Toma de lista (entrada de datos): `docs/asistencia.md`.
- API completa: `docs/api.md` (sección `/api/asistencia`).
