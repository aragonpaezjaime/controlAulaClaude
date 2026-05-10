# Sistema de Actividades

## Autoguardado
- Calificaciones se guardan individualmente al salir del input (blur), sin botón global
- Indicador de estado por fila: ⏳ guardando, ✅ guardado (3s), ❌ error
- Aplicado a campos: `calificacion` y `feedback`

## Navegación
- Barra sticky de navegación entre actividades (Anterior/Siguiente) preserva scroll
- Actividades ordenadas por `fechaCreacion asc` para navegación

## Mini-actividades en tarjetas de alumno (dashboard.html)
- Stat-box "Actividades" con id `mini-act-{id}`
- Función `cargarMiniActividades`
- Cache: `actividadesGrupoCache` carga UNA vez vía `GET /api/actividades/grupo/:grupoId`
- Para cada alumno consulta `GET /api/actividades/alumno/:alumnoId/calificaciones`
- Cuadrito compacto (18x18px) por actividad:
  - ✓ verde (`act-ok`): calificación >= 9
  - ◐ amarillo (`act-mid`): calificación 6-8
  - ✗ rojo (`act-miss`): sin calificar o < 6
- Tooltip con nombre y calificación
- Máximo 6 iconos por fila (flex-wrap con max-width)
