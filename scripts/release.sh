#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${DATABASE_URL:?Set staging database connection secret}"
: "${BACKUP_DIR:?Set private backup directory}"
export PGSSLMODE=require
mkdir -p "$BACKUP_DIR"
pg_dump --format=custom --no-owner --no-privileges --table=public.cms_content --table=public.cms_roles --file="$BACKUP_DIR/parish.dump" "$DATABASE_URL"
pg_restore --list "$BACKUP_DIR/parish.dump" > "$BACKUP_DIR/contents.txt"
grep -q 'TABLE DATA public cms_content' "$BACKUP_DIR/contents.txt"
grep -q 'TABLE DATA public cms_roles' "$BACKUP_DIR/contents.txt"
(cd "$BACKUP_DIR" && sha256sum parish.dump > SHA256SUMS)
