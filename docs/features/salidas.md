# Sistema de Salidas del Aula

## Comportamiento
- Widget flotante en dashboard (bottom-right) muestra alumnos fuera del aula en tiempo real
- Polling cada 30s + timers locales cada 1s
- Alerta visual (borde rojo) y sonora (Web Audio API beep) al superar umbral
- Default 10 min, configurable vía localStorage `umbralSalidaMinutos`

## Modelo de datos
- Campo `estado` en EventoSalida: `activa` | `completada` | `no_regreso`
- Cierre automático lazy: salidas >2h se marcan `no_regreso` al consultar activas
- EventoSalida usa discriminador Mongoose sobre modelo base Evento

## Endpoints
- `POST /api/salidas/iniciar` — registrar salida
- `PUT /api/salidas/:id/regresar` — registrar regreso
- `GET /api/salidas/activas/:grupoId` — salidas activas (con cierre lazy)
- `GET /api/salidas/informe/:grupoId?desde=&hasta=` — desglose por alumno
- `POST /api/salidas/migrar-estado` — migración (ya ejecutada 2026-03-21)

## Modal de salida
- UN solo modal con id="modal-salida"
- Función `abrirModalSalida(alumnoId, nombreCompleto)`:
  - Con params (desde tarjeta de alumno): muestra nombre directamente
  - Sin params (desde widget): muestra select para elegir alumno
