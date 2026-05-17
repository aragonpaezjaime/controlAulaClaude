# Stack y arquitectura

## Tecnologías

### Backend
- **Runtime:** Node.js
- **Framework HTTP:** Express 4
- **ODM:** Mongoose 8 sobre MongoDB
- **Upload:** multer (CSV de Plickers)
- **CSV parsing:** csv-parser
- **CORS:** cors
- **Env vars:** dotenv
- **Dev reload:** nodemon

### Frontend
- HTML/CSS/JS vanilla (sin frameworks)
- CSS con variables personalizadas, tema oscuro/gaming
- Sin bundler ni build step — archivos servidos como estáticos por Express

### Externo
- MongoDB Atlas (legacy) / MongoDB local (actual)
- Render.com (deploy de producción)
- Hardware ESP32 (sensores de salidas opcionales)

## Estructura del proyecto

```
controlAulaClaude/
├── server.js                  # Entrypoint — carga app.js y conecta DB
├── package.json
├── render.yaml                # Configuración de deploy
├── .env / .env.example        # Variables de entorno
├── src/
│   ├── app.js                 # Setup de Express (middlewares, rutas, static)
│   ├── config/database.js     # Conexión a MongoDB
│   ├── models/                # Modelos Mongoose
│   ├── controllers/           # Lógica de negocio
│   └── routes/                # Definición de rutas REST
├── public/                    # Frontend estático
│   ├── *.html                 # Una página por archivo
│   ├── css/styles.css         # Estilos globales
│   ├── images/                # Logos, avatares, iconos
│   ├── sounds/                # Efectos de sonido (Web Audio API)
│   ├── ruleta-aula/           # Mini-app independiente (ruleta)
│   └── portal-estudiante-*.html  # Portal público del alumno
├── scripts/                   # Mantenimiento, importación, monitor
├── esp32-salidas/             # Firmware Arduino para sensores ESP32
├── docs/                      # Documentación (este directorio)
└── uploads/                   # Generado en runtime para multer
```

## Modelos de datos (Mongoose)

| Modelo | Descripción | Relaciones |
|--------|-------------|------------|
| `Grupo` | Grupo escolar (grado, materia, ciclo) | tiene muchos `Alumno` |
| `Alumno` | Estudiante con XP, salud, claveZipGrade | pertenece a `Grupo` |
| `Evento` | **Modelo base** con discriminadores | base para los 3 siguientes |
| `EventoSalida` | Salida del aula (baño/enfermería/etc) | discriminador de `Evento` |
| `EventoDisciplinario` | Falta individual o grupal | discriminador de `Evento` |
| `EventoActividad` | Calificación de actividad | discriminador de `Evento` |
| `Actividad` | Actividad calificable del grupo | tiene muchos `EventoActividad` |
| `Asistencia` | Registro diario por alumno | referencia a `Alumno` y `Grupo` |
| `Ajuste` | Cambio manual de XP/HP (auditable, visible al alumno) | referencia a `Alumno` |
| `ProgresoSnapshot` | Snapshot diario de XP/HP por alumno | referencia a `Alumno` y `Grupo` |

Detalle de eventos: ver `docs/api.md` (sección `/api/eventos`) y `docs/features/`.

## Patrones arquitectónicos

- **Capas tradicionales:** routes → controllers → models. Sin services intermedios; la lógica vive en controllers.
- **Discriminadores Mongoose** para los 3 tipos de evento (Salida, Disciplinario, Actividad) sobre un modelo base `Evento`.
- **Soft delete** en `Grupo` y `Alumno` (`activo: false`), no DELETE real.
- **Ajustes como auditoría**: todo cambio de XP/HP (manual, disciplinario, falta grupal, ajuste grupal) genera un `Ajuste` con `visibleParaAlumno`. Es la fuente de verdad del historial mostrado al estudiante.
- **Snapshots diarios** para gráficas históricas: un cron job genera un `ProgresoSnapshot` por alumno al día. Las consultas de progreso leen estos snapshots, no recalculan desde cero.
- **Sin auth/JWT**: el portal del alumno usa `claveZipGrade` como identificador en texto plano. No hay sesiones del lado del servidor.
- **Cierre lazy de salidas**: `cerrarSalidasVencidas()` corre antes de consultar activas o informes.

## Frontend (notas)

- **Estado en `sessionStorage`**: el modo clase activa se persiste en `sessionStorage.claseActiva` y lo consumen varias páginas (asistencia, dashboard).
- **Estado en `localStorage`**: configuración del usuario, como `umbralSalidaMinutos`.
- **Polling**: el widget de salidas hace polling cada 30s; el banner del monitor cada minuto.
- **Sin SPA**: cada navegación recarga toda la página.

## Listado de páginas
Ver `CLAUDE.md` — sección "Páginas Principales del Frontend".
Detalles por página: archivos en `docs/<nombre-de-página>.md`.

## Detalles relacionados
- Infraestructura, deploy, scripts: `docs/infra.md`
- API completa: `docs/api.md`
- Features específicas: `docs/features/`
