# Plan: Monitor de Módulos con Mapeo Manual

## Contexto

El usuario quiere un sistema que sepa automáticamente en qué clase/módulo se encuentra según su horario, y que:
1. **Al iniciar un módulo** → sugiera tomar lista si el sistema está corriendo pero no se ha tomado
2. **5 minutos antes de terminar** → notifique para cerrar clase en el sistema y apagar equipo

Actualmente no existe integración con Google Calendar. Hay recordatorios hardcodeados en crontab con `notify-send` para algunos horarios de prepa, pero no son dinámicos.

---

## Estado actual del sistema

| Componente | Estado |
|---|---|
| `gws calendar` | Instalado, pero **token expirado** (401). Requiere `gws auth login` |
| `Grupo.horario` en MongoDB | Solo 1 de 9 grupos tiene horario cargado (2°B Tecnología 2). **Incompleto** |
| `controlAulaClaude` API | Tiene todos los endpoints necesarios: asistencia, cerrar clase, incrementar sesión |
| `sessionStorage.claseActiva` | El frontend guarda estado de clase activa aquí (solo en navegador) |
| Clase activa/lista tomada | No hay endpoint API que indique si ya se tomó lista hoy para un grupo |

---

## Decisión de diseño: ¿Google Calendar o Grupo.horario?

### Decisión: Mapeo manual en archivo de configuración — **ELEGIDA POR EL USUARIO**
- Archivo JSON con los horarios de cada grupo mapeados directamente
- Sin dependencia de internet ni de Google Calendar
- Funciona offline, sin latencia
- Los cambios de horario se actualizan editando el JSON
- No requiere reautenticar gws

---

## Arquitectura propuesta

```
┌─────────────────────────────────────┐
│  monitor-clase.js (servicio Node)   │
│                                     │
│  - Corre como daemon/background     │
│  - Se inicia con `clase s` o solo   │
│  - Cada 60s consulta estado         │
│                                     │
│  ┌───────────────┐ ┌──────────────┐ │
│  │ horarios.json │ │localhost:3000│ │
│  │ (mapeo manual)│ │ (asistencia) │ │
│  └───────────────┘ └──────────────┘ │
│                                     │
│  Salida: notify-send (desktop)      │
└─────────────────────────────────────┘
```

### Flujo cada 60 segundos:

1. **Leer horarios.json** con el mapeo manual día+hora → grupoId
2. **Determinar módulo actual**: comparar hora actual y día de la semana vs horarios configurados
3. **Si estamos dentro de un módulo**:
   - Consultar `GET /api/asistencia/grupo/:grupoId?fecha=HOY` para ver si ya hay registros
   - **Si no hay asistencia registrada y han pasado >3 min desde inicio** → `notify-send` sugiriendo tomar lista
4. **Si faltan 5 minutos para terminar**:
   - `notify-send` recordando cerrar clase y apagar equipo
   - Opcionalmente: llamar automáticamente `POST /api/salidas/cerrar-grupo/:grupoId` y `POST /api/grupos/:id/incrementar-sesion` (con confirmación)

---

## Paso 0 — OBLIGATORIO: Respaldo de base de datos

Antes de tocar cualquier código, respaldar MongoDB:

```bash
bash /home/jaime/personal/segundo/controlAulaClaude/scripts/backup-mongodb.sh
```

Verificar que el archivo `.gz` se creó en `/home/jaime/backups/control-aula/` antes de continuar.

---

## Implementación paso a paso

### Paso 1: Archivo de configuración con horarios
**Archivo**: `controlAulaClaude/scripts/monitor-config.json`

```json
{
  "horarios": [
    {
      "grupoId": "6937a2df784903c10c4cfb17",
      "nombre": "Física 2°A",
      "dia": "Lunes",
      "horaInicio": "07:00",
      "horaFin": "07:50"
    },
    {
      "grupoId": "6937a228d765107a1ee7e930",
      "nombre": "Tecnología 2°B",
      "dia": "Lunes",
      "horaInicio": "10:00",
      "horaFin": "11:00"
    }
    // ... todos los módulos de la semana
  ],
  "minutosAntesAviso": 5,
  "minutosEsperaLista": 3,
  "cierreAutomatico": false
}
```

**Nota**: Necesitaré que proporciones tu horario completo semanal para poblar este archivo, o lo extraemos del calendario una sola vez.

### Paso 2: Script monitor
**Archivo**: `controlAulaClaude/scripts/monitor-clase.js`

```
- Función cargarHorarios():
  - Lee monitor-config.json
  - Filtra por día actual de la semana

- Función determinarModuloActual(horariosHoy):
  - Compara hora actual con rangos de cada módulo
  - Retorna: { modulo, minutosTranscurridos, minutosRestantes } o null
```

### Paso 3: Verificar si se tomó lista
```
- Función verificarAsistencia(grupoId, fecha):
  - GET /api/asistencia/grupo/:grupoId?fecha=<fecha>
  - Si retorna array vacío → no se ha tomado lista
  - Si retorna registros → lista ya tomada
```

### Paso 4: Notificaciones de escritorio
```
- Usa child_process.exec('notify-send ...')
- Notificación de lista: "📋 Módulo iniciado: Física 2°A — ¿Tomar lista?"
- Notificación de cierre: "⏰ 5 min para terminar Física 2°A — Cerrar clase y apagar equipo"
- Evitar spam: guardar en memoria qué notificaciones ya se enviaron para este módulo
```

### Paso 5: Integrar con script `clase`
**Modificar**: `/home/jaime/personal/segundo/clase`

- Al ejecutar `clase s`, también iniciar `monitor-clase.js` en background
- Guardar PID en `logs/monitor.pid`
- Al ejecutar `clase stop`, también detener el monitor

### Paso 6 (opcional): Cierre automático de clase
- Si `cierreAutomatico: true` en config, al llegar la hora de fin:
  - Llamar `POST /api/salidas/cerrar-grupo/:grupoId`
  - Llamar `POST /api/grupos/:id/incrementar-sesion`
  - Notificar que se cerró automáticamente

---

## Nuevo endpoint necesario en controlAulaClaude

### `GET /api/asistencia/grupo/:grupoId/estado-hoy`
Retorna si ya se tomó lista hoy para ese grupo. Simplifica la consulta del monitor.

```json
// Respuesta
{
  "listaTomada": true,
  "totalRegistros": 48,
  "fecha": "2026-05-02"
}
```

Nota: Esto se puede lograr con el endpoint existente `GET /api/asistencia/grupo/:grupoId?fecha=HOY`, solo verificando si el array está vacío. El nuevo endpoint es opcional (conveniencia).

---

## Archivos a crear/modificar

| Archivo | Acción | Descripción |
|---|---|---|
| `controlAulaClaude/scripts/monitor-clase.js` | **Crear** | Servicio principal del monitor |
| `controlAulaClaude/scripts/monitor-config.json` | **Crear** | Mapeo calendario↔grupos + configuración |
| `clase` | **Modificar** | Integrar inicio/parada del monitor |
| `controlAulaClaude/src/routes/asistenciaRoutes.js` | **Modificar** (opcional) | Endpoint estado-hoy |
| `controlAulaClaude/src/controllers/asistenciaController.js` | **Modificar** (opcional) | Lógica estado-hoy |

---

## Verificación

1. Reautenticar gws y verificar `gws calendar +agenda` muestra eventos
2. Ejecutar `monitor-clase.js` manualmente y verificar que detecta el módulo actual
3. Verificar que las notificaciones aparecen correctamente con `notify-send`
4. Probar con una clase real: iniciar monitor → esperar inicio de módulo → verificar sugerencia de lista
5. Probar aviso de 5 minutos antes del cierre
6. Verificar que `clase s` / `clase stop` inician y detienen el monitor

---

## Consideraciones

- **Zona horaria**: Culiacán es UTC-7 (MST). El script usa hora local del sistema.
- **Cambios de horario**: Editar `monitor-config.json` manualmente cuando cambie el horario.
- **Días festivos/suspensiones**: El monitor notificará aunque no haya clase. Para evitarlo se podría agregar un campo `excluirFechas` en el config, o simplemente ignorar la notificación.
