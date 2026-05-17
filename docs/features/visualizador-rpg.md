# Feature: Visualizador RPG

> ⚠️ **Estado: solo backend, sin frontend implementado.**
>
> El endpoint `GET /api/progreso/visualizador/:alumnoId` existe y devuelve
> datos formateados, pero **ninguna página del frontend lo consume** (no hay
> referencias en `public/`). El timeline real que usa el dashboard se
> alimenta de otros endpoints (calificaciones, eventos disciplinarios).
>
> Este doc describe lo que el endpoint ya entrega, para cuando se decida
> construir la vista correspondiente.

## Ruta
`GET /api/progreso/visualizador/:alumnoId`

## Propósito (diseño)
Vista narrativa tipo RPG del progreso de un alumno: una timeline unificada
de "batallas" (actividades calificadas), "daño" (eventos disciplinarios y
ausencias) y stats agregados.

## Comportamiento del backend

Unifica tres fuentes en un array `eventos` ordenado por fecha ascendente:

| Tipo | Origen | Campos |
|------|--------|--------|
| `actividad` | `EventoActividad` | `nombre, xpObtenido, xpMaximo, calificacion, calificacionMaxima (=10), fecha` |
| `disciplinario` | `EventoDisciplinario` | `tipoDisciplina, hpPerdido (=puntosDescontados), fecha` |
| `ausencia` | `Asistencia` (estado=`ausente`) | `hpPerdido: 5` (hardcoded, **solo visual**), `fecha` |

## Stats que devuelve

- `xpFinal`: `alumno.xp` actual
- `hpFinal`: `alumno.salud` actual
- `totalBatallas`: count de `EventoActividad`
- `batallasGanadas`: count de `EventoActividad` con `xpGanado > 0`
- `rachaMaxima`: máxima racha consecutiva de batallas ganadas

## Datos del alumno incluidos
`{ id, nombre, grupo (formato "gradoGrupo"), avatar, avatarConfig }`.

## Advertencias para implementar el frontend

1. **El `hpPerdido: 5` por ausencia es ficticio** — el backend NO descuenta HP al registrar una ausencia. Es solo un valor de visualización para que la timeline RPG tenga sentido narrativo. La suma de "daño" mostrada no coincidirá con el HP real del alumno.
2. **No es una reconstrucción histórica del HP/XP**: para gráficas históricas reales usar `GET /api/progreso/estudiante/:claveZipGrade/completo` (que sí lee snapshots).
3. **Endpoint identifica por `_id`**, no por `claveZipGrade` (a diferencia del resto de `/api/progreso`). Inconsistencia heredada.

## Detalles relacionados
- Modal "Timeline" del dashboard (alternativa actual): muestra calificaciones del alumno usando `GET /api/actividades/alumno/:id/calificaciones`. Ver `docs/dashboard.md`.
- Endpoint en referencia API: `docs/api.md` (sección `/api/progreso`).
