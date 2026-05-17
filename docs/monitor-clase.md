# Monitor de módulos de clase

> **Estado:** implementado y en operación (mayo 2026).
> Pendiente menor: endpoint `estado-hoy` (opcional, no bloqueante).

Daemon que conoce el horario semanal del docente y notifica:
1. **Al iniciar un módulo** sin asistencia registrada → sugerir tomar lista.
2. **5 minutos antes de terminar** → recordar cerrar clase y apagar equipo.

Usa notificaciones de escritorio (`notify-send`) y un banner contextual en `dashboard.html`.

## Arquitectura

```
┌─────────────────────────────────────┐
│  monitor-clase.js (daemon Node)     │
│  cada 60s:                          │
│  ┌───────────────┐ ┌──────────────┐ │
│  │ monitor-      │ │localhost:3000│ │
│  │ config.json   │ │ /api/...     │ │
│  └───────────────┘ └──────────────┘ │
│  Salida: notify-send (desktop)      │
└─────────────────────────────────────┘
```

Además: el frontend (`dashboard.html`) consulta `GET /api/monitor/modulo-actual/:grupoId`
y muestra un banner con clases `aviso-lista` / `aviso-cierre`.

## Componentes implementados

| Componente | Ubicación | Función |
|---|---|---|
| Daemon | `scripts/monitor-clase.js` | Loop cada 60s, lee config, consulta API, dispara `notify-send` |
| Configuración | `scripts/monitor-config.json` | Horarios manuales + parámetros (`minutosAntesAviso`, `minutosEsperaLista`, `cierreAutomatico`) |
| Endpoint backend | `GET /api/monitor/modulo-actual/:grupoId` | Permite que el frontend conozca el módulo activo |
| Integración con `clase` | `/home/jaime/personal/segundo/clase` (línea 133) | El script `clase s` arranca también el monitor; `clase stop` lo detiene |
| Banner UI | `dashboard.html` (`#banner-monitor`) | Avisos visuales contextuales |
| PID file | `logs/monitor.pid` | Para que `clase` pueda detener el daemon |

## Decisiones de diseño (histórico)

- **Mapeo manual en JSON** vs Google Calendar — elegido manual: sin dependencia de internet, sin reautenticar `gws`, funciona offline.
- **Verificación de asistencia real**: el monitor consulta `GET /api/asistencia/grupo/:grupoId?fecha=HOY`. Si el array está vacío y han pasado >`minutosEsperaLista` desde el inicio del módulo, sugiere tomar lista. (Ver `MEMORY.md` — `feedback_monitor_alertas.md`.)

## Estructura del config (`monitor-config.json`)

```json
{
  "horarios": [
    {
      "grupoId": "<ObjectId>",
      "nombre": "Física 2°A",
      "dia": "Lunes",
      "horaInicio": "07:00",
      "horaFin": "07:50"
    }
  ],
  "minutosAntesAviso": 5,
  "minutosEsperaLista": 3,
  "cierreAutomatico": false
}
```

Días válidos: `Domingo, Lunes, Martes, Miercoles, Jueves, Viernes, Sabado` (sin acentos).

## Pendientes

1. **Endpoint `GET /api/asistencia/grupo/:grupoId/estado-hoy`** (opcional)
   Hoy el monitor verifica si hay asistencia con el endpoint genérico y revisa si el array está vacío. Un endpoint dedicado simplificaría la consulta pero no es crítico.

2. **Cierre automático** (`cierreAutomatico: true`)
   Cuando esté activo, al llegar la hora de fin debería:
   - Llamar `POST /api/salidas/cerrar-grupo/:grupoId`
   - Llamar `POST /api/grupos/:id/incrementar-sesion`
   Verificar si esta rama del código está activa.

3. **Manejo de días festivos / suspensiones**
   El monitor notifica aunque no haya clase. Para evitarlo, agregar campo `excluirFechas` en el config (no implementado aún).

## Operación

```bash
# Arrancar todo (incluye monitor)
clase s

# Detener todo
clase stop

# Solo el monitor (manual)
node /home/jaime/personal/segundo/controlAulaClaude/scripts/monitor-clase.js
```

## Consideraciones

- **Zona horaria**: Culiacán es UTC-7 (MST). El daemon usa hora local del sistema.
- **Cambios de horario**: editar `monitor-config.json` y reiniciar el daemon (`clase stop && clase s`).
- **Backup**: antes de hacer cambios destructivos en este flujo, respaldar MongoDB con `scripts/backup-mongodb.sh`.

## Detalles relacionados
- Endpoint: `docs/api.md` (sección `/api/monitor`).
- Banner del dashboard: `docs/dashboard.md`.
