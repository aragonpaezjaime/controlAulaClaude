# Control de Aula

Sistema de control de aula que permite gestionar asistencias, actividades, puntos de experiencia XP, puntos de disciplina HP y salidas del aula.

## Stack
- Backend: Node.js + Express
- Base de datos: MongoDB con Mongoose
- Frontend: HTML/CSS/JS vanilla

Para más detalles, lee `docs/stack.md`.

## Páginas Principales del Frontend
- `index.html` — Selección de grupos
  - Detalles: `docs/index.md`
- `admin-grupos.html` — CRUD de grupos (alta, edición, duplicación, desactivación/reactivación)
  - Detalles: `docs/admin-grupos.md`
- `analiticas.html` — Dashboard global de métricas (consume `GET /api/analiticas`)
  - Detalles: `docs/analiticas.md`
- `dashboard.html` — Vista principal del grupo con tarjetas de alumnos + widget de salidas
  - Detalles: `docs/dashboard.md`
- `pantalla-grupo.html` — Modo proyector (vista pública para mostrar en el aula)
  - Detalles: `docs/pantalla-grupo.md`
- `asistencia.html` — Toma de lista con modo clase activa
  - Detalles: `docs/asistencia.md`
- `tabla-asistencias.html` — Visualización histórica (matriz alumnos × fechas) + justificación de faltas
  - Detalles: `docs/tabla-asistencias.md`
- `gestion-alumnos.html` — CRUD de estudiantes
  - Detalles: `docs/gestion-alumnos.md`
- `ranking.html` — Tabla de posiciones por XP
  - Detalles: `docs/ranking.md`
- `historial.html` — Eventos del grupo
  - Detalles: `docs/historial.md`
- `actividades.html` — Gestión de actividades con autoguardado y navegación sticky
  - Detalles: `docs/actividades.md`

## Otros documentos clave
- API REST: `docs/api.md`
- Modelos Mongoose (schemas completos): `docs/modelos.md`
- Conceptos del dominio (claveZipGrade, numeroLista, etc.): `docs/conceptos.md`
- Infraestructura / deploy: `docs/infra.md`
- ESP32 (sensores de salidas): `docs/esp32.md`
- Índice completo de documentación: `docs/index.md`

## Reglas de planeación
- Antes de elaborar el plan final, enlistar todas las asunciones tomadas y pedir autorización una por una. Si una asunción es rechazada por el usuario y eso invalida las siguientes, detener las preguntas y rehacer el plan desde cero.

## Reglas de Commits — OBLIGATORIA
- Antes de ejecutar un plan, pregunta por el nombre que tendrá el branch.
- Después de crear el branch, hacer:
  `git add -A && git commit -m "snapshot antes de: <descripción breve>"`
- Los commits deben estar en español y seguir formato `<tipo>: <descripción>`. Tipos: feat, fix, refactor, docs, style, test, chore.
- Después de cada cambio que deje el sistema en un estado funcional verificado (servidor arranca sin errores, endpoint modificado responde correctamente, página carga sin errores en consola), crear un commit.
- Si por alguna razón no se puede hacer commit (repo no inicializado, conflictos, etc.), avisar al usuario antes de continuar.

## Punteros a documentación específica
- Cuando trabajes en actividades, lee `docs/features/actividades.md`
- Cuando trabajes en salidas, lee `docs/features/salidas.md`
- Cuando trabajes en visualizador-rpg, lee `docs/features/visualizador-rpg.md`
