# Instrucciones para Claude Code — Rediseño Control de Aula

## Tu misión

Tienes que aplicar un rediseño visual completo al sistema de gestión escolar "Control de Aula". El nuevo estilo es **Cyberpunk/RPG Gamer**: fondos oscuros profundos, tipografía gamer (Orbitron + Rajdhani), bordes neon con glow. Los archivos de referencia visual están en esta misma carpeta.

**REGLA CRÍTICA**: Debes mantener TODA la lógica JavaScript existente intacta. Solo cambias HTML estructura y CSS estilos. No toques las funciones JS, los endpoints de API, ni el sistema de sessionStorage/localStorage.

---

## Archivos a modificar

```
/public/css/styles.css          ← REEMPLAZAR COMPLETO con el nuevo sistema
/public/index.html              ← Actualizar estructura HTML + importar fuentes
/public/dashboard.html          ← Actualizar estructura HTML
/public/tabla-asistencias.html  ← Actualizar estructura HTML
```

---

## Paso 1 — Nuevo sistema CSS global (`/public/css/styles.css`)

Reemplaza el contenido completo con estas variables y estilos base. Mantén todas las clases que usa el JS (`.notification`, `.spinner`, `.modal-overlay`, `.modal`, etc.) pero actualizalas al nuevo estilo.

### Variables CSS

```css
:root {
  /* Fondos */
  --bg:            #060810;
  --bg2:           #0a0f1e;
  --bg3:           #0f1628;
  --card-bg:       linear-gradient(145deg, #0c1120 0%, #0a0d1a 100%);
  --card-border:   rgba(0,229,255,0.15);

  /* Acentos */
  --primary-color:   #6366f1;
  --primary-dark:    #4338ca;
  --secondary-color: #a855f7;
  --accent-purple:   #a855f7;
  --accent-purple-dark: #7c3aed;
  --accent-gold:     #fbbf24;
  --accent-gold-dark:#f59e0b;
  --cyan:            #00e5ff;

  /* Gameplay */
  --hp-color:      #ef4444;
  --hp-glow:       #dc2626;
  --xp-color:      #fbbf24;
  --xp-glow:       #f59e0b;
  --level-color:   #3b82f6;
  --success-color: #10b981;
  --danger-color:  #ef4444;
  --warning-color: #f59e0b;

  /* Texto */
  --text-primary:   #e2e8f0;
  --text-secondary: #94a3b8;
  --text-muted:     #475569;

  /* Efectos */
  --glow-gold:   0 0 20px rgba(251,191,36,0.4);
  --glow-blue:   0 0 20px rgba(59,130,246,0.4);
  --glow-purple: 0 0 20px rgba(139,92,246,0.4);
  --glow-cyan:   0 0 20px rgba(0,229,255,0.3);
  --shadow-elevated: 0 20px 25px -5px rgba(0,0,0,0.6);

  /* Variables legacy (mantener para compatibilidad con JS) */
  --bg-gradient: linear-gradient(135deg, #060810 0%, #0a0f1e 50%, #060810 100%);
  --input-bg:    rgba(0,229,255,0.04);
  --border-color: rgba(0,229,255,0.2);
}
```

### Body y fondo

```css
body {
  font-family: 'Rajdhani', 'Segoe UI', sans-serif;
  background: var(--bg);
  background-attachment: fixed;
  color: var(--text-primary);
  line-height: 1.6;
  min-height: 100vh;
}

/* Grid de puntos gamer */
body::before {
  content: '';
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(circle at 10% 10%, rgba(0,229,255,0.04) 0%, transparent 45%),
    radial-gradient(circle at 90% 90%, rgba(168,85,247,0.04) 0%, transparent 45%),
    linear-gradient(rgba(0,229,255,0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0,229,255,0.025) 1px, transparent 1px);
  background-size: auto, auto, 60px 60px, 60px 60px;
}

/* Scanlines retro */
body::after {
  content: '';
  position: fixed; inset: 0; z-index: 200; pointer-events: none;
  background: repeating-linear-gradient(
    0deg, transparent, transparent 3px,
    rgba(0,0,0,0.022) 3px, rgba(0,0,0,0.022) 4px
  );
}
```

### Header panel

```css
.header {
  background: linear-gradient(135deg, rgba(10,15,30,0.97), rgba(15,22,40,0.97));
  border: 1px solid rgba(0,229,255,0.15);
  border-radius: 16px;
  padding: 28px 34px;
  margin-bottom: 28px;
  position: relative; overflow: hidden;
  box-shadow: 0 0 40px rgba(0,229,255,0.05), 0 16px 40px rgba(0,0,0,0.5);
}
/* Línea neon superior */
.header::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, transparent, #00e5ff, #a855f7, #fbbf24, transparent);
}
.header h1 {
  font-family: 'Orbitron', sans-serif;
  font-size: 1.8rem; font-weight: 900; letter-spacing: 0.5px;
  background: linear-gradient(135deg, #fff 0%, #00e5ff 70%);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
  display: flex; align-items: center; gap: 14px; margin-bottom: 8px;
}
```

### Cards de grupos

```css
.grupos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 28px;
}
.grupo-card {
  background: linear-gradient(145deg, #0c1120 0%, #0a0d1a 100%);
  border: 1px solid rgba(0,229,255,0.15);
  border-radius: 14px; padding: 28px 24px;
  cursor: pointer; position: relative; overflow: hidden;
  transition: all 0.3s cubic-bezier(0.2,0.8,0.2,1);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.grupo-card::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, #fbbf24, #a855f7);
  transform: scaleX(0); transform-origin: left;
  transition: transform 0.3s ease;
}
.grupo-card:hover {
  border-color: rgba(0,229,255,0.4);
  transform: translateY(-6px);
  box-shadow: 0 0 30px rgba(0,229,255,0.12), 0 12px 40px rgba(0,0,0,0.4);
}
.grupo-card:hover::before { transform: scaleX(1); }
.grupo-card h3 {
  font-family: 'Orbitron', sans-serif;
  font-size: 2rem; font-weight: 900;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 14px;
}
.grupo-card .nivel {
  display: inline-flex; align-items: center;
  padding: 7px 16px; border-radius: 30px;
  background: linear-gradient(135deg, rgba(168,85,247,0.15), rgba(124,58,237,0.1));
  border: 1px solid rgba(168,85,247,0.35);
  color: #a855f7; font-size: 0.82rem; font-weight: 700;
  margin-top: 14px;
}
```

### Cards de alumnos

```css
.alumnos-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 18px; margin-top: 24px;
}
.alumno-card {
  background: linear-gradient(145deg, #0c1120 0%, #0a0d1a 100%);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: 14px; padding: 22px;
  position: relative; overflow: hidden;
  transition: all 0.28s cubic-bezier(0.2,0.8,0.2,1);
  box-shadow: 0 4px 20px rgba(0,0,0,0.3);
}
.alumno-card::before {
  content: '';
  position: absolute; top: 0; left: 0; right: 0; height: 2px;
  background: linear-gradient(90deg, #fbbf24, #ef4444);
  opacity: 0.7;
}
.alumno-card:hover {
  border-color: rgba(0,229,255,0.25);
  transform: translateY(-5px);
  box-shadow: 0 0 25px rgba(0,229,255,0.09), 0 12px 35px rgba(0,0,0,0.45);
}
```

### Badge de número de lista

```css
.num-lista-circle, .alumno-numero-lista {
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(251,191,36,0.12), rgba(245,158,11,0.06));
  border: 2px solid rgba(251,191,36,0.45);
  display: flex; align-items: center; justify-content: center;
  font-family: 'Orbitron', sans-serif; font-weight: 900;
  color: #fbbf24;
  box-shadow: 0 0 14px rgba(251,191,36,0.2);
}
```

### Barras de progreso

```css
/* XP */
.xp-progress-bar {
  width: 100%; height: 10px; border-radius: 6px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.06); overflow: hidden;
}
.xp-progress-fill {
  height: 100%; border-radius: 6px;
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
  position: relative; overflow: hidden;
}
.xp-progress-fill::after {
  content: '';
  position: absolute; top: 0; left: -100%; width: 60%; height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
  animation: shimmer 2.5s infinite;
}
@keyframes shimmer { to { left: 200%; } }

/* HP */
.health-bar-container {
  width: 100%; height: 22px; border-radius: 8px;
  background: rgba(239,68,68,0.12);
  border: 1px solid rgba(239,68,68,0.3); overflow: hidden;
}
.health-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #ef4444, #f87171);
  display: flex; align-items: center; justify-content: center;
  font-family: 'Orbitron', sans-serif; font-size: 0.72rem; font-weight: 900;
  color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,0.5);
}
.health-bar-fill.medium { background: linear-gradient(90deg, #f59e0b, #ef4444); }
.health-bar-fill.low    { background: #ef4444; animation: pulseLow 1s infinite; }
@keyframes pulseLow { 0%,100%{opacity:1} 50%{opacity:0.65} }
```

### Botones de acción

```css
.action-btn {
  flex: 1; padding: 13px 8px; border: none; border-radius: 10px;
  font-family: 'Rajdhani', sans-serif; font-size: 0.88rem; font-weight: 800;
  letter-spacing: 1px; text-transform: uppercase; cursor: pointer;
  transition: all 0.25s;
}
.action-btn:hover { transform: translateY(-2px); }
.action-btn.salida {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #fff; box-shadow: 0 3px 12px rgba(37,99,235,0.3);
}
.action-btn.salida:hover { box-shadow: 0 6px 20px rgba(37,99,235,0.5); }
.action-btn.disciplina {
  background: linear-gradient(135deg, #dc2626, #b91c1c);
  color: #fff; box-shadow: 0 3px 12px rgba(220,38,38,0.3);
}
.action-btn.disciplina:hover { box-shadow: 0 6px 20px rgba(220,38,38,0.5); }
```

### Botones generales (`.back-button`, `.btn`)

```css
.back-button, .btn {
  display: inline-flex; align-items: center; gap: 7px;
  padding: 10px 18px; border-radius: 8px;
  font-family: 'Rajdhani', sans-serif; font-size: 0.88rem; font-weight: 800;
  letter-spacing: 0.5px; text-transform: uppercase; cursor: pointer;
  transition: all 0.22s; border: 1px solid rgba(255,255,255,0.15);
  background: transparent; color: var(--text-secondary);
}
.back-button:hover, .btn:hover {
  border-color: rgba(255,255,255,0.3); color: var(--text-primary);
  background: rgba(255,255,255,0.04); transform: translateY(-1px);
}
.btn-primary {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  border-color: transparent; color: #0c1120;
  box-shadow: 0 3px 12px rgba(251,191,36,0.3);
}
.btn-primary:hover { box-shadow: 0 6px 20px rgba(251,191,36,0.45); border-color: transparent; }
.btn-secondary {
  background: rgba(255,255,255,0.05);
  border-color: rgba(255,255,255,0.12); color: var(--text-secondary);
}
```

### Modales

```css
.modal-overlay {
  display: none; position: fixed; inset: 0;
  background: rgba(0,0,0,0.85); backdrop-filter: blur(8px);
  z-index: 1000; justify-content: center; align-items: center;
}
.modal-overlay.active { display: flex; animation: fadeIn 0.25s ease; }
.modal {
  background: linear-gradient(145deg, #0c1120 0%, #0a0d1a 100%);
  border: 1px solid rgba(0,229,255,0.2);
  border-radius: 16px; padding: 32px; max-width: 520px; width: 90%;
  max-height: 90vh; overflow-y: auto;
  box-shadow: 0 0 40px rgba(0,229,255,0.08), 0 20px 40px rgba(0,0,0,0.6);
  animation: slideUp 0.35s cubic-bezier(0.175,0.885,0.32,1.275);
}
.modal h3 {
  font-family: 'Orbitron', sans-serif; font-size: 1.1rem; font-weight: 700;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text; margin-bottom: 16px;
}
```

### Inputs dentro de modales

```css
.modal-input, input[type="text"], input[type="number"], textarea, select {
  background: rgba(0,229,255,0.04);
  border: 1px solid rgba(0,229,255,0.2);
  border-radius: 9px; color: var(--text-primary);
  font-family: 'Rajdhani', sans-serif; font-size: 0.95rem; font-weight: 600;
  padding: 11px 14px; width: 100%; transition: all 0.2s;
}
.modal-input:focus, input:focus, textarea:focus, select:focus {
  outline: none;
  border-color: rgba(0,229,255,0.5);
  background: rgba(0,229,255,0.07);
  box-shadow: 0 0 12px rgba(0,229,255,0.1);
}
```

### Spinner y estados

```css
.spinner {
  width: 48px; height: 48px; border-radius: 50%;
  border: 3px solid rgba(0,229,255,0.12);
  border-top-color: #00e5ff;
  animation: spin 0.9s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.notification {
  position: fixed; top: 20px; right: 20px; z-index: 9999;
  padding: 14px 22px; border-radius: 10px; font-weight: 700;
  font-family: 'Rajdhani', sans-serif; font-size: 0.95rem;
  animation: slideNotif 0.3s cubic-bezier(0.2,0.8,0.2,1);
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
  border: 1px solid rgba(255,255,255,0.1);
}
@keyframes slideNotif {
  from { transform: translateX(120%); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}
.notification.success { background: linear-gradient(135deg, #10b981, #059669); color: #fff; }
.notification.error   { background: linear-gradient(135deg, #ef4444, #dc2626); color: #fff; }

/* Scrollbar */
::-webkit-scrollbar { width: 8px; }
::-webkit-scrollbar-track { background: rgba(0,0,0,0.3); border-radius: 4px; }
::-webkit-scrollbar-thumb { background: rgba(0,229,255,0.2); border-radius: 4px; }
::-webkit-scrollbar-thumb:hover { background: rgba(0,229,255,0.35); }
```

---

## Paso 2 — Importar fuentes en todos los HTML

Agrega esto en el `<head>` de **cada archivo HTML** (antes del `<link rel="stylesheet">`):

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

---

## Paso 3 — Actualizar estructura HTML

### `/public/index.html` — Header

Reemplaza el `<div class="header">` con esta estructura (mantén el JS igual):

```html
<div class="header" style="position:relative;">
  <div style="display:flex; align-items:center; gap:20px; margin-bottom:14px;">
    <div style="width:60px;height:60px;flex-shrink:0;border-radius:50%;
                background:linear-gradient(135deg,#0f1628,#111828);
                border:2px solid rgba(0,229,255,0.35);
                display:flex;align-items:center;justify-content:center;
                box-shadow:0 0 16px rgba(0,229,255,0.2);">
      <img src="/images/logo-escuela.svg" alt="Logo" style="width:36px;height:36px;filter:brightness(0) invert(1);opacity:0.9;">
    </div>
    <div>
      <div style="font-family:'Orbitron',sans-serif;font-size:0.62rem;letter-spacing:3px;color:#00e5ff;margin-bottom:4px;opacity:0.8;">SISTEMA DE GESTIÓN ESCOLAR</div>
      <h1 style="font-family:'Orbitron',sans-serif;font-size:1.8rem;font-weight:900;
                 background:linear-gradient(135deg,#fff 0%,#00e5ff 70%);
                 -webkit-background-clip:text;-webkit-text-fill-color:transparent;
                 background-clip:text;margin-bottom:6px;">Control de Aula</h1>
      <p style="font-size:0.9rem;color:#94a3b8;">Selecciona un grupo para comenzar la sesión</p>
    </div>
  </div>
  <!-- Mantener botones existentes aquí -->
</div>
```

### `/public/tabla-asistencias.html`

Usa el archivo de referencia `Control de Aula - Tabla Asistencias.html` como guía exacta. La estructura HTML y CSS están completos — puedes copiar los estilos del `<style>` y el HTML del `<body>`, pero mantén el bloque `<script>` original del archivo de producción (que tiene las llamadas reales a la API).

---

## Paso 4 — Verificación

Después de los cambios, verifica:

1. ✅ El fondo es `#060810` oscuro con grid de puntos visible
2. ✅ Los headers tienen línea neon degradada arriba
3. ✅ Los títulos usan fuente Orbitron
4. ✅ Las cards de grupos tienen hover con `translateY(-6px)` y línea dorada
5. ✅ Las cards de alumnos tienen badges circulares dorados con glow
6. ✅ Las barras XP son gold, las HP son rojas con número interno
7. ✅ Los modales existentes heredan el tema oscuro
8. ✅ Toda la lógica JS funciona igual (sessionStorage, API calls, localStorage)

---

## Archivos de referencia incluidos

| Archivo | Qué muestra |
|---|---|
| `Control de Aula - Index.html` | Diseño final de `/public/index.html` |
| `Control de Aula - Dashboard.html` | Diseño final de `/public/dashboard.html` |
| `Control de Aula - Tabla Asistencias.html` | Diseño final de `/public/tabla-asistencias.html` |
| `README.md` | Documentación completa de tokens y componentes |
