# Página: historial.html

Vista cronológica de todos los eventos del grupo: salidas, calificaciones y
eventos disciplinarios. Filtrable por tipo, alumno y rango de fechas.

URL: `/historial.html?grupo=<grupoId>` (obligatorio).

## Layout

```
┌──────────────────────────────────────────────────────────┐
│  Header + botón ← Volver                                 │
├──────────────────────────────────────────────────────────┤
│  Filtros: Tipo │ Alumno │ Fecha inicio │ Fecha fin       │
│  Botones: Limpiar │ Aplicar                              │
├──────────────────────────────────────────────────────────┤
│  Estadísticas: Total │ Salidas │ Disciplinarios │ Califs │
├──────────────────────────────────────────────────────────┤
│  Tabla de eventos                                        │
└──────────────────────────────────────────────────────────┘
```

## Filtros

| Filtro | Tipo | Valores |
|--------|------|---------|
| Tipo de evento | `<select>` | (todos), `Salida`, `Disciplinario`, `CalificacionActividad` |
| Alumno | `<select>` | (todos) o un alumno del grupo |
| Fecha inicio | `<input type="date">` | default: hace 7 días |
| Fecha fin | `<input type="date">` | default: hoy |

- Por defecto la página carga con los **últimos 7 días**.
- Botón **Limpiar** resetea filtros (no recarga datos).
- Botón **Aplicar** dispara la consulta.

## Tabla de eventos

Columnas:
1. **Fecha** (formato `dd/mm/yyyy hh:mm` en es-MX)
2. **Tipo** — badge coloreado:
   - 🚪 Salida
   - ⚠️ Disciplina
   - 📝 Calificación
3. **Alumno** — círculo con número de lista + nombre completo
4. **Detalles** — según tipo:
   - Salida: `<tipoSalida> ✓` (completada) o `<tipoSalida> ⏳` (sin regreso)
   - Disciplinario: `<tipoDisciplina> (-X HP)`
   - Calificación: `Cal: X (+Y XP)`
5. **Observaciones** — texto libre del evento (truncado a 300px)

## Panel de estadísticas

Se actualiza con cada consulta. Muestra contadores devueltos por el backend:
- Total de eventos
- Salidas
- Disciplinarios
- Calificaciones

## API consumida

| Operación | Endpoint |
|-----------|----------|
| Poblar select de alumnos | `GET /api/grupos/:grupoId/alumnos` |
| Cargar eventos filtrados | `GET /api/eventos/historial?grupoId=&alumnoId=&tipoEvento=&fechaInicio=&fechaFin=` |

El endpoint devuelve `{ data: [eventos...], estadisticas: { total, salidas, disciplinarios, calificaciones } }`.

## Detalles relacionados
- API completa de eventos: `docs/api.md` (sección `/api/eventos`).
- Para historial específico de un alumno en el portal del estudiante: `GET /api/estudiante/historial/:alumnoId` (solo ajustes XP/HP visibles).
