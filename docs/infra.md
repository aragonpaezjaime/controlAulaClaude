# Infraestructura

## Stack
- **Runtime:** Node.js
- **Servidor:** Express 4
- **Base de datos:** MongoDB con Mongoose 8
- **Upload de archivos:** multer (para CSV de Plickers)
- **CSV parsing:** csv-parser
- **Entrypoint:** `server.js` → carga `src/app.js`

## Variables de entorno
Definidas en `.env` local (ver `.env.example`):

| Variable | Uso | Default |
|----------|-----|---------|
| `PORT` | Puerto HTTP | `3000` |
| `NODE_ENV` | `development` activa logging de requests | — |
| `MONGODB_URI` | Conexión a MongoDB | — (obligatorio en producción) |

## Arranque local
```bash
npm install
npm run dev   # nodemon
# o
npm start     # node server.js
```

Al iniciar, `src/app.js` crea automáticamente la carpeta `uploads/` si no existe (necesaria para multer).

## MongoDB local
- BD: `control-aula` en `mongodb://localhost:27017/control-aula`
- Migrada desde Atlas (BD `test`) — 2360 docs en 10 colecciones
- `mongod` habilitado al boot vía `systemctl`
- Dump de Atlas conservado en `/home/jaime/backups/atlas-export/`

## Respaldos automáticos
- **Script:** `scripts/backup-mongodb.sh`
- **Crontab:** domingos 03:00 AM
- **Ruta:** `/home/jaime/backups/control-aula/`
- **Formato:** `control-aula_YYYY-MM-DD_HH-MM.gz`
- **Retención:** 8 backups (~2 meses)
- **Log:** `/home/jaime/backups/control-aula/backup.log`

### Restaurar un backup
```bash
mongorestore --gzip --archive=/home/jaime/backups/control-aula/<archivo>.gz --db=control-aula --drop
```

## Deploy en Render (producción)

Configurado en `render.yaml`:
- Servicio: `control-aula-secundaria50`
- Region: `oregon`
- Plan: `free`
- Build: `npm install`
- Start: `npm start`
- Env vars:
  - `NODE_ENV=production`
  - `MONGODB_URI` (configurado manualmente en el dashboard, `sync: false`)
  - `PORT=3000`

> Para deploy también existe `DEPLOYMENT.md` en la raíz con notas extra.
> Para dominio personalizado: `GUIA_DOMINIO_PERSONALIZADO.md`.

## Snapshots diarios de progreso

- **Script:** `scripts/guardarSnapshotsDiarios.js`
- Crea un `ProgresoSnapshot` por alumno con su XP/HP del día.
- Alimenta las gráficas de `/api/progreso/estudiante/*`.
- Debe correr una vez al día (vía cron) — verificar configuración actual.

## Monitor de clase (local)

- **Script:** `scripts/monitor-clase.js`
- **Config:** `scripts/monitor-config.json` (horarios manuales)
- Daemon que avisa cuándo tomar lista o cerrar clase según el horario.
- Documentación completa: `docs/monitor-clase.md`.

## Scripts de mantenimiento (`scripts/`)

Categorías principales:
- **Importación**: `importarDatos.js`, `importarPuntos.js`, `importarClavesZipGrade.js`, `testImportarPlickers.js`
- **Limpieza**: `limpiarGruposPrueba.js`, `limpiarNombresConGuion.js`, `eliminarCamposAlumnos.js`
- **Migración**: `migrarAjustesVisibles.js`, `migrarIndiceAsistencia.js`, `migrarIndiceGrupos.js`
- **Corrección de datos**: `corregirNombreInvertido.js`, `reconstruirXP.js`, `recuperarXPPorOrden.js`
- **Reset / poblado**: `resetTrimestre.js`, `resetearXP.js`, `poblarDatosEjemplo.js`, `poblarSnapshotsHistoricos.js`, `poblarInsigniasNiveles.js`
- **Verificación**: `verificarAjustes.js`, `verificarHistorialXP.js`, `verificarModelos.js`, `verificarDatosCompletos.js`, `diagnosticoHistorial.js`
- **Asignación de claves zipGrade**: `asignarClavesZipGrade.js`, `buscarAlumnosNoEncontrados.js`

Cada script es independiente y se ejecuta con `node scripts/<nombre>.js`.

## Hardware externo

- `esp32-salidas/` — código para sensores ESP32 que registran salidas automáticamente vía API (`registradoPor: 'esp32-...'`). Ver el README de ese directorio para detalles.

## Detalles relacionados
- Setup inicial de MongoDB: `SETUP_MONGODB.md`
- Deploy: `DEPLOYMENT.md`, `GUIA_DOMINIO_PERSONALIZADO.md`
- Stack en detalle: `docs/stack.md`
