# Página: asistencia.html

Toma de lista del grupo, alumno por alumno, con navegación rápida por teclado.
Al finalizar inicia el **modo clase activa** (estado guardado en `sessionStorage`).

## Flujo de uso

1. Llegar desde `dashboard.html` (o `index.html`) con `?grupo=<grupoId>` en la URL.
2. La página muestra al **primer alumno** del grupo y un panel lateral con resumen en vivo.
3. Para cada alumno se marca un estado y se avanza automáticamente.
4. Al completar a todos los alumnos, el botón **Finalizar** envía la asistencia al backend.
5. Se muestra una pantalla de resumen con listas de ausentes, retardos y justificados.

## Estados de asistencia
- `presente`
- `ausente`
- `retardo`
- `justificado`

## Controles

### Botones
- Cuatro botones grandes para marcar estado del alumno actual.
- **Anterior / Siguiente** — navegación entre alumnos.
- **Finalizar** — visible solo cuando todos los alumnos tienen estado asignado.

### Atajos de teclado
| Tecla | Acción |
|-------|--------|
| `P` | Marcar Presente |
| `A` | Marcar Ausente |
| `R` | Marcar Retardo |
| `J` | Marcar Justificado |
| `←` | Alumno anterior |
| `→` | Alumno siguiente |

## Panel lateral (en vivo)
Tres secciones que se actualizan al marcar:
- Ausentes
- Retardos
- Justificados

## Pantalla de resumen (post-finalizar)
- Contadores totales de ausentes, retardos y justificados.
- Listas con el nombre de cada alumno en cada categoría.
- Botón para volver al dashboard del grupo.

## Modo clase activa

Al finalizar la toma de lista exitosamente, se guarda en `sessionStorage` un objeto:

```json
{
  "activa": true,
  "grupoId": "<ObjectId>",
  "fechaInicio": "<ISO>",
  "asistencias": { "<alumnoId>": { "estado", "alumnoId", "nombreCompleto" } }
}
```

Otras páginas (dashboard, ranking, etc.) consultan `sessionStorage.claseActiva`
para saber qué grupo está activo y ocultar banners de "lista pendiente".

## API consumida
- `POST /api/asistencia/grupo` — envío final con todas las asistencias del grupo.
  - Body: `{ grupoId, asistencias: [{ alumnoId, estado, ... }], fecha }`

> **Nota:** existe también `POST /api/asistencia/grupo/auto-guardar` (upsert)
> en el backend, pero esta página usa el endpoint de cierre simple. El upsert
> está disponible para flujos futuros de guardado incremental.

## Páginas y documentos relacionados
- `tabla-asistencias.html` — visualización histórica en matriz alumnos × fechas.
- Monitor de módulos que sugiere tomar lista: `docs/monitor-clase.md`.
- API completa de asistencia: `docs/api.md` (sección `/api/asistencia`).
