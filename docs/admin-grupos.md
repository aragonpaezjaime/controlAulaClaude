# Página: admin-grupos.html

CRUD completo de grupos: crear, editar, duplicar, desactivar y reactivar.
Punto de entrada desde `index.html` (botón "Admin grupos") o navegando a `/admin-grupos.html`.

## Layout

```
┌─────────────────────────────────────────────────┐
│  Header + botones ← Inicio │ ➕ Crear grupo     │
├─────────────────────────────────────────────────┤
│  Grid de tarjetas de grupo                      │
│  (incluye activos e inactivos)                  │
└─────────────────────────────────────────────────┘
```

## Tarjeta de grupo

Cada tarjeta muestra:
- Nombre completo (`<grado><grupo> - <materia>`)
- Datos del grupo (nivel, ciclo, sesiones impartidas)
- Acciones:
  - **📊 Dashboard** → `dashboard.html?grupo=<id>`
  - **✏️ Editar** → modal de edición
  - **📋 Duplicar** → modal de duplicación
  - **🗑️ Eliminar** (si está activo) — soft delete
  - **♻️ Reactivar** (si está inactivo)

## Modales

### Crear grupo
- Campos: `grado`, `grupo`, `nivel`, `materia`, `horario`, `cicloEscolar`.
- Submit → `POST /api/grupos`.

### Editar grupo
- Campos editables del modelo.
- Submit → `PUT /api/grupos/:id` con body parcial.

### Duplicar grupo
- Input: `nuevoIdentificador`.
- Crea copia del grupo con nuevo identificador (mismo grado/nivel/materia/etc, sesionesImpartidas resetea a 0).
- Submit → `POST /api/grupos/:id/duplicar`.

## Acciones inline

- **Eliminar** → `DELETE /api/grupos/:id` (soft delete: `activo: false`).
- **Reactivar** → `PUT /api/grupos/:id` con `{ activo: true }`.

## API consumida

| Operación | Endpoint |
|-----------|----------|
| Listar todos los grupos | `GET /api/grupos` |
| Crear | `POST /api/grupos` |
| Editar | `PUT /api/grupos/:id` |
| Duplicar | `POST /api/grupos/:id/duplicar` |
| Desactivar | `DELETE /api/grupos/:id` |
| Reactivar | `PUT /api/grupos/:id` con `{ activo: true }` |

## Detalles para reescritura

1. **Lista activos e inactivos** mezclados. El botón cambia según `grupo.activo`. Si el listado crece, considerar filtro/tabs.
2. **Validación de duplicados**: el backend rechaza con 400 si el `nuevoIdentificador` ya existe en el mismo ciclo y nivel.
3. **`sesionesImpartidas` se resetea a 0** al duplicar — comportamiento intencional.

## Detalles relacionados
- API completa de grupos: `docs/api.md` (sección `/api/grupos`).
- Selección de grupo para entrar al dashboard: `docs/index.md`.
