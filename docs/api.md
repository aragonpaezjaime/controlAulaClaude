# API Endpoints

## Grupos y alumnos
- `GET/POST /api/grupos`
- `GET/POST /api/alumnos`

## Eventos y XP
- `POST /api/eventos/*` — registrar eventos (salida, disciplina, etc.)
- `POST /api/xp/alumno/:id/ajustar-xp` — modificar XP

## Asistencia
- `POST /api/asistencia/grupo/auto-guardar` — guardar asistencias

## Salidas
Ver `features/salidas.md`

## Actividades
- `GET /api/actividades/grupo/:grupoId` — actividades del grupo
- `GET /api/actividades/alumno/:alumnoId/calificaciones` — calificaciones de un alumno

## Progreso
- `GET /api/progreso/visualizador/:alumnoId` — datos para visualizador RPG (ver `features/visualizador-rpg.md`)
