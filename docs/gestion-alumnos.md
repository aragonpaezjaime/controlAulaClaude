# Página: gestion-alumnos.html

CRUD de alumnos del grupo: crear, editar, desactivar y buscar.

URL: `/gestion-alumnos.html` (opcional `?grupo=<grupoId>` para preseleccionar).

## Layout

```
┌─────────────────────────────────────────────┐
│  Header + botón ← Volver al Dashboard       │
├─────────────────────────────────────────────┤
│  Filtros: Grupo │ Búsqueda │ Toggle Activos │
├─────────────────────────────────────────────┤
│  Panel de estadísticas                      │
├─────────────────────────────────────────────┤
│  Botón "+ Nuevo alumno"                     │
├─────────────────────────────────────────────┤
│  Grid de tarjetas de alumno                 │
└─────────────────────────────────────────────┘
```

## Filtros

| Filtro | Tipo | Comportamiento |
|--------|------|----------------|
| Grupo | `<select>` | Recarga la lista vía API al cambiar |
| Buscar por nombre | `<input>` | Filtrado **client-side** sobre la lista cargada |
| Activos/inactivos | toggle | Muestra/oculta alumnos con `activo: false` |

## Tarjeta de alumno

Muestra nombre completo, grupo, XP, HP y botones:
- **Editar** → modal de edición.
- **Desactivar** → modal de confirmación (soft delete).

## Modales

### Crear alumno
- Campos: `nombre`, `apellidos`, grupo (preseleccionado al actual), XP inicial (opcional, default 0), salud inicial (opcional, default 100).
- Submit → `POST /api/alumnos`.

### Editar alumno
- Carga datos vía `GET /api/alumnos/:id`.
- Permite editar todos los campos incluido el grupo (cambio de grupo se hace vía `PUT`, no por el endpoint `cambiar-grupo`).
- Submit → `PUT /api/alumnos/:id`.

### Desactivar alumno
- Confirmación con nombre del alumno y botón **disabled** hasta confirmar.
- Submit → `DELETE /api/alumnos/:id` (soft delete: marca `activo: false`).
- El alumno deja de aparecer en listas a menos que se active el toggle de inactivos.

## API consumida

| Operación | Endpoint |
|-----------|----------|
| Poblar select de grupos | `GET /api/grupos` |
| Cargar alumnos del grupo | `GET /api/alumnos?grupo=<id>` |
| Crear alumno | `POST /api/alumnos` |
| Cargar datos para editar | `GET /api/alumnos/:id` |
| Actualizar alumno | `PUT /api/alumnos/:id` |
| Desactivar (soft delete) | `DELETE /api/alumnos/:id` |

> **Nota:** existe `PATCH /api/alumnos/:id/cambiar-grupo` en el backend, pero
> esta página no lo usa — el cambio de grupo se hace incluyendo `grupo` en el
> body del `PUT`.

## Detalles relacionados
- API completa de alumnos: `docs/api.md` (sección `/api/alumnos`).
- Carga masiva de alumnos: ver `students.csv` y scripts de importación en `scripts/`.
