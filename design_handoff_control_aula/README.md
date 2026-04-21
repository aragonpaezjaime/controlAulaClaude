# Handoff: Control de Aula — Rediseño Gamer UI

## Overview
Rediseño completo de los dos dashboards principales del sistema de gestión escolar "Control de Aula". El nuevo estilo es **Cyberpunk/RPG gamer**: fondos oscuros profundos, tipografía gamer (Orbitron + Rajdhani), bordes neon con glow, y una paleta de acento cyan/gold/purple.

Se rediseñaron dos vistas:
1. **Index / Selección de Grupos** — pantalla principal con grid de tarjetas de grupos
2. **Dashboard / Tarjetas de Alumnos** — vista de un grupo con tarjetas RPG por alumno (XP, HP, acciones)

## Sobre los archivos de diseño
Los archivos HTML en esta carpeta (`Control de Aula - Index.html` y `Control de Aula - Dashboard.html`) son **prototipos de referencia de diseño creados en HTML estático** — muestran la apariencia visual e interacciones esperadas, pero contienen datos de muestra hardcodeados y NO son código de producción.

**La tarea de Claude Code es**: Reimplementar estos diseños dentro del entorno existente del proyecto (Node.js + HTML/CSS/JS vanilla según lo detectado en `/public`), reemplazando o actualizando los archivos `/public/index.html`, `/public/dashboard.html` y `/public/css/styles.css` para reflejar el nuevo sistema visual, manteniendo toda la lógica JS existente intacta.

## Fidelidad
**Alta fidelidad (hifi)** — Los prototipos son pixel-perfect con colores finales, tipografía, espaciado e interacciones. El desarrollador debe recrear la UI fielmente usando el sistema de archivos existente en `/public`.

---

## Pantallas / Vistas

### 1. Index — Selección de Grupos (`/public/index.html`)

**Propósito**: El docente ve todos sus grupos y hace clic para entrar al dashboard de uno.

#### Layout
- Contenedor max-width: `1380px`, centrado, padding: `28px 24px`
- Header panel arriba, grid de cards debajo
- Grid: `repeat(auto-fill, minmax(260px, 1fr))`, gap `20px`

#### Header Panel
- Background: `linear-gradient(135deg, rgba(10,15,30,0.97), rgba(15,22,40,0.97))`
- Border: `1px solid rgba(0,229,255,0.18)`, border-radius: `16px`
- Padding: `32px 40px`
- Línea superior (borde decorativo): `height: 2px`, `background: linear-gradient(90deg, transparent, #00e5ff, #a855f7, #fbbf24, transparent)`
- Box-shadow: `0 0 40px rgba(0,229,255,0.06), 0 20px 40px rgba(0,0,0,0.5)`

**Logo hexagonal**:
- 72×72px, border-radius 50%
- Border: `2px solid rgba(0,229,255,0.4)`
- Box-shadow: `0 0 20px rgba(0,229,255,0.25)` + animación `logoPulse` (glow que pulsa cada 3s)
- Contiene SVG hexágono con texto "CA"

**Título**:
- Tag superior: `font-family: Orbitron, 0.65rem, letter-spacing: 4px, color: #00e5ff`
- Título principal: `font-family: Orbitron, 2rem, font-weight: 900`
- Gradiente texto: `linear-gradient(135deg, #fff 0%, #00e5ff 60%, #a855f7 100%)`
- Subtítulo: `Rajdhani, 1rem, color: #94a3b8`

**Botones de acción** (top-right del header):
- "Administrar Grupos": border `rgba(251,191,36,0.5)`, color `#fbbf24`, bg `rgba(251,191,36,0.15)`
- "Respaldar XP/HP": border `rgba(16,185,129,0.5)`, color `#10b981`, bg `rgba(16,185,129,0.15)`
- Hover: bg más opaco + `box-shadow` glow del color correspondiente + `translateY(-2px)`
- Padding: `11px 20px`, border-radius: `8px`, font: `Rajdhani 700 0.9rem uppercase`

#### Grupo Cards
- Background: `#0c1120`
- Border: `1px solid rgba(0,229,255,0.15)`, border-radius: `14px`
- Padding: `28px 26px 24px`
- Box-shadow: `0 4px 20px rgba(0,0,0,0.3)`
- **Hover**: `border-color: rgba(0,229,255,0.4)`, `translateY(-6px)`, `box-shadow: 0 0 30px rgba(0,229,255,0.12), 0 12px 40px rgba(0,0,0,0.4)`
- Pseudo `::before` (línea top): `height 2px`, `linear-gradient(90deg, #fbbf24, #a855f7)`, `scaleX(0)` → `scaleX(1)` en hover
- Corner accent: triángulo top-right `40×40px` con border izq+abajo `rgba(0,229,255,0.15)`

**Grado** (ej. "2°A"):
- `font-family: Orbitron, 2rem, font-weight: 900`
- Gradiente: `linear-gradient(135deg, #fbbf24, #f59e0b)`
- Margin-bottom: `18px`

**Materia**: `Rajdhani 600 1rem, color: #00e5ff`, icono SVG inline

**Info rows** (Ciclo, Clases): `Rajdhani 0.9rem, color: #94a3b8`, icono SVG 14px

**Badge nivel**: 
- `linear-gradient(135deg, rgba(168,85,247,0.15), rgba(124,58,237,0.1))`
- Border: `rgba(168,85,247,0.35)`, border-radius `30px`
- Color: `#a855f7, Rajdhani 700 0.8rem`

**Flecha hover**: círculo `32px`, aparece con `opacity 0→1` + `translateX(-6px→0)` en hover

---

### 2. Dashboard — Tarjetas de Alumnos (`/public/dashboard.html`)

**Propósito**: Vista del grupo activo con tarjeta RPG por alumno mostrando XP, HP, actividades y botones de acción.

#### Header Panel
Igual que Index pero con contenido de grupo:
- Título: `{grado}°{grupo} — {materia}` en Orbitron
- Meta: Nivel escolar | Ciclo | Clases (cyan highlight)

**Barra de navegación** (botones de acción):
Cada botón tiene su color semántico:
| Botón | Border color | Text color |
|---|---|---|
| Volver a grupos | `rgba(255,255,255,0.15)` | `#94a3b8` |
| Iniciar Clase | `rgba(16,185,129,0.5)` | `#10b981` |
| Tabla Asistencias | `rgba(16,185,129,0.35)` | `#10b981` |
| Ranking | `rgba(245,158,11,0.45)` | `#fbbf24` |
| Ver Historial | `rgba(0,229,255,0.35)` | `#00e5ff` |
| Actividades | `rgba(236,72,153,0.4)` | `#ec4899` |
| Importar Plickers | `rgba(168,85,247,0.4)` | `#a855f7` |
| Gestionar Alumnos | `rgba(59,130,246,0.4)` | `#3b82f6` |

Todos: `background: transparent`, border `1px solid`, padding `9px 16px`, border-radius `8px`, Rajdhani 700 uppercase, hover: bg rgba del color + `translateY(-2px)`

**Toggle de vista** (grid/list): fondo `rgba(0,0,0,0.4)`, botón activo: `linear-gradient(135deg, #7c3aed, #a855f7)` con glow

#### Alumno Cards

**Estructura general**:
- Background: `#0c1120`
- Border: `1px solid rgba(255,255,255,0.06)`, border-radius: `14px`
- Padding: `22px`
- `::before` línea top: `linear-gradient(90deg, #fbbf24, #ef4444)`, opacity `0.7`
- Hover: border-color `rgba(0,229,255,0.25)`, `translateY(-5px)`, glow shadow

**Badge de número** (ranking):
- 52×52px, border-radius 50%
- Background: `rgba(251,191,36,0.12)`, border: `2px solid rgba(251,191,36,0.45)`
- Font: Orbitron 900 1.1rem, color: `#fbbf24`
- Box-shadow: `0 0 14px rgba(251,191,36,0.2)`
- Pseudo `::before`: anillo cónico rotatorio `conic-gradient(from 0deg, #fbbf24, transparent 60%, #fbbf24)`, animación `rotateBadge 4s linear infinite`

**Nombre alumno**:
- Línea 1 (nombre): Rajdhani 700 1rem, `#e2e8f0`
- Línea 2 (apellidos): Rajdhani 500 0.88rem, `#94a3b8`

**Stat boxes** (grid 2 columnas):
- Background: `rgba(0,0,0,0.3)`, border: `rgba(255,255,255,0.06)`, border-radius: `10px`, padding `12px 14px`
- Hover: border cyan, bg rgba(cyan, 0.04)
- Label: Rajdhani 700 0.68rem, letter-spacing 1.5px, color `#475569`, uppercase
- **Actividades box**: dots de colores 16×16px, border-radius 4px
  - ok: `rgba(16,185,129,0.2)` / `#10b981`
  - mid: `rgba(245,158,11,0.2)` / `#f59e0b`
  - miss: `rgba(239,68,68,0.15)` / `#ef4444`
- **XP box** (`.xp-box`): border `rgba(251,191,36,0.15)`, hover glow gold
  - Valor: Orbitron 900 1.3rem, gradiente `linear-gradient(135deg, #fbbf24, #f59e0b)`

**Barra XP**:
- Track: `height 10px`, bg `rgba(255,255,255,0.05)`, border `rgba(255,255,255,0.06)`, radius `6px`
- Fill: `linear-gradient(90deg, #f59e0b, #fbbf24)`, ancho dinámico `(xp/10000)*100%`
- Shimmer: pseudo `::after` animado de izquierda a derecha, `rgba(255,255,255,0.3)`

**Barra HP**:
- Track: `height 22px`, bg `rgba(239,68,68,0.12)`, border `rgba(239,68,68,0.3)`, radius `8px`
- Fill normal (>60%): `linear-gradient(90deg, #ef4444, #f87171)`
- Fill medium (30-60%): `linear-gradient(90deg, #f59e0b, #ef4444)`
- Fill low (<30%): `#ef4444` + animación pulso `opacity 1→0.65→1` cada 1s
- Muestra número HP centrado en Orbitron 0.72rem
- Highlight superior: pseudo `::after` `linear-gradient(180deg, rgba(255,255,255,0.15), transparent)`

**Botones de acción**:
- Flex row, gap `8px`
- **Salida**: `linear-gradient(135deg, #2563eb, #1d4ed8)`, shadow `rgba(37,99,235,0.3)`
- **Disciplina**: `linear-gradient(135deg, #dc2626, #b91c1c)`, shadow `rgba(220,38,38,0.3)`
- Hover: `translateY(-2px)` + shadow más intenso
- Font: Rajdhani 800 0.85rem uppercase, letter-spacing 1px, border-radius 10px

**Estados de asistencia** (cuando clase activa):
- `.ausente`: `opacity: 0.55`, `grayscale(40%)`, border rojo
- `.retardo`: border gold
- `.justificado`: border azul
- Badge posición `top:12px, right:12px`, padding `4px 10px`, radius `6px`

---

## Design Tokens

```css
:root {
  /* Fondos */
  --bg:       #060810;
  --bg2:      #0a0f1e;
  --bg3:      #0f1628;
  --card:     #0c1120;
  --card2:    #111828;

  /* Acentos neon */
  --cyan:     #00e5ff;
  --cyan2:    #00b4cc;
  --purple:   #a855f7;
  --purple2:  #7c3aed;
  --gold:     #fbbf24;
  --gold2:    #f59e0b;

  /* Gameplay */
  --green:    #10b981;
  --red:      #ef4444;
  --blue:     #3b82f6;

  /* Texto */
  --t1:       #e2e8f0;   /* primario */
  --t2:       #94a3b8;   /* secundario */
  --t3:       #475569;   /* muted */

  /* Bordes */
  --border:   rgba(0,229,255,0.15);
  --border2:  rgba(168,85,247,0.25);
}
```

## Tipografía

```css
/* Importar en <head> */
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');

/* Uso */
font-family: 'Orbitron', sans-serif;   /* títulos, números, badges */
font-family: 'Rajdhani', sans-serif;   /* cuerpo, botones, labels */
```

## Fondo Global

```css
body {
  background: #060810;
}
/* Capa de radiales atmosféricos + grid de puntos */
body::before {
  content: '';
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(circle at 15% 15%, rgba(0,229,255,0.04) 0%, transparent 45%),
    radial-gradient(circle at 85% 85%, rgba(168,85,247,0.04) 0%, transparent 45%),
    linear-gradient(rgba(0,229,255,0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,229,255,0.025) 1px, transparent 1px);
  background-size: auto, auto, 60px 60px, 60px 60px;
}
/* Scanlines (efecto retro-gamer) */
body::after {
  content: '';
  position: fixed; inset: 0; z-index: 200; pointer-events: none;
  background: repeating-linear-gradient(
    0deg, transparent, transparent 3px,
    rgba(0,0,0,0.025) 3px, rgba(0,0,0,0.025) 4px
  );
}
```

## Animaciones clave

```css
/* Glow pulsante del logo */
@keyframes logoPulse {
  0%,100% { box-shadow: 0 0 20px rgba(0,229,255,0.25); }
  50%      { box-shadow: 0 0 35px rgba(0,229,255,0.45); }
}

/* Anillo rotatorio en badges de número */
@keyframes rotateBadge {
  to { transform: rotate(360deg); }
}

/* Shimmer en barras de progreso */
@keyframes barShine {
  from { left: -60%; }
  to   { left: 200%; }
}

/* Pulso HP crítico */
@keyframes pulseLow {
  0%,100% { opacity: 1; }
  50%      { opacity: 0.65; }
}
```

## Interacciones

- **Cards de grupo**: hover `translateY(-6px)`, línea superior aparece con `scaleX(1)`, flecha aparece
- **Cards de alumno**: hover `translateY(-5px)` + border cyan + overlay glassmorphism
- **Stat XP box**: click abre modal para ajustar XP/HP (lógica existente)
- **Stat Actividades box**: click abre timeline de actividades (lógica existente)
- **Vista Grid/List**: toggle guarda preferencia en `localStorage('dashView')`
- **Btn Iniciar Clase**: cambia a "Finalizar Clase" cuando hay clase activa (lógica existente en sessionStorage)

## Assets

- **Fuentes**: Orbitron + Rajdhani via Google Fonts CDN (no requieren descarga)
- **Iconos**: SVG inline (no hay dependencias externas de iconos)
- **Logo**: El SVG existente en `/public/images/logo-escuela.svg` se mantiene; se muestra filtrado a blanco (`filter: brightness(0) invert(1)`) dentro de un círculo con borde cyan

## Archivos de referencia

```
design_handoff_control_aula/
├── README.md                          ← Este archivo
├── Control de Aula - Index.html       ← Prototipo: pantalla de selección de grupos
└── Control de Aula - Dashboard.html   ← Prototipo: dashboard de alumnos
```

## Instrucciones para Claude Code

1. Leer este README completo antes de tocar código
2. **No reemplazar la lógica JS** — solo actualizar estilos CSS y estructura HTML
3. El archivo principal de estilos es `/public/css/styles.css` — reemplazarlo con el nuevo sistema visual
4. Actualizar `/public/index.html` para que el `.grupo-card` y `.header` usen la nueva estructura
5. Actualizar `/public/dashboard.html` para que `.alumno-card`, `.header`, botones y barras usen el nuevo diseño
6. Agregar el import de Google Fonts en el `<head>` de ambos archivos HTML
7. Verificar que todas las clases JS existentes (`.alumno-ausente`, `.alumno-retardo`, etc.) sigan funcionando con los nuevos estilos

## Notas adicionales

- El proyecto usa vanilla JS + CSS (sin frameworks) — mantener esa arquitectura
- Los modales existentes (salida, disciplina, ajuste XP) deben heredar el nuevo tema oscuro automáticamente si se actualizan las variables CSS en `:root`
- El widget de salidas (`#widget-salidas`) debe actualizarse con border cyan en lugar del purple original
