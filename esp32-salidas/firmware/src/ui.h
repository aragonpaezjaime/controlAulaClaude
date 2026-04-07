#ifndef UI_H
#define UI_H

#include <TFT_eSPI.h>
#include "config.h"

// Estados de la interfaz
enum PantallaEstado {
    PANTALLA_GRUPOS,       // Seleccion de grupo
    PANTALLA_PRINCIPAL,    // 4 iconos: Bano, Agua, Enfermeria, Regreso
    PANTALLA_TECLADO,      // Teclado numerico
    PANTALLA_ESPERANDO,    // Esperando respuesta del bridge
    PANTALLA_MENSAJE       // Mensaje temporal
};

// Acciones disponibles
enum TipoAccion {
    ACCION_BANO = 0,
    ACCION_AGUA = 1,
    ACCION_ENFERMERIA = 2,
    ACCION_REGRESO = 3
};

// Colores del tema oscuro
#define C_FONDO      0x0000  // Negro
#define C_TEXTO      0xFFFF  // Blanco
#define C_PURPURA    0x7B3F  // Acento purpura
#define C_VERDE      0x07E0  // Exito
#define C_ROJO       0xF800  // Error
#define C_AMARILLO   0xFFE0  // Advertencia
#define C_CYAN       0x067F  // Agua
#define C_DORADO     0xFDA0  // Regreso
#define C_GRIS       0x4228  // Bordes
#define C_BOTON_BG   0x1082  // Fondo boton
#define C_AZUL       0x34BF  // Grupo seleccionado

// Maximo de grupos en pantalla
#define MAX_GRUPOS   12

// Estructura para grupo
struct GrupoInfo {
    char id[26];       // ObjectId
    char nombre[30];   // "2A Fisica Elemental"
};

extern TFT_eSPI tft;
extern PantallaEstado pantallaActual;
extern unsigned long mensajeTimestamp;

extern GrupoInfo gruposLista[MAX_GRUPOS];
extern int totalGrupos;
extern int paginaGrupos;  // Para scroll si hay muchos

void uiInit();

// Pantallas
void dibujarPantallaGrupos();
void dibujarPantallaPrincipal(const char* grupoNombre);
void dibujarTeclado(TipoAccion accion, const char* numeroActual);
void dibujarEsperando();
void dibujarCargando(const char* texto);
void mostrarMensaje(const char* linea1, const char* linea2, bool esExito);

// Helper texto centrado
void textoCentrado(int cx, int cy, const char* texto, uint8_t size);

// Deteccion toques
int detectarToqueGrupos(uint16_t x, uint16_t y);   // indice grupo o -1, -2=siguiente pag
int detectarToquePrincipal(uint16_t x, uint16_t y); // TipoAccion o -1, -2=cambiar grupo
char detectarToqueTeclado(uint16_t x, uint16_t y);  // char o 0

#endif
