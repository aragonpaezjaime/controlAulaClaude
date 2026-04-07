#!/bin/bash
BACKUP_DIR="/home/jaime/backups/control-aula"
DB_NAME="control-aula"
RETENTION=8
TIMESTAMP=$(date +%Y-%m-%d_%H-%M)
FILENAME="${DB_NAME}_${TIMESTAMP}.gz"

mkdir -p "$BACKUP_DIR"

mongodump --db="$DB_NAME" --gzip --archive="$BACKUP_DIR/$FILENAME" 2>> "$BACKUP_DIR/backup.log"

if [ $? -eq 0 ]; then
    echo "$(date): Backup exitoso → $FILENAME" >> "$BACKUP_DIR/backup.log"
else
    echo "$(date): ERROR en backup" >> "$BACKUP_DIR/backup.log"
fi

# Eliminar backups antiguos (conservar RETENTION mas recientes)
cd "$BACKUP_DIR"
ls -t ${DB_NAME}_*.gz 2>/dev/null | tail -n +$((RETENTION + 1)) | xargs -r rm --
