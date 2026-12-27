---
name: hmfk-deploy-prod
description: >-
  Use this skill to build and automatically deploy HMFK to production at http://hmfk.moreausoft.com/
  via SSH/rsync, FTPS, or Firebase Hosting, and to verify the live deployment.
---

# Despliegue Automatizado de HMFK a Producción

Despliega la compilación verificada de HMFK hacia `hmfk.moreausoft.com` sin exponer credenciales en el repositorio.

## Configuración de Credenciales (Una sola vez)

- **Para despliegues automáticos en GitHub Actions (recomendado):** configura los Secrets en GitHub (*Settings > Secrets and variables > Actions*) documentados en [DESPLIEGUE.md](../../../../docs/DESPLIEGUE.md).
- **Para despliegues manuales/asistidos desde local:** crea `.env.deploy.local` (ignorado por Git) a partir de la plantilla de `docs/DESPLIEGUE.md`.

## Procedimiento

1. Ejecuta primero la skill `hmfk-quality-check` para garantizar 0 errores de lint, tests y build.
2. Verifica que `.env.local` contiene las variables de producción (`VITE_USE_EMULATORS=false`).
3. Ejecuta el script de despliegue [deploy.sh](./scripts/deploy.sh):
   ```bash
   bash .agents/skills/hmfk-deploy-prod/scripts/deploy.sh
   ```

## Validación Post-Despliegue
- Verifica HTTP 200 en `http://hmfk.moreausoft.com/` (o `https://hmfk.moreausoft.com/` cuando SSL esté activo).
- Comprueba que recargar `/login` o `/estadisticas` devuelve `index.html` (regla SPA en `.htaccess`).
- Verifica las cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`).
