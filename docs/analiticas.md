# Página: analiticas.html

Dashboard global de métricas agregadas de **todos los grupos**. Vista de solo
lectura con gráficas y tops.

URL: `/analiticas.html` (sin parámetros — agrega datos de todos los grupos).

## Paneles

| Panel | Métrica |
|-------|---------|
| Asistencia por grupo | % asistencia por grupo |
| Salidas del aula por grupo | total y duración promedio |
| Salidas por tipo | distribución global baño/agua/enfermería/otros |
| Salidas por día de la semana | tendencia semanal |
| Tendencia semanal de salidas | serie temporal |
| Duración promedio de salidas | min por grupo |
| XP promedio por grupo | comparativa |
| Distribución de XP por grupo | min/promedio/max |
| Top 10 alumnos con más salidas | ranking |
| Top 10 alumnos con más ausencias | ranking |

## API consumida

`GET /api/analiticas` — un solo request que devuelve todos los datos agregados.

Devuelve `{ datos: { resumen, asistenciaGrupos, salidasGrupos, salidasPorTipo, salidasDia, salidasSemana, topSalidasAlumnos, topAusenciasAlumnos, xpGrupos, duracionGrupos, disciplinarios } }`.

Detalle del shape en `docs/api.md` (sección `/api/analiticas`).

## Detalles para reescritura

1. **Excluye grupos de prueba** (`PRUEBA`, `PRUEBA2`) hardcoded en el controller. Mover a configuración si crece la lista.
2. **Sin filtros por fecha**: agrega todo el histórico. Considerar agregar rango de fechas para análisis por periodo.
3. **Sin paginación**: tops están fijos en 10.

## Detalles relacionados
- API: `docs/api.md` (sección `/api/analiticas`).
- Acceso desde: botón "Analíticas" en `index.html`.
