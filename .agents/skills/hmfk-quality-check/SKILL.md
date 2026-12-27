---
name: hmfk-quality-check
description: >-
  Use this skill to run the full HMFK quality gate: ESLint, Vitest unit tests,
  Firestore security rules validation, secret leak checks, and production Vite build.
---

# Verificación de Calidad y Seguridad de HMFK

Ejecuta todas las comprobaciones automáticas antes de hacer commit o desplegar a producción.

## Procedimiento

1. Ejecuta el script completo [run-checks.sh](./scripts/run-checks.sh):
   ```bash
   bash .agents/skills/hmfk-quality-check/scripts/run-checks.sh
   ```
2. Si necesitas validar además las reglas de Firestore con el emulador:
   ```bash
   npm run test:rules
   ```

## Criterios de Éxito
- `npm run lint` finaliza con 0 errores.
- `npm test` pasa el 100% de las pruebas unitarias.
- `npm run build` genera `dist/` limpio y contiene `dist/.htaccess`.
- Ningún archivo sensible (`.env.local`, `.env.deploy.local`, claves `.pem`/`.key`) está rastreado en Git.
