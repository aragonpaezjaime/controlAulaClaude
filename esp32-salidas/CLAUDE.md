# ESP32 Salidas del Aula - Dispositivo de Autoregistro

## Descripcion General
Dispositivo fisico con ESP32 + pantalla tactil ILI9341 + lector RFID RC522 que permite a los alumnos registrar sus propias salidas y regresos del aula. Se conecta a la PC del docente por USB-serial. Un bridge en Node.js lee los comandos seriales y llama a la API REST del backend en localhost.

**IMPORTANTE — Dispositivo unico para dos escuelas:** El mismo circuito fisico y firmware se usa tanto en secundaria (controlAulaClaude) como en preparatoria (Cetis_SAAS). Al encender, el usuario elige el modo:
- **Secundaria:** Solo teclado numerico (numero de lista). RFID deshabilitado.
- **Preparatoria:** RFID como metodo principal + teclado numerico como fallback (para alumnos que perdieron su credencial).

## Arquitectura

```
ESP32 + ILI9341          USB-Serial          PC del docente
┌──────────────┐   ────────────────→   ┌──────────────────┐
│ Pantalla     │   SALIDA:12:bano      │ bridge.js         │
│ tactil       │   ←────────────────   │   ↓ fetch()       │
│ (solo UI)    │   OK:Juan:Salida reg  │ localhost:3000    │
└──────────────┘                       │   /api/salidas/*  │
                                       └──────────────────┘
                                              ↓
                                       Widget dashboard
                                       (polling cada 30s)
```

## Relacion con el Proyecto Principal
Este subproyecto es un **cliente hardware** del backend en `../`. No modifica ni el backend ni el frontend — solo consume endpoints REST existentes via el bridge.

Endpoints consumidos:
- `GET /api/alumnos?grupo={GRUPO_ID}` — cargar lista al iniciar bridge
- `GET /api/salidas/activas/{GRUPO_ID}` — buscar salida activa para regreso
- `POST /api/salidas/iniciar` — registrar nueva salida
- `PUT /api/salidas/{salidaId}/regresar` — registrar regreso

## Stack Tecnologico
- **ESP32**: Solo maneja UI (pantalla + touch) y serial. Sin WiFi, sin HTTP.
- **Pantalla**: ILI9341 2.8" TFT tactil con XPT2046
- **Framework firmware**: Arduino via PlatformIO
- **Bridge**: Node.js con `serialport`
- **Libreria pantalla**: TFT_eSPI (configurada via build_flags en platformio.ini)

## Estructura de Archivos
```
esp32-salidas/
├── CLAUDE.md
├── firmware/
│   ├── platformio.ini          # Config PlatformIO + pines TFT_eSPI
│   └── src/
│       ├── config.h            # Constantes (baud rate, timeouts, dimensiones)
│       ├── main.cpp            # Setup serial + pantalla, loop principal
│       ├── ui.h                # Declaraciones UI
│       └── ui.cpp              # Pantalla principal, teclado, mensajes
├── bridge/
│   ├── package.json            # Dependencia: serialport
│   └── bridge.js               # Bridge serial ↔ API localhost
└── hardware/
    └── conexiones.md           # Pines ESP32 ↔ ILI9341
```

## Protocolo Serial

ESP32 envia lineas de texto, bridge responde con una o mas lineas:

```
--- Seleccion de grupo ---
ESP32 → PC:    GRUPOS
PC → ESP32:    GRUPO:{id}:{nombre}          (una linea por grupo)
               FIN_GRUPOS:{total}

ESP32 → PC:    SELGRUPO:{id}
PC → ESP32:    GRUPO_OK:{nombre}:{numAlumnos}
               GRUPO_ERR:{mensaje}

--- Salidas y regresos ---
ESP32 → PC:    SALIDA:{numLista}:{tipo}     tipo = bano|agua|enfermeria
PC → ESP32:    OK:{nombre}:{mensaje}
               ERROR:{mensaje}

ESP32 → PC:    REGRESO:{numLista}
PC → ESP32:    OK:{nombre}:{duracion} min fuera
               ERROR:{mensaje}

--- Informativos ---
ESP32 → PC:    ESP32_SALIDAS:READY
               ESP32_SALIDAS:UI_OK
```

El bridge mapea tipos sin acentos a los valores de la API: bano→baño, enfermeria→enfermería.

```
--- Seleccion de modo (pantalla inicial) ---
ESP32 → PC:    MODO:{modo}                  modo = secundaria|preparatoria
PC → ESP32:    MODO_OK:{modo}
```

## Flujo de Usuario

### Paso 0 — Seleccion de modo (pantalla inicial al encender)

Al encender el ESP32 se muestra pantalla con dos botones grandes:
- **"SECUNDARIA"** → envia `MODO:secundaria` por serial → RFID desactivado → pasa a seleccion de grupo
- **"PREPARATORIA"** → envia `MODO:preparatoria` por serial → RFID activado → pasa a seleccion de grupo

En modo secundaria, el RFID queda completamente deshabilitado. El flujo es identico al actual:

### Paso 1 — Seleccion de grupo
1. Pantalla muestra "SELECCIONA GRUPO" — toca para cargar grupos desde el bridge
2. Selecciona grupo → se cargan alumnos

### Paso 2 — Pantalla principal (modo secundaria)
1. Pantalla principal muestra nombre del grupo + boton "Cambiar" + WC, Agua, Enferm, Regreso
2. Al tocar un boton → aparece teclado numerico con titulo del tipo de accion
3. Alumno teclea su numero de lista y presiona OK
4. ESP32 envia comando por serial → bridge llama API → responde
5. ESP32 muestra nombre + resultado por 3 segundos
6. Vuelve a pantalla principal

Para el modo preparatoria (RFID + teclado), ver documentacion completa en `Cetis_SAAS/esp32-salidas/CLAUDE.md`.

## Conexion Hardware

```
ESP32 DevKit         ILI9341
GPIO 5  ──────────── CS    (Chip Select pantalla)
GPIO 4  ──────────── RST   (Reset)
GPIO 2  ──────────── DC    (Data/Command)
GPIO 23 ──────────── MOSI  (compartido con touch y RC522)
GPIO 18 ──────────── SCK   (compartido con touch y RC522)
GPIO 19 ──────────── MISO  (compartido con touch y RC522)
GPIO 15 ──────────── T_CS  (Chip Select touch)
3.3V    ──────────── VCC + LED
GND     ──────────── GND
T_IRQ   ──────────── No conectada (se usa polling)

ESP32 DevKit         RC522 (RFID — solo activo en modo preparatoria)
GPIO 21 ──────────── SDA/CS   (Chip Select RFID)
GPIO 22 ──────────── RST      (Reset RFID)
GPIO 23 ──────────── MOSI     (compartido)
GPIO 19 ──────────── MISO     (compartido)
GPIO 18 ──────────── SCK      (compartido)
3.3V    ──────────── 3.3V
GND     ──────────── GND
```

El RC522 esta fisicamente conectado siempre pero su polling solo se activa en modo preparatoria.

## Como Ejecutar

### 1. Flashear el ESP32
```bash
cd esp32-salidas/firmware
pio run --target upload
```

### 2. Instalar dependencias del bridge
```bash
cd esp32-salidas/bridge
npm install
```

### 3. Iniciar el servidor principal (si no esta corriendo)
```bash
cd ../ && node server.js
```

### 4. Iniciar el bridge
```bash
node bridge.js /dev/ttyUSB0
```

El grupo se selecciona desde la pantalla del ESP32. Si la pantalla dice "Toca para conectar", tocar para cargar los grupos.

## Notas para Claude

- Este es un subproyecto del sistema controlAulaClaude — el backend esta en `../`
- El mismo firmware y circuito se usa en Cetis_SAAS (preparatoria) — ver `Cetis_SAAS/esp32-salidas/CLAUDE.md` para documentacion completa del sistema RFID
- En modo secundaria, el RFID esta deshabilitado — solo se usa teclado numerico
- NUNCA modificar archivos fuera de `esp32-salidas/`
- La API del backend ya soporta todo lo necesario — no se requieren cambios
- El ESP32 NO usa WiFi — toda la comunicacion es por USB-serial
- El bridge es el unico que habla con la API
- Los nombres se truncan a 30 caracteres para caber en la pantalla
- La calibracion del touch puede requerir ajuste — usar tft.calibrateTouch()
- Todo el texto en pantalla en español pero sin acentos (limitacion del font default de TFT_eSPI)
