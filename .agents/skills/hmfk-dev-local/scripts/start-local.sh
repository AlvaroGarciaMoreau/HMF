#!/usr/bin/env bash
set -euo pipefail

MODE="${1:-emulators}"
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
cd "$ROOT_DIR"

if [[ ! -d node_modules ]]; then
  echo "[hmfk-dev-local] Instalando dependencias..."
  npm install
fi

if [[ "$MODE" == "emulators" ]]; then
  echo "[hmfk-dev-local] Iniciando Firebase Emulators + Vite en modo emulador..."
  bash scripts/run-emulators.sh emulators:exec --only auth,firestore --project demo-hmfk-local "VITE_USE_EMULATORS=true npm run dev"
else
  if [[ ! -f .env.local ]]; then
    echo "[hmfk-dev-local] ERROR: Falta .env.local. Copia .env.example a .env.local y añade tus credenciales." >&2
    exit 1
  fi
  echo "[hmfk-dev-local] Iniciando Vite contra Firebase configurado en .env.local..."
  npm run dev
fi
