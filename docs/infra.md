# Infraestructura

## MongoDB Local
- BD: `control-aula` en `mongodb://localhost:27017/control-aula`
- Migrada desde Atlas (BD `test`) — 2360 docs en 10 colecciones
- mongod habilitado al boot vía systemctl
- Dump de Atlas conservado en `/home/jaime/backups/atlas-export/`
- Para arrancar: `npm run dev`

## Respaldos automáticos
- Script: `scripts/backup-mongodb.sh`
- Crontab: domingos 03:00 AM
- Ruta: `/home/jaime/backups/control-aula/`
- Formato: `control-aula_YYYY-MM-DD_HH-MM.gz`
- Retención: 8 backups (~2 meses)
- Log: `/home/jaime/backups/control-aula/backup.log`

### Restaurar un backup
```bash
mongorestore --gzip --archive=/home/jaime/backups/control-aula/<archivo>.gz --db=control-aula --drop
```
