# Página: ranking.html

Tabla de posiciones del grupo por XP acumulado. Vista de solo lectura.

URL: `/ranking.html?grupo=<grupoId>` (obligatorio — sin él redirige a `/`).

## Layout

```
┌────────────────────────────────────────────────────┐
│  Header: 🏆 Ranking del Grupo + botón ← Volver     │
├────────────────────────────────────────────────────┤
│  Stats: Alumnos │ XP promedio │ HP promedio        │
├────────────────────────────────────────────────────┤
│  Lista de ranking (1 fila por alumno)              │
└────────────────────────────────────────────────────┘
```

## Fila de ranking

Por cada alumno se muestra:
- **Posición** — medalla para top 3:
  - 1° → 🥇
  - 2° → 🥈
  - 3° → 🥉
  - 4°+ → número
- **Círculo de número de lista** (avatar visual)
- **Nombre completo**
- **⚡ XP Total**
- **❤️ HP**
- **Barra de progreso** sobre `xpMaximo = 10000` (hardcoded). Texto: `<xp>/10000 XP`.

Las 3 primeras filas reciben clase `top-3` (resalte visual).

## Panel de estadísticas

Datos calculados por el backend:
- Total de alumnos
- XP promedio
- HP promedio

## API consumida

`GET /api/xp/grupo/:grupoId/ranking`

Devuelve:
```json
{
  "estadisticas": { "totalAlumnos", "xpPromedio", "hpPromedio" },
  "data": [
    { "posicion", "alumnoId", "nombreCompleto", "numeroLista", "xp", "hp" }
  ]
}
```

- Default del backend: `limite=50` alumnos. Esta página no envía `?limite=`.
- Ordenado por XP descendente.

## Detalles para reescritura

1. **`xpMaximo = 10000` hardcoded** en el frontend para la barra de progreso. Si cambia el rango de XP, mover a configuración.
2. **Sin paginación**: muestra hasta 50 alumnos (límite del backend). Grupos más grandes no se ven completos.
3. **Sin filtros**: no se puede filtrar por activos, por rango de XP, ni por subgrupo.

## Detalles relacionados
- Ranking visto desde el portal del alumno: `GET /api/estudiante/ranking/:grupoId` (incluye más estadísticas: `xpMaximo`, `xpMinimo`, etc.).
- API completa: `docs/api.md` (sección `/api/xp`).
