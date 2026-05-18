# Página: dashboard.html

Vista principal de un grupo. Hub central desde donde se accede a casi todas
las acciones del aula: tarjetas de alumnos, salidas activas, ranking, historial,
actividades, y el flujo de clase activa.

URL: `/dashboard.html?grupo=<grupoId>` (obligatorio el query param).

## Layout general

```
┌────────────────────────────────────────────────┬───────────────┐
│  Header: nombre del grupo + botonera           │  Widget       │
│  Banner monitor (avisos contextuales)          │  Salidas      │
│  Toggle vista (grid / lista / modo demo)       │  Activas      │
│  Grid/lista de tarjetas de alumno              │  (colapsable) │
└────────────────────────────────────────────────┴───────────────┘
```

## Botonera principal

Cada botón abre otra página o un modal:

| Botón | Destino |
|-------|---------|
| ← Volver a grupos | `index.html` |
| Tomar lista | `asistencia.html` (o **Finalizar clase** si hay clase activa) |
| Tabla asistencias | `tabla-asistencias.html` |
| Ranking | `ranking.html` |
| Historial | `historial.html` |
| Actividades | `actividades.html` |
| Importar Plickers | Modal de importación CSV |
| Gestionar alumnos | `gestion-alumnos.html` |
| Utilidades | Modal de utilidades |
| Pantalla grupo | `pantalla-grupo.html` (modo proyector) |

## Tarjetas de alumno

Cada tarjeta muestra al alumno y sus métricas clave. Se puede alternar entre
dos vistas con el toggle del header.

### Vista grid (tarjeta completa)
- Avatar + nombre
- **Stat-box Actividades** (mini-actividades, semáforo de 18x18px por actividad)
  → click abre el **Timeline** del alumno (modal "Misiones de…").
  Detalles del semáforo: `docs/features/actividades.md`.
- **Stat-box XP** → click abre modal de **Ajuste XP/HP**.
- Indicador de HP (salud) con clase visual según rango.
- Si hay clase activa: badge con el estado de asistencia del alumno.
  Click sobre la tarjeta abre modal para **cambiar estado de asistencia**.

### Vista lista compacta
- Fila horizontal por alumno.
- Stats XP y HP en pequeño.
- Botones de acción rápida: **Salida**, **Disciplina**.

### Modo demo (carrusel 3D)

Tercer botón del toggle de vista (▶). Abre un overlay a pantalla completa
pensado para **proyectar en el aula** mientras los alumnos trabajan: muestra
las tarjetas de uno en uno en estilo *cover-flow* (tarjeta central grande +
vecinas inclinadas en perspectiva).

- Avance automático: **8 s por alumno**, en bucle.
- Controles: **click** pausa/reanuda, **← →** navegan manualmente,
  **Espacio** alterna pausa, **ESC** sale.
- Cada tarjeta muestra: nombre y nº de lista, XP + barra, **lista completa
  de actividades** (nombre + calificación, con color verde/amarillo/rojo y
  `S/C` si no está calificada) y cajas de **Faltas / Retardos**.

**Layout adaptativo de actividades** según el total del grupo:
- `N ≤ 10` → 1 columna.
- `N > 10` → 2 columnas compactas.
- Si el contenido sigue desbordando (títulos largos, muchas actividades),
  se activa **auto-scroll vertical suave** durante los ~7.4 s del slot,
  congelable en pausa y reanudable desde la posición actual.

Los datos se cargan una sola vez al activar el modo (calificaciones por
alumno + tabla de asistencias del grupo) — no afecta a la vista normal.

## Modos de operación

### Modo normal (sin clase activa)
- Botón "Tomar lista" lleva a `asistencia.html`.
- Las tarjetas no muestran badge de asistencia.

### Modo clase activa
Activado cuando `sessionStorage.claseActiva.grupoId === grupoId` y `activa: true`
(se guarda al finalizar la toma de lista — ver `docs/asistencia.md`).

- El botón "Tomar lista" se convierte en **"Finalizar clase"**.
- Cada tarjeta muestra el estado de asistencia (presente/ausente/retardo/justificado).
- Click en una tarjeta abre modal para **cambiar el estado** sin volver a tomar lista.
- Al finalizar clase:
  - Se incrementa `sesionesImpartidas` del grupo (`POST /api/grupos/:id/incrementar-sesion`).
  - Se cierran salidas activas (`POST /api/salidas/cerrar-grupo/:grupoId`).
  - Se limpia `sessionStorage.claseActiva`.

## Modales

| Modal | Acción | Endpoint principal |
|-------|--------|-------------------|
| Salida | Registrar salida individual de un alumno | `POST /api/salidas/iniciar` |
| Disciplina | Registrar evento disciplinario | `POST /api/eventos/disciplinario` |
| Ajuste XP/HP | Sumar/restar XP o HP con motivo | `POST /api/xp/alumno/:id/ajustar-xp` o `ajustar-hp` |
| Timeline | Ver misiones (actividades calificadas) del alumno | `GET /api/actividades/alumno/:id/calificaciones` |
| Cambiar estado | Cambiar estado de asistencia en clase activa | (solo sessionStorage hasta finalizar) |
| Importar Plickers | Subir CSV de Plickers | `POST /api/importar/plickers` |

## Widget de salidas activas (panel lateral)

- Header colapsable.
- Lista de alumnos con salida en curso, con `minutosTranscurridos` en vivo.
- Botón ✓ por fila para **registrar regreso** (`PUT /api/salidas/:id/regresar`).
- Botón **+ Registrar salida** abre el modal de salida (sin alumno pre-seleccionado).
- Datos vienen de `GET /api/salidas/activas/:grupoId`.

## Banner de monitor

Banner superior contextual con dos modos visuales:
- `aviso-lista` — sugiere tomar lista (módulo iniciado, sin asistencia registrada).
- `aviso-cierre` — recuerda cerrar clase 5 min antes del fin del módulo.

Alimentado por el daemon de monitor de clase. Ver `docs/monitor-clase.md`.

## API consumida (resumen)
- Datos del grupo y alumnos: `GET /api/grupos/:id`, `GET /api/grupos/:id/alumnos`
- Mini-actividades cache: `GET /api/actividades/grupo/:grupoId` (una sola vez)
- Calificaciones por alumno: `GET /api/actividades/alumno/:id/calificaciones`
- Salidas activas: `GET /api/salidas/activas/:grupoId`
- Tabla de asistencias (faltas/retardos del modo demo): `GET /api/asistencia/grupo/:grupoId/tabla`
- Acciones: ver tabla de modales y modo clase activa arriba.

## Detalles relacionados
- Feature de mini-actividades y semáforo: `docs/features/actividades.md`.
- Feature de salidas (estados, cierre lazy): `docs/features/salidas.md`.
- Visualizador RPG (alternativa al timeline): `docs/features/visualizador-rpg.md`.
- API completa: `docs/api.md`.
