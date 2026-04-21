# Instrucciones para Claude Code — Tabla de Asistencias

## Tu misión

Aplicar el rediseño visual al archivo `/public/tabla-asistencias.html` del sistema Control de Aula. El archivo de referencia con el diseño final es `Control de Aula - Tabla Asistencias.html` en esta misma carpeta.

**REGLA CRÍTICA**: Mantén TODA la lógica JavaScript intacta. Solo cambias el CSS y la estructura HTML. No toques las funciones JS, los fetch a la API, ni los event listeners.

---

## Qué hacer

### 1. Importar fuentes Google en el `<head>`

Agrega esto **antes** del `<link rel="stylesheet" href="/css/styles.css">`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

### 2. Reemplazar el bloque `<style>` interno

El archivo actual tiene un `<style>` propio con ~200 líneas. Reemplázalo completamente con el `<style>` del archivo de referencia `Control de Aula - Tabla Asistencias.html`.

### 3. Actualizar el HTML del `<body>`

Reemplaza todo el contenido del `<body>` (header, filtros, leyenda, tabla) con el del archivo de referencia — **excepto el bloque `<script>`**: ese debe mantenerse del archivo original de producción que tiene las llamadas reales a la API.

Es decir:
- ✅ Copiar: todo el HTML visible (header, paneles, leyenda, tabla, tooltip, tweaks)
- ✅ Mantener: el bloque `<script>` original con la lógica de la API

---

## Referencia visual

Abre `Control de Aula - Tabla Asistencias.html` en el navegador para ver exactamente cómo debe quedar. Los cambios clave son:

| Elemento | Antes | Después |
|---|---|---|
| Fondo | Gradiente lila | `#060810` oscuro con grid de puntos |
| Header | Gradiente purple | Panel oscuro con línea neon degradada arriba |
| Título | Segoe UI | **Orbitron** bold con gradiente blanco→cyan |
| Filtros | Inputs con borde purple | Inputs con borde cyan glow |
| Botones | Colores planos | Semánticos: purple=semana, gold=buscar, blue=justificar |
| Leyenda | Iconos emoji | Dots de colores con borde (✓ verde, ✗ rojo, ◎ gold, ✦ azul) |
| Tabla header | `rgba(purple, 0.2)` | Dark con fuente Orbitron 0.6rem |
| Celdas asistencia | 40px con emoji | 36px neon border, sin emoji pesado |
| Columnas resumen | Fondo purple | Números en color semántico (verde/rojo/gold/azul) |
| Spinner | Purple | Cyan |
