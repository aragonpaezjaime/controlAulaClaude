# Página: pantalla-grupo.html

**Modo proyector** — vista pública para mostrar en el aula. Layout fijo de 3
columnas con datos del grupo: ranking, salud y actividades.

URL: `/pantalla-grupo.html?grupo=<grupoId>` (obligatorio).

## Layout (3 columnas)

```
┌───────────────────────────────────────────────────────────┐
│  Header: nombre del grupo │ sesiones │ fecha │ ⛶ FS       │
├──────────────────┬──────────────────┬─────────────────────┤
│  Top 3 XP        │  Top Salidas     │  Avance en          │
│  (podio)         │  (top 10)        │  Actividades        │
│                  │  Tiempo Fuera    │                     │
│  Ranking 4-10    │  (top 10)        │  Asistencia         │
│  (lista)         │  Datos Reflexión │  (resumen)          │
└──────────────────┴──────────────────┴─────────────────────┘
```

## Paneles

### Columna izquierda
- **Top 3 XP**: podio con los 3 alumnos con más XP del grupo.
- **Ranking 4–10**: lista de los siguientes 7.

### Columna central
- **🚪 Top Salidas**: top 10 alumnos con más salidas del semestre (lista
  estilo ranking; los 3 primeros con borde dorado/plata/bronce).
- **⏱️ Tiempo Total Fuera**: top 10 alumnos por minutos acumulados fuera
  del aula (formato `Nm` o `Hh Mm`).
- **Datos para Reflexionar**: lista narrativa de datos destacados.

### Columna derecha
- **Avance en Actividades**: lista de actividades del grupo con su progreso/estadísticas.
- **Asistencia**: resumen visual (% presentes, ausentes, etc.).

## Header

- Nombre del grupo
- Contador de sesiones impartidas
- Fecha actual
- Botón ⛶ — pantalla completa (Fullscreen API del navegador)

## API consumida (en paralelo)

| Endpoint | Uso |
|----------|-----|
| `GET /api/grupos/:grupoId` | Datos del grupo |
| `GET /api/xp/grupo/:grupoId/ranking` | Ranking para podio y lista |
| `GET /api/actividades/grupo/:grupoId` | Actividades del grupo |
| `GET /api/asistencia/grupo/:grupoId/tabla?fechaInicio=...&fechaFin=...` | Matriz de asistencia para resumen |
| `GET /api/actividades/:actividadId/estadisticas` | Por cada actividad, sus stats |
| `GET /api/salidas/informe/:grupoId?desde=...&hasta=...` | Informe por alumno con `totalSalidas` y `duracionTotal` (min) para los paneles de salidas |

El rango de asistencia va de `inicioSemestre` hasta `hoy`.

## Detalles para reescritura

1. **Sin auto-refresh**: la página se carga una vez; no actualiza datos automáticamente. Si se proyecta varias horas, considerar polling.
2. **Pensada para fullscreen**: el layout asume pantalla grande (proyector). En móvil no se ve bien (intencional).
3. **`inicioSemestre` hardcoded en el código del cliente** — verificar y mover a configuración si cambia el ciclo.
4. **N+1 calls**: por cada actividad hace un request adicional de estadísticas. Si hay muchas actividades, considerar endpoint batch.

## Detalles relacionados
- Acceso desde: botón "Pantalla grupo" en `dashboard.html`.
- API completa: `docs/api.md`.
