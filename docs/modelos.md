# Modelos de datos (Mongoose)

Schemas exactos de los 10 modelos. Usar como contrato para reescribir el backend.

Convenciones:
- Todos los modelos tienen `timestamps: true` (createdAt + updatedAt) salvo donde se indique.
- IDs son ObjectIds de MongoDB.

---

## Grupo

```js
{
  grado: Number,         // 1-6, required
  grupo: String,         // required, trim, uppercase (ej. "A", "B")
  nivel: String,         // required, trim (ej. "Secundaria")
  materia: String,       // required, default 'General', trim
  horario: [{
    dia: String,         // enum: Lunes|Martes|Miércoles|Jueves|Viernes|Sábado
    horaInicio: String,  // formato HH:MM (regex)
    horaFin: String      // formato HH:MM (regex)
  }],
  cicloEscolar: String,  // required, formato YYYY-YYYY (regex)
  activo: Boolean,       // default true
  sesionesImpartidas: Number  // default 0, min 0
}
```

**Índices:**
- Compuesto único: `{ grado, grupo, cicloEscolar, nivel, materia }`

**Virtuals:**
- `numeroAlumnos` — count de `Alumno` con `grupo === this._id`.

**Métodos de instancia:**
- `obtenerNombreCompleto()` → `"<grado_formato><grupo> - <materia>"` (1ro/2do/3ro/Nto).
- `obtenerHorarioFormateado()` → string con los horarios o `"Sin horario definido"`.
- `tieneClaseEnDia(dia)` → boolean.

---

## Alumno

```js
{
  nombre: String,                // required, trim
  apellidos: String,             // required, trim
  numeroLista: Number,           // optional, min 1
  grupo: ObjectId (ref Grupo),   // required
  claveZipGrade: String,         // optional, trim, uppercase, sparse
  xp: Number,                    // default 0, min 0
  salud: Number,                 // default 100, min 0, max 100
  avatar: String,                // default genera `${nombre}${Date.now()}`
  avatarConfig: String,          // enum: set1|set2|set3|set4, default 'set1'
  nombrePreferido: String,       // default null
  preferenciaNombre: String,     // enum: nombre|apellido|completo, default 'completo'
  configuracion: {
    notificacionesPush: Boolean, // default true
    temaOscuro: Boolean,         // default false
    idioma: String               // enum: es|en, default 'es'
  },
  activo: Boolean                // default true
}
```

**Índices:**
- `{ grupo: 1 }`
- Text index: `{ nombre: 'text', apellidos: 'text' }`
- Compuesto único sparse: `{ grupo: 1, claveZipGrade: 1 }`

**Virtuals:**
- `nombreCompleto` → `"${nombre} ${apellidos}"`
- `eventos` → todos los `Evento` con `alumno === this._id`

**Métodos de instancia:**
- `obtenerNombreParaLista()` → `"<nombre> - XP: X - ♥️: H"`
- `obtenerNombrePreferido()` → `nombrePreferido` o primera palabra de `nombre`.
- `obtenerNombreConPreferencia()` → array `[{ texto, esPreferido }]` para UI selectora.
- `establecerNombrePreferido(palabra)` → valida que la palabra exista en el nombre completo.
- `obtenerNombreParaMostrar()` → según `preferenciaNombre`.

**Middleware:**
- `pre('save')`: capitaliza nombre y apellidos (primera letra de cada palabra).

> Los campos `avatar` y `avatarConfig` existen pero **no se usan en el frontend actual** (ver `docs/conceptos.md`). Considerar removerlos en la reescritura si no se va a implementar selección de avatar.

---

## Evento (modelo base + 3 discriminadores)

Modelo base con `discriminatorKey: 'tipoEvento'`.

```js
// Base
{
  fecha: Date,           // default Date.now, required
  observaciones: String  // optional, trim
}
```

### Discriminador: `Salida` (modelo `EventoSalida`)

```js
{
  alumno: ObjectId (ref Alumno),  // required
  tipoSalida: String,             // enum: baño|enfermería|agua|otros, required
  horaSalida: Date,               // required, default Date.now
  horaRegreso: Date,              // validator: > horaSalida
  descripcion: String,            // required SOLO si tipoSalida='otros'
  registradoPor: String,          // enum: esp32|manual, default 'manual'
  alertaEnviada: Boolean,         // default false
  duracionMinutos: Number,        // default null (se calcula al regresar)
  estado: String                  // enum: activa|completada|no_regreso, default 'activa'
}
```

**Índices:** `{ alumno: 1, fecha: -1 }`, `{ tipoSalida: 1, fecha: -1 }`

**Métodos:** `obtenerNombreTipo()` → texto descriptivo en español.

**Estáticos:**
- `EventoSalida.contarSalidasBanoSemana(alumnoId, fecha?)` → count semana actual.
- `EventoSalida.obtenerSalidasBanoSemana(alumnoId, fecha?)` → array de salidas.

### Discriminador: `Disciplinario` (modelo `EventoDisciplinario`)

```js
{
  tipoDisciplina: String,        // enum: indisciplina|teléfono|dormido|otros|falta_grupal, required
  alumno: ObjectId (ref Alumno), // required EXCEPTO si tipoDisciplina='falta_grupal'
  grupo: ObjectId (ref Grupo),   // required SOLO si tipoDisciplina='falta_grupal'
  descripcion: String,           // required si tipoDisciplina='otros'
  puntosDescontados: Number      // required, min 0, default 5
}
```

**Índices:** `{ alumno: 1, fecha: -1 }`, `{ grupo: 1, fecha: -1 }`, `{ tipoDisciplina: 1, fecha: -1 }`

**Métodos:** `obtenerNombreTipo()` → texto descriptivo.

### Discriminador: `CalificacionActividad` (modelo `EventoActividad`)

```js
{
  alumno: ObjectId (ref Alumno),       // required
  actividad: ObjectId (ref Actividad), // required
  calificacion: Number,                // required, min 0, max 15 (10 + extras)
  xpGanado: Number,                    // required, min 0
  feedback: String                     // optional, maxlength 500
}
```

**Índices:**
- Compuesto **único**: `{ alumno: 1, actividad: 1 }` (un alumno = una calificación por actividad).
- `{ actividad: 1, fecha: -1 }`, `{ alumno: 1, fecha: -1 }`

**Métodos:** `calcularPorcentaje()` → `round((cal/10)*100)`.

---

## Actividad

```js
{
  titulo: String,         // required, trim, maxlength 200
  descripcion: String,    // optional, trim, maxlength 1000
  grupo: ObjectId (ref Grupo),  // required
  puntosMaximos: Number,  // required, min 1, max 10000
  fecha: Date,            // default Date.now
  activa: Boolean,        // default true
  fechaCreacion: Date     // default Date.now (redundante con timestamps)
}
```

**Índices:** `{ grupo: 1, activa: 1, fecha: -1 }`

**Virtuals:**
- `calificaciones` — `EventoActividad` con `actividad === this._id`.

**Estáticos:**
- `Actividad.obtenerPorGrupo(grupoId, soloActivas=true)` → con grupo populado, sorted por fecha desc.
- `Actividad.obtenerConEstadisticas(actividadId)` → incluye `totalCalificaciones` y `calificaciones[]`.

**Métodos:** `obtenerNombreCompleto()` → `"<titulo> (dd/mm/yyyy)"`.

---

## Asistencia

```js
{
  alumno: ObjectId (ref Alumno),  // required
  grupo: ObjectId (ref Grupo),    // required
  fecha: Date,                    // required, default hoy 00:00:00
  horaRegistro: Date,             // required, default Date.now
  estado: String,                 // enum: presente|ausente|retardo|justificado, required, default 'presente'
  observaciones: String           // optional, trim
}
```

**Índices:**
- Compuesto **único**: `{ alumno, fecha, horaRegistro }` — permite múltiples registros por día con horas distintas.
- `{ grupo: 1, fecha: 1 }`, `{ alumno: 1, fecha: 1 }`

**Estáticos:**
- `Asistencia.obtenerPorGrupoYFecha(grupoId, fecha)` → con alumno populado.
- `Asistencia.obtenerEstadisticasAlumno(alumnoId, fechaInicio, fechaFin)` → counts por estado.
- `Asistencia.registrarGrupo(grupoId, asistencias[], fecha=hoy)` → insertMany (siempre crea, no actualiza — el "upsert" vive en el controller).

**Middleware:**
- `pre('save')`: capitaliza la primera letra de `observaciones`.

> **Importante:** el índice único permite **varias asistencias por alumno y día** mientras tengan `horaRegistro` distinta. Esto soporta el modo clase activa que puede cambiar el estado durante el día. El backend captura `horaRegistro = new Date()` (precisión de milisegundos) para garantizar unicidad.

---

## Ajuste

Registro auditable de cambios manuales de XP/HP. Es la **fuente de verdad** del historial visible al alumno.

```js
{
  alumno: ObjectId (ref Alumno),  // required
  tipo: String,                   // enum: xp|hp, required
  cantidad: Number,               // required (puede ser negativo)
  motivo: String,                 // required, enum (ver lista abajo)
  observaciones: String,          // optional (uso interno docente)
  comentarioAlumno: String,       // optional, maxlength 500 (visible al alumno)
  visibleParaAlumno: Boolean,     // default true
  valorAnterior: Number,          // required
  valorDespues: Number,           // required
  fecha: Date                     // default Date.now
}
```

**Motivos válidos (enum):**
- Académicos: `Tarea`, `Práctica`, `Plickers`, `Jeopardy`, `Reto (examen)`, `Bonus de Constancia (Asistencia)`, `Extra`, `Escaperoom`
- Generales: `Participación destacada`, `Ayudó a compañero`, `Proyecto excelente`, `Trabajo extra`, `Comportamiento ejemplar`, `Evento disciplinario`, `Corrección manual`, `Otro`

**Índices:** `{ alumno: 1, fecha: -1 }`, `{ tipo: 1, fecha: -1 }`

**Estáticos:**
- `Ajuste.obtenerHistorialAlumno(alumnoId, limite=50)` → sorted por fecha desc, alumno populado.
- `Ajuste.obtenerEstadisticasAlumno(alumnoId)` → `{ totalAjustes, xpGanado, xpPerdido, hpGanado, hpPerdido }`.

> **Invariante crítica para reescritura:** todo cambio de XP/HP (manual desde dashboard, evento disciplinario, falta grupal, ajuste grupal, calificación de actividad) **debe crear un Ajuste**. Si no, el alumno no ve el cambio en su historial y se rompe la auditoría.

---

## ProgresoSnapshot

Snapshot diario del estado de cada alumno para gráficas históricas.

```js
{
  alumno: ObjectId (ref Alumno),  // required
  grupo: ObjectId (ref Grupo),    // required
  fecha: Date,                    // required (00:00:00 del día)
  xp: Number,                     // required, min 0
  hp: Number,                     // required, min 0, max 100
  posicionRanking: Number,        // min 1, default null
  promedioGrupoXP: Number,        // min 0, default 0
  promedioGrupoHP: Number,        // min 0, max 100, default 100
  createdAt: Date                 // default Date.now
}
```

> **Nota:** este modelo usa `timestamps: false`. Solo `createdAt` explícito.

**Índices:**
- `{ alumno: 1, fecha: -1 }`, `{ grupo: 1, fecha: -1 }`, `{ fecha: -1 }`
- Compuesto **único**: `{ alumno: 1, fecha: 1 }` — un snapshot por alumno por día.

**Virtuals:**
- `nombreAlumno` → populate desde `Alumno`.

**Estáticos:**
- `ProgresoSnapshot.obtenerProgreso(alumnoId, dias=90)` → sorted asc, lean.
- `ProgresoSnapshot.obtenerUltimo(alumnoId)`.
- `ProgresoSnapshot.calcularEstadisticas(alumnoId, dias=90)` → `{ mejorRacha, tendencia, xpGanado, xpPerdido, xpNeto, posicionActual, posicionInicial, cambioRanking, promedioXP, promedioHP }`.
  - Tendencia se calcula comparando primera mitad vs segunda mitad de snapshots (cambio % >5 = subiendo, <-5 = bajando, sino estable). Requiere ≥14 snapshots.
  - Racha = días consecutivos con XP creciente.

---

## Relaciones (resumen)

```
Grupo ──1:N── Alumno
                ├──1:N── Evento (Salida | Disciplinario | CalificacionActividad)
                ├──1:N── Asistencia
                ├──1:N── Ajuste
                └──1:N── ProgresoSnapshot
Grupo ──1:N── Actividad ──1:N── EventoActividad
Grupo ──1:N── Asistencia
Grupo ──1:N── ProgresoSnapshot
Grupo ──1:N── EventoDisciplinario (solo si tipoDisciplina='falta_grupal')
```

## Notas para reescritura

1. **Capitalización automática** en `Alumno.pre('save')` puede sorprender — si el nombre viene "JAIME ARAGÓN" se guarda como "Jaime Aragón". Mantener o explicitar.
2. **Validadores condicionales**: `EventoSalida.descripcion` y `EventoDisciplinario.descripcion`/`alumno`/`grupo` tienen validators que dependen de otros campos. Cuidado al usar Mongoose alternativas.
3. **Soft delete** vive en el modelo (`activo: Boolean`), pero los queries del controller deben filtrar explícitamente (`activo: true`) — no hay middleware que lo aplique automáticamente.
4. **`Actividad.fechaCreacion` duplica `createdAt`** — heredado, probablemente eliminable.
5. **Algunos motivos de Ajuste están en mayúscula y con acentos** — cuidado al normalizar.
6. **Mongoose 8 + `discriminator`**: el modelo `Evento` y sus 3 discriminadores comparten colección `events` con campo `tipoEvento` como discriminator key.
