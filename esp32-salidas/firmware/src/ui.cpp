#include "ui.h"

TFT_eSPI tft = TFT_eSPI();
PantallaEstado pantallaActual = PANTALLA_GRUPOS;
unsigned long mensajeTimestamp = 0;

GrupoInfo gruposLista[MAX_GRUPOS];
int totalGrupos = 0;
int paginaGrupos = 0;

// Botones pantalla principal (grid 2x2)
#define BTN_W    148
#define BTN_H    85
#define BTN_MX   5
#define BTN_MY   35
#define BTN_GAP  6

// Teclado numerico (compactado para caber en 240px)
#define KEY_W    70
#define KEY_H    34
#define KEY_X0   55
#define KEY_Y0   72
#define KEY_GAP  4

// Grupos por pagina
#define GRUPOS_POR_PAG 4

static const char* tituloAccion[] = {
    "SALIDA AL WC",
    "SALIDA POR AGUA",
    "SALIDA ENFERMERIA",
    "REGISTRAR REGRESO"
};

// ============================================
// HELPER: texto centrado
// ============================================
void textoCentrado(int cx, int cy, const char* texto, uint8_t size) {
    tft.setTextSize(size);
    int tw = strlen(texto) * 6 * size;
    int th = 8 * size;
    tft.setCursor(cx - tw / 2, cy - th / 2);
    tft.print(texto);
}

void uiInit() {
    tft.init();
    tft.setRotation(1);
    tft.fillScreen(C_FONDO);

    uint16_t calData[5] = {275, 3620, 264, 3532, 1};
    tft.setTouch(calData);
}

// ============================================
// PANTALLA GRUPOS
// ============================================
void dibujarPantallaGrupos() {
    tft.fillScreen(C_FONDO);
    pantallaActual = PANTALLA_GRUPOS;

    // Titulo
    tft.setTextColor(C_PURPURA, C_FONDO);
    textoCentrado(SCREEN_W/2, 10, "SELECCIONA GRUPO", 2);

    // Calcular rango de grupos para esta pagina
    int inicio = paginaGrupos * GRUPOS_POR_PAG;
    int fin = inicio + GRUPOS_POR_PAG;
    if (fin > totalGrupos) fin = totalGrupos;

    // Dibujar botones de grupo
    int btnH = 40;
    int btnGap = 6;
    int btnX = 10;
    int btnW = SCREEN_W - 20;
    int y0 = 32;

    for (int i = inicio; i < fin; i++) {
        int y = y0 + (i - inicio) * (btnH + btnGap);

        tft.fillRoundRect(btnX, y, btnW, btnH, 8, C_BOTON_BG);
        tft.drawRoundRect(btnX, y, btnW, btnH, 8, C_AZUL);

        tft.setTextColor(C_TEXTO, C_BOTON_BG);
        textoCentrado(SCREEN_W/2, y + btnH/2, gruposLista[i].nombre, 2);
    }

    // Botones de navegacion si hay mas paginas
    int totalPags = (totalGrupos + GRUPOS_POR_PAG - 1) / GRUPOS_POR_PAG;
    if (totalPags > 1) {
        int navY = y0 + GRUPOS_POR_PAG * (btnH + btnGap) + 5;

        // Anterior
        if (paginaGrupos > 0) {
            tft.fillRoundRect(btnX, navY, 90, 30, 6, C_BOTON_BG);
            tft.drawRoundRect(btnX, navY, 90, 30, 6, C_GRIS);
            tft.setTextColor(C_TEXTO, C_BOTON_BG);
            textoCentrado(btnX + 45, navY + 15, "<< Ant", 1);
        }

        // Pagina actual
        char pagTxt[10];
        snprintf(pagTxt, 10, "%d/%d", paginaGrupos + 1, totalPags);
        tft.setTextColor(C_GRIS, C_FONDO);
        textoCentrado(SCREEN_W/2, navY + 15, pagTxt, 1);

        // Siguiente
        if (paginaGrupos < totalPags - 1) {
            tft.fillRoundRect(SCREEN_W - 100, navY, 90, 30, 6, C_BOTON_BG);
            tft.drawRoundRect(SCREEN_W - 100, navY, 90, 30, 6, C_GRIS);
            tft.setTextColor(C_TEXTO, C_BOTON_BG);
            textoCentrado(SCREEN_W - 55, navY + 15, "Sig >>", 1);
        }
    }
}

// ============================================
// PANTALLA PRINCIPAL - 4 ICONOS CON FIGURAS
// ============================================

// Icono WC: taza de baño simplificada
static void dibujarIconoWC(int cx, int cy, uint16_t color) {
    // Taza (semicirculo + base)
    tft.fillRoundRect(cx - 12, cy - 10, 24, 18, 6, color);
    tft.fillRect(cx - 8, cy + 8, 16, 4, color);
    // Hueco interior
    tft.fillRoundRect(cx - 8, cy - 6, 16, 10, 4, C_BOTON_BG);
    // Tanque
    tft.fillRect(cx - 14, cy - 14, 28, 6, color);
    tft.fillRect(cx - 12, cy - 16, 24, 4, color);
}

// Icono Agua: gota
static void dibujarIconoAgua(int cx, int cy, uint16_t color) {
    // Gota: triangulo arriba + circulo abajo
    tft.fillTriangle(cx, cy - 18, cx - 10, cy - 2, cx + 10, cy - 2, color);
    tft.fillCircle(cx, cy + 2, 10, color);
    // Brillo (circulito blanco pequeño)
    tft.fillCircle(cx - 3, cy - 2, 2, C_TEXTO);
}

// Icono Enfermeria: cruz medica
static void dibujarIconoCruz(int cx, int cy, uint16_t color) {
    // Cruz: dos rectangulos cruzados
    tft.fillRoundRect(cx - 4, cy - 14, 8, 28, 2, color);
    tft.fillRoundRect(cx - 14, cy - 4, 28, 8, 2, color);
}

// Icono Regreso: flecha grande apuntando a la izquierda
static void dibujarIconoRegreso(int cx, int cy, uint16_t color) {
    // Punta de flecha (triangulo grande)
    tft.fillTriangle(cx - 16, cy, cx, cy - 14, cx, cy + 14, color);
    // Cuerpo de la flecha (rectangulo)
    tft.fillRect(cx, cy - 5, 16, 10, color);
}

static void dibujarBotonConIcono(int x, int y, int w, int h,
                                  int tipo, const char* label,
                                  uint16_t colorBorde) {
    tft.fillRoundRect(x, y, w, h, 10, C_BOTON_BG);
    tft.drawRoundRect(x, y, w, h, 10, colorBorde);

    int iconCx = x + w/2;
    int iconCy = y + h/2 - 10;

    switch (tipo) {
        case 0: dibujarIconoWC(iconCx, iconCy, colorBorde); break;
        case 1: dibujarIconoAgua(iconCx, iconCy, colorBorde); break;
        case 2: dibujarIconoCruz(iconCx, iconCy, colorBorde); break;
        case 3: dibujarIconoRegreso(iconCx, iconCy, colorBorde); break;
    }

    tft.setTextColor(C_TEXTO, C_BOTON_BG);
    textoCentrado(x + w/2, y + h - 16, label, 2);
}

void dibujarPantallaPrincipal(const char* grupoNombre) {
    tft.fillScreen(C_FONDO);
    pantallaActual = PANTALLA_PRINCIPAL;

    // Barra superior con nombre del grupo + boton cambiar
    tft.fillRoundRect(0, 0, SCREEN_W, 28, 0, C_BOTON_BG);

    tft.setTextColor(C_PURPURA, C_BOTON_BG);
    tft.setTextSize(1);
    tft.setCursor(8, 10);
    tft.print(grupoNombre);

    // Boton "Cambiar" a la derecha
    tft.fillRoundRect(SCREEN_W - 72, 3, 68, 22, 4, C_FONDO);
    tft.drawRoundRect(SCREEN_W - 72, 3, 68, 22, 4, C_GRIS);
    tft.setTextColor(C_GRIS, C_FONDO);
    textoCentrado(SCREEN_W - 38, 14, "Cambiar", 1);

    // 4 botones con iconos
    int x1 = BTN_MX;
    int x2 = BTN_MX + BTN_W + BTN_GAP;
    int y1 = BTN_MY;
    int y2 = BTN_MY + BTN_H + BTN_GAP;

    dibujarBotonConIcono(x1, y1, BTN_W, BTN_H, 0, "WC",       C_PURPURA);
    dibujarBotonConIcono(x2, y1, BTN_W, BTN_H, 1, "Agua",     C_CYAN);
    dibujarBotonConIcono(x1, y2, BTN_W, BTN_H, 2, "Enferm",   C_VERDE);
    dibujarBotonConIcono(x2, y2, BTN_W, BTN_H, 3, "Regreso",  C_DORADO);
}

// ============================================
// PANTALLA TECLADO NUMERICO
// ============================================
void dibujarTeclado(TipoAccion accion, const char* numeroActual) {
    tft.fillScreen(C_FONDO);
    pantallaActual = PANTALLA_TECLADO;

    uint16_t colorAccion;
    switch (accion) {
        case ACCION_BANO:       colorAccion = C_PURPURA; break;
        case ACCION_AGUA:       colorAccion = C_CYAN;    break;
        case ACCION_ENFERMERIA: colorAccion = C_VERDE;   break;
        default:                colorAccion = C_DORADO;  break;
    }

    // Barra superior con boton Volver + titulo de accion
    tft.fillRoundRect(0, 0, SCREEN_W, 25, 0, C_BOTON_BG);

    // Boton "< Volver" a la izquierda
    tft.fillRoundRect(4, 2, 68, 21, 4, C_FONDO);
    tft.drawRoundRect(4, 2, 68, 21, 4, C_GRIS);
    tft.setTextColor(C_GRIS, C_FONDO);
    textoCentrado(38, 12, "< Volver", 1);

    // Titulo de accion a la derecha del boton
    tft.setTextColor(colorAccion, C_BOTON_BG);
    tft.setTextSize(1);
    tft.setCursor(80, 9);
    tft.print(tituloAccion[(int)accion]);

    // Campo "No. Lista:"
    tft.setTextColor(C_TEXTO, C_FONDO);
    textoCentrado(SCREEN_W/2, 35, "No. Lista:", 2);

    tft.fillRoundRect(SCREEN_W/2 - 50, 48, 100, 22, 6, C_BOTON_BG);
    tft.drawRoundRect(SCREEN_W/2 - 50, 48, 100, 22, 6, colorAccion);
    tft.setTextColor(C_TEXTO, C_BOTON_BG);
    textoCentrado(SCREEN_W/2, 59, numeroActual, 2);

    // Teclado numerico
    const char teclas[12][3] = {"1","2","3", "4","5","6", "7","8","9", "<","0","OK"};

    for (int i = 0; i < 12; i++) {
        int col = i % 3;
        int row = i / 3;
        int x = KEY_X0 + col * (KEY_W + KEY_GAP);
        int y = KEY_Y0 + row * (KEY_H + KEY_GAP);

        uint16_t borde = C_GRIS;
        uint16_t texColor = C_TEXTO;
        if (i == 11) { borde = C_VERDE; texColor = C_VERDE; }
        else if (i == 9) { borde = C_AMARILLO; texColor = C_AMARILLO; }

        tft.fillRoundRect(x, y, KEY_W, KEY_H, 6, C_BOTON_BG);
        tft.drawRoundRect(x, y, KEY_W, KEY_H, 6, borde);
        tft.setTextColor(texColor, C_BOTON_BG);
        textoCentrado(x + KEY_W/2, y + KEY_H/2, teclas[i], 2);
    }
}

// ============================================
// PANTALLAS AUXILIARES
// ============================================
void dibujarEsperando() {
    tft.fillScreen(C_FONDO);
    pantallaActual = PANTALLA_ESPERANDO;
    tft.setTextColor(C_PURPURA, C_FONDO);
    textoCentrado(SCREEN_W/2, SCREEN_H/2, "Procesando...", 2);
}

void dibujarCargando(const char* texto) {
    tft.fillScreen(C_FONDO);
    pantallaActual = PANTALLA_ESPERANDO;
    tft.setTextColor(C_PURPURA, C_FONDO);
    textoCentrado(SCREEN_W/2, SCREEN_H/2 - 10, "Cargando...", 2);
    tft.setTextColor(C_TEXTO, C_FONDO);
    textoCentrado(SCREEN_W/2, SCREEN_H/2 + 15, texto, 1);
}

void mostrarMensaje(const char* linea1, const char* linea2, bool esExito) {
    tft.fillScreen(C_FONDO);
    pantallaActual = PANTALLA_MENSAJE;
    mensajeTimestamp = millis();

    uint16_t color = esExito ? C_VERDE : C_ROJO;

    tft.setTextColor(color, C_FONDO);
    textoCentrado(SCREEN_W/2, 60, esExito ? "OK" : "XX", 4);

    tft.setTextColor(C_TEXTO, C_FONDO);
    textoCentrado(SCREEN_W/2, 120, linea1, 2);

    tft.setTextColor(color, C_FONDO);
    textoCentrado(SCREEN_W/2, 155, linea2, 1);
}

// ============================================
// DETECCION DE TOQUES
// ============================================
int detectarToqueGrupos(uint16_t x, uint16_t y) {
    int btnH = 40;
    int btnGap = 6;
    int y0 = 32;
    int inicio = paginaGrupos * GRUPOS_POR_PAG;
    int fin = inicio + GRUPOS_POR_PAG;
    if (fin > totalGrupos) fin = totalGrupos;

    // Botones de grupo
    for (int i = inicio; i < fin; i++) {
        int by = y0 + (i - inicio) * (btnH + btnGap);
        if (x >= 10 && x < SCREEN_W - 10 && y >= by && y < by + btnH) {
            return i;
        }
    }

    // Navegacion
    int totalPags = (totalGrupos + GRUPOS_POR_PAG - 1) / GRUPOS_POR_PAG;
    if (totalPags > 1) {
        int navY = y0 + GRUPOS_POR_PAG * (btnH + btnGap) + 5;
        // Anterior
        if (paginaGrupos > 0 && x < 100 && y >= navY && y < navY + 30) {
            paginaGrupos--;
            return -3; // Redibujar
        }
        // Siguiente
        if (paginaGrupos < totalPags - 1 && x > SCREEN_W - 100 && y >= navY && y < navY + 30) {
            paginaGrupos++;
            return -3; // Redibujar
        }
    }

    return -1; // Nada
}

int detectarToquePrincipal(uint16_t x, uint16_t y) {
    // Boton "Cambiar" en barra superior
    if (x >= SCREEN_W - 72 && y < 28) {
        return -2; // Cambiar grupo
    }

    int x1 = BTN_MX, x2 = BTN_MX + BTN_W + BTN_GAP;
    int y1 = BTN_MY, y2 = BTN_MY + BTN_H + BTN_GAP;

    if (x >= x1 && x < x1+BTN_W && y >= y1 && y < y1+BTN_H) return ACCION_BANO;
    if (x >= x2 && x < x2+BTN_W && y >= y1 && y < y1+BTN_H) return ACCION_AGUA;
    if (x >= x1 && x < x1+BTN_W && y >= y2 && y < y2+BTN_H) return ACCION_ENFERMERIA;
    if (x >= x2 && x < x2+BTN_W && y >= y2 && y < y2+BTN_H) return ACCION_REGRESO;

    return -1;
}

char detectarToqueTeclado(uint16_t x, uint16_t y) {
    // Boton "< Volver" en barra superior izquierda
    if (x >= 4 && x < 72 && y < 25) {
        return 'X';
    }

    const char mapa[] = {'1','2','3', '4','5','6', '7','8','9', 'B','0','C'};

    for (int i = 0; i < 12; i++) {
        int col = i % 3;
        int row = i / 3;
        int bx = KEY_X0 + col * (KEY_W + KEY_GAP);
        int by = KEY_Y0 + row * (KEY_H + KEY_GAP);

        if (x >= bx && x < bx+KEY_W && y >= by && y < by+KEY_H) {
            return mapa[i];
        }
    }

    return 0;
}
