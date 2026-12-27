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

DEPLOY_METHOD="${DEPLOY_METHOD:-}"
if [[ -z "$DEPLOY_METHOD" ]]; then
  echo "[hmfk-deploy-prod] ERROR: Define DEPLOY_METHOD (ssh | ftps | firebase) en .env.deploy.local o entorno." >&2
  exit 1
fi

echo "==> Ejecutando verificación y compilación de producción..."
VITE_USE_EMULATORS=false npm run check

case "$DEPLOY_METHOD" in
  ssh)
    : "${DEPLOY_HOST:?Falta DEPLOY_HOST}"
    : "${DEPLOY_USER:?Falta DEPLOY_USER}"
    : "${DEPLOY_REMOTE_DIR:?Falta DEPLOY_REMOTE_DIR}"
    DEPLOY_PORT="${DEPLOY_PORT:-22}"
    echo "==> Sincronizando dist/ por SSH/rsync hacia ${DEPLOY_USER}@${DEPLOY_HOST}:${DEPLOY_REMOTE_DIR}..."
    rsync -avz --delete -e "ssh -p ${DEPLOY_PORT}" dist/ "${DEPLOY_USER}@${DEPLOY_HOST}:${DEPLOY_REMOTE_DIR}/"
    ;;
  ftps)
    : "${DEPLOY_HOST:?Falta DEPLOY_HOST}"
    : "${DEPLOY_USER:?Falta DEPLOY_USER}"
    : "${DEPLOY_PASSWORD:?Falta DEPLOY_PASSWORD}"
    : "${DEPLOY_REMOTE_DIR:?Falta DEPLOY_REMOTE_DIR}"
    DEPLOY_PORT="${DEPLOY_PORT:-21}"
    if ! command -v lftp >/dev/null 2>&1; then
      echo "ERROR: Se requiere 'lftp' instalado para despliegue FTPS local." >&2
      exit 1
    fi
    echo "==> Sincronizando dist/ por FTPS hacia ${DEPLOY_HOST}:${DEPLOY_REMOTE_DIR}..."
    lftp -u "${DEPLOY_USER},${DEPLOY_PASSWORD}" -p "${DEPLOY_PORT}" "${DEPLOY_HOST}" \
      -e "set ftp:ssl-allow true; mirror --reverse --delete --verbose dist ${DEPLOY_REMOTE_DIR}; bye"
    ;;
  firebase)
    : "${FIREBASE_PROJECT_ID:?Falta FIREBASE_PROJECT_ID}"
    echo "==> Desplegando a Firebase Hosting (${FIREBASE_PROJECT_ID})..."
    npx -y firebase-tools@latest deploy --only hosting,firestore:rules,firestore:indexes --project "${FIREBASE_PROJECT_ID}" --non-interactive
    ;;
  *)
    echo "ERROR: DEPLOY_METHOD no soportado: ${DEPLOY_METHOD}. Usa ssh, ftps o firebase." >&2
    exit 1
    ;;
esac

echo "✔ Despliegue completado correctamente."
