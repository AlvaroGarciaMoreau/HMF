#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../.." && pwd)"
cd "$ROOT_DIR"

echo "==> 1/4 Comprobando ausencia de secretos rastreados en Git..."
if git ls-files | grep -Eq '(\.env\.local|\.env\.deploy\.local|serviceAccountKey\.json|\.pem$|\.key$)'; then
  echo "ERROR: Se detectaron archivos sensibles rastreados en Git." >&2
  exit 1
fi

echo "==> 2/4 Ejecutando ESLint..."
npm run lint

echo "==> 3/4 Ejecutando pruebas unitarias (Vitest)..."
npm test

echo "==> 4/4 Compilando build de producción (Vite)..."
npm run build

if [[ ! -f dist/index.html ]] || [[ ! -f dist/.htaccess ]]; then
  echo "ERROR: Faltan archivos críticos en dist/ (index.html o .htaccess)." >&2
  exit 1
fi

echo "✔ Todas las comprobaciones de calidad y seguridad pasaron correctamente."
