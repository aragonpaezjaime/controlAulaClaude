#include <Arduino.h>
#include "config.h"
#include "ui.h"

// Estado
char numeroBuffer[4] = "";
int numeroLen = 0;
TipoAccion accionActual = ACCION_BANO;
char grupoNombreActual[40] = "";

unsigned long lastTouchTime = 0;

const char* tipoSalidaCmd[] = { "bano", "agua", "enfermeria" };

void resetNumero() {
    numeroBuffer[0] = '\0';
    numeroLen = 0;
}

// ============================================
// Leer una linea serial con timeout
// ============================================
String leerLineaSerial(unsigned long timeoutMs) {
    unsigned long inicio = millis();
    String linea = "";
    while (millis() - inicio < timeoutMs) {
        if (Serial.available()) {
            linea = Serial.readStringUntil('\n');
            linea.trim();
            if (linea.length() > 0) return linea;
        }
        delay(5);
    }
    return "";
}

// ============================================
// Pedir y recibir lista de grupos del bridge
// ============================================
void pedirGrupos() {
    dibujarCargando("Grupos");
    Serial.println("GRUPOS");

    totalGrupos = 0;
    unsigned long inicio = millis();

    while (millis() - inicio < 10000) { // 10s timeout
        String linea = leerLineaSerial(5000);
        if (linea.length() == 0) break;

        // GRUPO:{id}:{nombre}
        if (linea.startsWith("GRUPO:") && totalGrupos < MAX_GRUPOS) {
            // Parsear id y nombre
            int sep1 = linea.indexOf(':', 6);
            if (sep1 > 0) {
                String id = linea.substring(6, sep1);
                String nombre = linea.substring(sep1 + 1);

                id.toCharArray(gruposLista[totalGrupos].id, 26);
                nombre.toCharArray(gruposLista[totalGrupos].nombre, 30);
                totalGrupos++;
            }
        }

        // FIN_GRUPOS:{count}
        if (linea.startsWith("FIN_GRUPOS:")) {
            break;
        }
    }

    paginaGrupos = 0;

    if (totalGrupos > 0) {
        dibujarPantallaGrupos();
    } else {
        // Mostrar pantalla de grupos vacia con instruccion
        tft.fillScreen(C_FONDO);
        pantallaActual = PANTALLA_GRUPOS;
        tft.setTextColor(C_PURPURA, C_FONDO);
        textoCentrado(SCREEN_W/2, 10, "SELECCIONA GRUPO", 2);
        tft.setTextColor(C_GRIS, C_FONDO);
        textoCentrado(SCREEN_W/2, SCREEN_H/2, "Toca para conectar", 2);
    }
}

// ============================================
// Seleccionar un grupo
// ============================================
void seleccionarGrupo(int indice) {
    if (indice < 0 || indice >= totalGrupos) return;

    dibujarCargando(gruposLista[indice].nombre);

    Serial.print("SELGRUPO:");
    Serial.println(gruposLista[indice].id);

    // Esperar respuesta: GRUPO_OK:{nombre}:{cantidad} o GRUPO_ERR:{msg}
    String resp = leerLineaSerial(SERIAL_TIMEOUT_MS);

    if (resp.startsWith("GRUPO_OK:")) {
        String contenido = resp.substring(9);
        int sep = contenido.indexOf(':');
        String nombre = contenido.substring(0, sep);
        String cantidad = contenido.substring(sep + 1);

        nombre.toCharArray(grupoNombreActual, 40);

        char msg[40];
        snprintf(msg, 40, "%s alumnos", cantidad.c_str());
        mostrarMensaje(grupoNombreActual, msg, true);
    } else if (resp.startsWith("GRUPO_ERR:")) {
        mostrarMensaje("Error", resp.substring(10).c_str(), false);
    } else {
        mostrarMensaje("Error", "Sin respuesta", false);
    }
}

// ============================================
// Enviar salida/regreso y mostrar resultado
// ============================================
void enviarYProcesar() {
    if (numeroLen == 0) return;

    dibujarEsperando();

    if (accionActual == ACCION_REGRESO) {
        Serial.print("REGRESO:");
        Serial.println(numeroBuffer);
    } else {
        Serial.print("SALIDA:");
        Serial.print(numeroBuffer);
        Serial.print(":");
        Serial.println(tipoSalidaCmd[(int)accionActual]);
    }

    String respuesta = leerLineaSerial(SERIAL_TIMEOUT_MS);

    if (respuesta.length() == 0) {
        mostrarMensaje("Sin respuesta", "Verifica conexion", false);
    } else if (respuesta.startsWith("OK:")) {
        String contenido = respuesta.substring(3);
        int sep = contenido.indexOf(':');
        char nomBuf[41], msgBuf[41];
        contenido.substring(0, sep).toCharArray(nomBuf, 41);
        contenido.substring(sep + 1).toCharArray(msgBuf, 41);
        mostrarMensaje(nomBuf, msgBuf, true);
    } else if (respuesta.startsWith("ERROR:")) {
        char msgBuf[41];
        respuesta.substring(6).toCharArray(msgBuf, 41);
        mostrarMensaje("Error", msgBuf, false);
    } else {
        mostrarMensaje("Error", "Respuesta invalida", false);
    }

    resetNumero();
}

// ============================================
// SETUP
// ============================================
void setup() {
    Serial.begin(SERIAL_BAUD);
    delay(500);

    Serial.println("ESP32_SALIDAS:READY");

    uiInit();
    dibujarCargando("Iniciando...");

    Serial.println("ESP32_SALIDAS:UI_OK");

    // Pedir grupos al bridge
    delay(1000); // Esperar a que el bridge este listo
    pedirGrupos();
}

// ============================================
// LOOP
// ============================================
void loop() {
    // Mensaje temporal → volver a pantalla correspondiente
    if (pantallaActual == PANTALLA_MENSAJE) {
        if (millis() - mensajeTimestamp > MENSAJE_DISPLAY_MS) {
            if (grupoNombreActual[0] != '\0') {
                dibujarPantallaPrincipal(grupoNombreActual);
            } else {
                dibujarPantallaGrupos();
            }
        }
        return;
    }

    if (pantallaActual == PANTALLA_ESPERANDO) return;

    // Leer touch con debounce
    uint16_t tx, ty;
    if (!tft.getTouch(&tx, &ty)) return;
    if (millis() - lastTouchTime < TOUCH_DEBOUNCE_MS) return;
    lastTouchTime = millis();

    // === PANTALLA GRUPOS ===
    if (pantallaActual == PANTALLA_GRUPOS) {
        // Si no hay grupos, cualquier toque reintenta cargar
        if (totalGrupos == 0) {
            pedirGrupos();
            return;
        }
        int idx = detectarToqueGrupos(tx, ty);
        if (idx == -3) {
            dibujarPantallaGrupos();
        } else if (idx >= 0) {
            seleccionarGrupo(idx);
        }
        return;
    }

    // === PANTALLA PRINCIPAL ===
    if (pantallaActual == PANTALLA_PRINCIPAL) {
        int accion = detectarToquePrincipal(tx, ty);
        if (accion == -2) {
            // Cambiar grupo
            grupoNombreActual[0] = '\0';
            pedirGrupos();
        } else if (accion >= 0) {
            accionActual = (TipoAccion)accion;
            resetNumero();
            dibujarTeclado(accionActual, "");
        }
        return;
    }

    // === PANTALLA TECLADO ===
    if (pantallaActual == PANTALLA_TECLADO) {
        char tecla = detectarToqueTeclado(tx, ty);

        switch (tecla) {
            case 0: break;
            case 'X':
                resetNumero();
                dibujarPantallaPrincipal(grupoNombreActual);
                break;
            case 'B':
                if (numeroLen > 0) {
                    numeroLen--;
                    numeroBuffer[numeroLen] = '\0';
                    dibujarTeclado(accionActual, numeroBuffer);
                }
                break;
            case 'C':
                if (numeroLen > 0) enviarYProcesar();
                break;
            default:
                if (tecla >= '0' && tecla <= '9' && numeroLen < 3) {
                    numeroBuffer[numeroLen++] = tecla;
                    numeroBuffer[numeroLen] = '\0';
                    dibujarTeclado(accionActual, numeroBuffer);
                }
                break;
        }
    }
}
