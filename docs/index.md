# Página: index.html

Punto de entrada de la app. Muestra el grid de grupos disponibles y permite
acceder a herramientas globales (admin, backup, analíticas).

URL: `/` (raíz).

## Layout

```
┌────────────────────────────────────────────────────────┐
│  Header                                                │
│  Botones: Admin grupos │ Exportar puntos │ Analíticas  │
├────────────────────────────────────────────────────────┤
│  Grid de tarjetas de grupo                             │
└────────────────────────────────────────────────────────┘
```

## Tarjeta de grupo

Cada tarjeta muestra:
- Encabezado: `<grado>°<grupo>` (p. ej. `2°B`)
- 📚 Materia
- 📅 Ciclo escolar
- 📊 Clases impartidas (`sesionesImpartidas`)
- Etiqueta de nivel

Click en cualquier parte de la tarjeta → `dashboard.html?grupo=<id>`.

## Botones globales

| Botón | Acción |
|-------|--------|
| Admin grupos | Abre `admin-grupos.html` (CRUD de grupos) |
| Exportar puntos | Descarga CSV — redirect a `GET /api/backup/exportar-puntos` |
| Analíticas | Abre `analiticas.html` |

## API consumida

| Operación | Endpoint |
|-----------|----------|
| Listar grupos | `GET /api/grupos` |
| Exportar backup CSV | `GET /api/backup/exportar-puntos` (download directo) |

## Detalles para reescritura

1. **Texto hardcoded del nivel**: si `grupo.nivel === 'Secundaria'`, la tarjeta muestra `"Secundaria técnica #50"`. Para otros niveles muestra el valor crudo. Considerar mover a configuración.
2. **No hay filtros ni búsqueda** en el listado — si el número de grupos crece mucho, evaluar agregarlos.
3. **Solo lista grupos activos**: el endpoint `GET /api/grupos` por defecto devuelve todos; la página no filtra explícitamente por `activo: true`. Si hay grupos desactivados, aparecerán salvo que el backend o el query los excluya.

## Detalles relacionados
- CRUD de grupos: `admin-grupos.html`.
- Dashboard del grupo: `docs/dashboard.md`.
- Backup CSV: `docs/api.md` (sección `/api/backup`).
