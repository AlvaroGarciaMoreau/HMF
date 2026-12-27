---
name: hmfk-deploy-prod
description: >-
  Use this skill to build and automatically deploy HMFK to production on the HestiaCP VPS
  behind Cloudflare (hmfk.moreausoft.com) via SFTP-only with SSH Ed25519 key, and verify the live site.
---

# Despliegue Automatizado de HMFK a HestiaCP VPS + Cloudflare (SFTP-only Ed25519)

Despliega la compilación verificada de HMFK hacia el VPS con HestiaCP (`hmfk.moreausoft.com`) utilizando **SFTP-only cifrado con clave dedicada Ed25519** (`lftp mirror --reverse --delete --no-perms`, sin shell `bash` y sin contraseñas).

## Configuración de Credenciales (Una sola vez)

- **Despliegue automático en GitHub Actions (recomendado):** configura `DEPLOY_ENABLED=true` y los Secrets documentados en [DESPLIEGUE.md](../../../../docs/DESPLIEGUE.md).
- **Despliegue asistido desde local:** crea `.env.deploy.local` (ignorado por Git) con `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PORT`, `DEPLOY_REMOTE_DIR` y `DEPLOY_SSH_KEY_PATH`.

## Procedimiento

1. Ejecuta primero la skill `hmfk-quality-check` para garantizar 0 errores de lint, tests y build.
2. Comprueba que `.env.local` apunta al proyecto real `hmfk-f9c9c` (`VITE_USE_EMULATORS=false`).
3. Ejecuta el script [deploy.sh](./scripts/deploy.sh):
   ```bash
   bash .agents/skills/hmfk-deploy-prod/scripts/deploy.sh
   ```

## Validación Post-Despliegue
- Verifica HTTP 200 en `https://hmfk.moreausoft.com/`.
- Comprueba que recargar `/login` o `/estadisticas` devuelve `index.html` (regla SPA en `.htaccess`).
- Verifica cabeceras de seguridad (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`).
- Comprueba que `/.well-known/acme-challenge/` sigue excluido del borrado para renovaciones Let's Encrypt.
