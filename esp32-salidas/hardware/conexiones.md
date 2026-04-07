---
date: 2026-03-23
tags: [esp32, ili9341, hardware]
status: active
---

# Conexiones ESP32 DevKit ↔ ILI9341 2.8" TFT Tactil

## Diagrama de pines

```
ESP32 DevKit         ILI9341
─────────           ─────────
3.3V  ──────────── VCC
3.3V  ──────────── LED (backlight directo a VCC)
GND   ──────────── GND
GPIO 5  ────────── CS   (Chip Select pantalla)
GPIO 4  ────────── RST  (Reset)
GPIO 2  ────────── DC   (Data/Command)
GPIO 23 ────────── SDI/MOSI  (compartido con T_DIN)
GPIO 18 ────────── SCK       (compartido con T_CLK)
GPIO 19 ────────── SDO/MISO  (compartido con T_DO)
GPIO 15 ────────── T_CS (Chip Select touch)
               ×── T_IRQ (no conectada, se usa polling)
```

## Notas

- SPI compartido entre pantalla y touch (MOSI=23, MISO=19, SCK=18)
- Cada chip tiene su propio CS: pantalla en GPIO 5, touch en GPIO 15
- LED/backlight conectado directo a 3.3V (siempre encendido)
- T_IRQ no conectada — el firmware hace polling del touch
- Alimentacion via USB del ESP32 (suficiente para la pantalla)
- Comunicacion con PC via el mismo cable USB (serial a 115200 baud)
