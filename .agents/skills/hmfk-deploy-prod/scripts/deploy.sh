#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
cd "$ROOT_DIR"

if [[ -f .env.deploy.local ]]; then
  set -a
  # shellcheck disable=SC1091
  source .env.deploy.local
  set +a
fi

: "${DEPLOY_HOST:?Falta DEPLOY_HOST (IP real del VPS) en .env.deploy.local}"
: "${DEPLOY_USER:?Falta DEPLOY_USER (usuario HestiaCP, ej. Alvaro) en .env.deploy.local}"
: "${DEPLOY_REMOTE_DIR:?Falta DEPLOY_REMOTE_DIR (ej. /home/Alvaro/web/hmfk.moreausoft.com/public_html) en .env.deploy.local}"
DEPLOY_PORT="${DEPLOY_PORT:-22}"
DEPLOY_SSH_KEY_PATH="${DEPLOY_SSH_KEY_PATH:-$HOME/.ssh/hmfk_deploy_ed25519}"

if [[ ! -f "$DEPLOY_SSH_KEY_PATH" ]]; then
  echo "ERROR: No se encuentra la clave SSH en ${DEPLOY_SSH_KEY_PATH}." >&2
  exit 1
fi

if ! command -v lftp >/dev/null 2>&1; then
  echo "ERROR: Se requiere 'lftp' instalado en local (sudo apt install lftp) para despliegue SFTP." >&2
  exit 1
fi

echo "==> 1/3 Verificando calidad y compilando producción..."
VITE_USE_EMULATORS=false npm run check

echo "==> 2/3 Sincronizando dist/ por SFTP (Ed25519) hacia ${DEPLOY_USER}@${DEPLOY_HOST}:${DEPLOY_REMOTE_DIR}..."
lftp -u "${DEPLOY_USER},dummy" "sftp://${DEPLOY_HOST}:${DEPLOY_PORT}" <<LFTP_EOF
set cmd:fail-exit true
set sftp:auto-confirm no
set sftp:connect-program "ssh -a -x -i ${DEPLOY_SSH_KEY_PATH} -p ${DEPLOY_PORT} -o IdentitiesOnly=yes -o BatchMode=yes"
set net:max-retries 3
set net:timeout 20
mirror --reverse --delete --overwrite --no-perms --verbose --parallel=4 --exclude-glob .well-known/ --exclude-glob .well-known dist "${DEPLOY_REMOTE_DIR}"
bye
LFTP_EOF

if [[ -n "${CLOUDFLARE_ZONE_ID:-}" && -n "${CLOUDFLARE_API_TOKEN:-}" ]]; then
  echo "==> 3/3 Purgando caché de index.html en Cloudflare..."
  APP_URL="${VITE_APP_URL:-https://hmfk.moreausoft.com}"
  CLEAN_URL="${APP_URL%/}"
  curl --fail --silent --show-error -X POST \
    "https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/purge_cache" \
    -H "Authorization: Bearer ${CLOUDFLARE_API_TOKEN}" \
    -H "Content-Type: application/json" \
    --data "{\"files\":[\"${CLEAN_URL}/\",\"${CLEAN_URL}/index.html\"]}" >/dev/null
else
  echo "==> 3/3 Purga de Cloudflare omitida (CLOUDFLARE_ZONE_ID / CLOUDFLARE_API_TOKEN no definidos)."
fi

echo "✔ Despliegue SFTP completado correctamente en HestiaCP VPS."
