# Feature: Sistema de Salidas del Aula

Control de alumnos que salen temporalmente del aula (baño, enfermería, etc.)
con detección de no-regresos y alertas visuales/sonoras.

## Tipos de salida
`baño`, `enfermería`, `agua`, `otros`.

## Modelo de datos

`EventoSalida` (discriminador Mongoose sobre modelo base `Evento`):
- `alumno` (ObjectId)
- `tipoSalida` (enum de tipos arriba)
- `horaSalida`, `horaRegreso`
- `duracionMinutos` (calculado al regresar)
- `estado`: `activa` | `completada` | `no_regreso`
- `alertaEnviada` (boolean) — usado por el widget para no spamear alertas
- `registradoPor` (default `'manual'`)
- `descripcion`, `observaciones`

## Estados — máquina simple

```
nueva → activa ──regresar──→ completada
                  │
                  └──>2h sin regresar──→ no_regreso (lazy)
                  │
                  └──fin de clase──────→ no_regreso (forzado)
```

- **Lazy close**: cualquier llamada a `GET /api/salidas/activas/:grupoId` o `GET /api/salidas/informe/:grupoId` ejecuta primero `cerrarSalidasVencidas()` que marca como `no_regreso` las salidas con `horaSalida` >120 min sin regresar.
- **Cierre forzado al finalizar clase**: `POST /api/salidas/cerrar-grupo/:grupoId` marca todas las activas del grupo como `no_regreso`. Llamado por `dashboard.html` cuando se termina la clase activa.

Constante del controller: `UMBRAL_NO_REGRESO_MIN = 120`.

## Widget de salidas activas (dashboard.html)

- Widget flotante (panel lateral, header colapsable).
- Polling: `GET /api/salidas/activas/:grupoId` cada **30 segundos**.
- Timers locales: cada **1 segundo** recalculan `minutosTranscurridos` en el cliente.
- Alerta visual (borde rojo) + sonora (Web Audio API beep) al superar umbral configurable.
- Umbral default: **10 min**, configurable vía `localStorage.umbralSalidaMinutos`.
- Al disparar la alerta llama `PUT /api/salidas/:id/alerta` para marcar `alertaEnviada: true` y no repetir el sonido.

## Modal de salida

- **Un solo modal** con `id="modal-salida"` para toda la página.
- Función `abrirModalSalida(alumnoId, nombreCompleto)`:
  - **Con params** (click desde tarjeta de alumno): muestra nombre fijo.
  - **Sin params** (click desde widget "+ Registrar salida"): muestra `<select>` para elegir alumno del grupo.
- Submit → `POST /api/salidas/iniciar` con `{ alumnoId, tipoSalida, descripcion?, registradoPor? }`.

## Endpoints

| Método | Path | Uso |
|--------|------|-----|
| `POST` | `/api/salidas/iniciar` | Registrar salida |
| `PUT` | `/api/salidas/:id/regresar` | Registrar regreso (calcula duración) |
| `GET` | `/api/salidas/activas/:grupoId` | Polling del widget (incluye cierre lazy) |
| `GET` | `/api/salidas/historial/:alumnoId` | Historial individual |
| `PUT` | `/api/salidas/:id/alerta` | Marcar `alertaEnviada` (idempotencia visual) |
| `GET` | `/api/salidas/informe/:grupoId` | Informe agregado por alumno + alertas no_regreso |
| `POST` | `/api/salidas/cerrar-grupo/:grupoId` | Cerrar todas las activas al fin de clase |
| `POST` | `/api/salidas/migrar-estado` | Migración one-off (ya ejecutada 2026-03-21) |

Detalle de cada endpoint: `docs/api.md` (sección `/api/salidas`).

## Sistema legacy

Existe también `/api/eventos/salida` (más viejo, sin estados). El sistema nuevo
es `/api/salidas/*` y es el que usa el frontend actual. En una reescritura,
unificar bajo `/api/salidas` y eliminar el legacy.

## Detalles para reescritura

1. **Validación**: un alumno no puede tener dos salidas `activa` simultáneamente. `iniciarSalida` rechaza con 400 si ya existe una.
2. **Regreso solo desde estado activa**: `registrarRegreso` falla si la salida está en `completada` o `no_regreso`.
3. **`registradoPor`**: campo libre para distinguir salidas registradas manualmente vs por sensores ESP32 (ver `esp32-salidas/`). Default `'manual'`.
4. **El frontend espera tiempo en cliente**: el backend devuelve `horaSalida`, el cliente calcula `minutosTranscurridos` localmente cada segundo. No depender del campo del backend.
