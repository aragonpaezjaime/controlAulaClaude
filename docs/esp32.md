# ESP32 — Sensor de salidas del aula

Subproyecto hardware en `esp32-salidas/`. Dispositivo físico que permite a
los alumnos registrar sus propias salidas/regresos desde el aula sin necesidad
de que el docente abra el modal.

## Arquitectura

```
ESP32 + ILI9341 táctil     USB-Serial         PC del docente
┌──────────────────┐  ─────────────────→  ┌──────────────────┐
│ Pantalla         │   SALIDA:12:bano     │ bridge.js (Node)  │
│ Teclado virtual  │  ←─────────────────  │   ↓ fetch()       │
│ (sin WiFi/HTTP)  │   OK:Juan:Salida...  │ localhost:3000    │
└──────────────────┘                      │   /api/salidas/*  │
                                          └──────────────────┘
```

El ESP32 **no tiene WiFi ni HTTP**: solo maneja UI y serial. Toda comunicación
con la API pasa por `bridge.js` corriendo en la PC del docente.

## Modos

El dispositivo es **único para dos escuelas** (secundaria y preparatoria).
Al encender muestra una pantalla de selección:

- **Secundaria** → solo teclado numérico (número de lista). RFID deshabilitado.
- **Preparatoria** → RFID como principal + teclado como fallback.

Para `controlAulaClaude` solo aplica el modo secundaria.

## Endpoints consumidos por el bridge

| Método | Path | Cuándo |
|--------|------|--------|
| `GET` | `/api/alumnos?grupo=<grupoId>` | Al seleccionar grupo (cachea lista para mapear `numeroLista` → `alumnoId`) |
| `GET` | `/api/salidas/activas/<grupoId>` | Al detectar un regreso (buscar salida activa) |
| `POST` | `/api/salidas/iniciar` | Al registrar nueva salida |
| `PUT` | `/api/salidas/<salidaId>/regresar` | Al registrar regreso |

Las salidas se crean con `registradoPor: 'esp32'` (campo del modelo `EventoSalida`).

## Protocolo serial

ESP32 ↔ bridge intercambian líneas de texto.

```
Selección de grupo
ESP32 → PC:    GRUPOS
PC → ESP32:    GRUPO:<id>:<nombre>          (una línea por grupo)
               FIN_GRUPOS:<total>

ESP32 → PC:    SELGRUPO:<id>
PC → ESP32:    GRUPO_OK:<nombre>:<numAlumnos>  | GRUPO_ERR:<mensaje>

Selección de modo (pantalla inicial)
ESP32 → PC:    MODO:<secundaria|preparatoria>
PC → ESP32:    MODO_OK:<modo>

Salidas y regresos
ESP32 → PC:    SALIDA:<numLista>:<tipo>     tipo = bano|agua|enfermeria
PC → ESP32:    OK:<nombre>:<mensaje>        | ERROR:<mensaje>

ESP32 → PC:    REGRESO:<numLista>
PC → ESP32:    OK:<nombre>:<duracion> min fuera  | ERROR:<mensaje>

Informativos
ESP32 → PC:    ESP32_SALIDAS:READY
               ESP32_SALIDAS:UI_OK
```

El bridge mapea tipos sin acentos a los valores reales de la API:
`bano → baño`, `enfermeria → enfermería`.

## Estructura de archivos (`esp32-salidas/`)

```
esp32-salidas/
├── CLAUDE.md              # Documentación detallada del subproyecto
├── firmware/
│   ├── platformio.ini     # Config PlatformIO + pines TFT_eSPI
│   └── src/
│       ├── config.h       # Baud rate, timeouts, dimensiones
│       ├── main.cpp       # Setup serial + pantalla, loop
│       ├── ui.h, ui.cpp   # Pantalla principal, teclado, mensajes
├── bridge/
│   ├── package.json       # Dependencia: serialport
│   └── bridge.js          # Bridge serial ↔ API
└── hardware/
    └── conexiones.md      # Pines ESP32 ↔ ILI9341
```

## Hardware

- **MCU**: ESP32
- **Pantalla**: ILI9341 2.8" TFT táctil con XPT2046
- **Lector** (solo prepa): RFID RC522
- **Framework**: Arduino vía PlatformIO
- **Librería pantalla**: TFT_eSPI (configurada vía build_flags)

## Integración con el sistema principal

Este subproyecto es un **cliente hardware** del backend. No modifica nada del
backend ni del frontend — solo consume endpoints REST existentes vía bridge.

El bridge se inicia desde el script `clase` (en la raíz del vault padre):
ver `clase s` para arrancar todo el stack (API + monitor + bridge + bridge-cetis).

## Detalles para reescritura

1. **Sin auth en el bridge**: el bridge llama a la API local sin token. Si la API
   requiriera auth en el futuro, agregar token al bridge.
2. **Mapeo de `numeroLista` → `alumnoId`**: ocurre en el bridge, no en la API.
   La API expone solo IDs Mongo. Si `numeroLista` deja de existir o cambia,
   actualizar el bridge.
3. **`registradoPor: 'esp32'`** es el discriminante para saber si la salida vino
   del dispositivo. Útil para analytics y debugging.

## Detalles relacionados

- Documentación completa del subproyecto: `esp32-salidas/CLAUDE.md`.
- Feature de salidas del lado server: `docs/features/salidas.md`.
- API: `docs/api.md` (sección `/api/salidas`).
