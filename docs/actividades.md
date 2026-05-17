# Página: actividades.html

Gestión de actividades del grupo: crear, editar, eliminar y revisar (calificar).

## Vistas principales

### 1. Lista de actividades
- Tabla con todas las actividades del grupo activo.
- Columnas: nombre, XP, fecha límite, acciones.
- Botón **"Nueva actividad"** abre modal de creación.

### 2. Modal "Nueva actividad"
Campos:
- Nombre de la actividad
- Puntos XP
- Fecha límite
- Descripción

### 3. Edición de actividad
- Botón de edición permite modificar todos los campos **excepto XP**
  (para no alterar retroactivamente el puntaje ya otorgado).

### 4. Vista de revisión / calificación
- Al seleccionar una actividad se despliega la tabla con todos los alumnos
  del grupo y sus inputs de calificación y feedback.
- Aparece una **sticky bar** superior con:
  - Nombre de la actividad
  - Descripción
  - Botones de navegación **Anterior / Siguiente** entre actividades

> Detalles de implementación (autoguardado, cache, semáforo, mini-actividades
> en dashboard): ver `docs/features/actividades.md`.
