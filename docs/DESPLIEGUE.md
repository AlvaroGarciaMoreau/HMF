# Guía de Despliegue Automático — VPS con HestiaCP (SFTP-only) + Cloudflare (`hmfk.moreausoft.com`)

Esta guía documenta la arquitectura final de producción de **HMFK** en tu VPS con **HestiaCP** detrás de **Cloudflare** (sin Firebase Hosting).

---

## 1. Arquitectura de Despliegue: GitHub Actions → SFTP-only (`Ed25519`)

- **Sin contraseñas y sin shell en el VPS:** el usuario no-root de HestiaCP permanece enjaulado en modo **SFTP-only** (`nologin`), autenticado únicamente con una clave asimétrica dedicada `Ed25519`.
- **Sincronización limpia y segura:** GitHub Actions compila `dist/` y ejecuta `lftp` sobre `sftp://` con `BatchMode=yes`, `StrictHostKeyChecking=yes`, `--delete` y `--exclude-glob .well-known/` para proteger las renovaciones de Let's Encrypt.
- **Apache2 + Proxy Nginx (HestiaCP):** el archivo `public/.htaccess` incluido en `dist/` gestiona automáticamente el enrutamiento SPA de React Router, cabeceras de seguridad (`CSP`, `X-Frame-Options`, `nosniff`) y control de caché.

---

## 2. Estado de Firebase (`hmfk-f9c9c`)

- Proyecto `hmfk-f9c9c` vinculado (`.firebaserc`, `firebase.json`).
- App Web `hmfk-web` registrada y configuración en `.env.local` (ignorado por Git).
- `firestore.rules`, `firestore.indexes.json` y proveedor **Email/Password** desplegados.
- Dominio `hmfk.moreausoft.com` autorizado en *Firebase Authentication → Settings → Authorized domains*.

---

## 3. Configuración en HestiaCP y Cloudflare

- **HestiaCP (`hmfk.moreausoft.com`):**
  - Plantilla Web **APACHE2 (`default`)** + Proxy Nginx (`default`).
  - **Soporte SSL:** certificado **Let's Encrypt ECDSA** activo con redirección automática a HTTPS.
  - **Extensiones Proxy:** quitar `htm, html,` para que `index.html` pase siempre por Apache2 y aplique todas las cabeceras de `.htaccess`.
  - **Clave SSH:** clave pública `~/.ssh/hmfk_deploy_ed25519.pub` añadida desde *Editar Usuario → Gestionar Claves SSH*.
- **Cloudflare (`moreausoft.com`):**
  - Registro `A` para `hmfk` apuntando a la IP del VPS con **Proxy (nube naranja)**.
  - **SSL/TLS:** modo **Full (Strict)** + **Always Use HTTPS**.

---

## 4. Activar Despliegue Automático en GitHub Actions

El workflow [.github/workflows/deploy.yml](../.github/workflows/deploy.yml) se ejecuta en cada `push` a `main` o manualmente desde la pestaña *Actions*.

### 4.1 Variables (*GitHub → Settings → Secrets and variables → Actions → Variables*)

| Variable | Valor |
| :--- | :--- |
| `DEPLOY_ENABLED` | `true` |
| `VITE_APP_URL` | `https://hmfk.moreausoft.com` |

### 4.2 Secrets (*GitHub → Settings → Secrets and variables → Actions → Secrets*)

**Firebase (copiar de `.env.local`):**
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

**VPS HestiaCP (SFTP-only con clave Ed25519):**
- `DEPLOY_HOST`: `<IP_REAL_DEL_VPS>` *(IP real del VPS, no el dominio en nube naranja)*
- `DEPLOY_USER`: `<usuario_hestia>`
- `DEPLOY_PORT`: `22`
- `DEPLOY_REMOTE_DIR`: `/home/<usuario_hestia>/web/hmfk.moreausoft.com/public_html`
- `DEPLOY_SSH_KEY`: contenido completo de `cat ~/.ssh/hmfk_deploy_ed25519`
- `DEPLOY_SSH_KNOWN_HOSTS`: salida de `ssh-keyscan -p 22 -t ed25519 <IP_REAL_DEL_VPS>`

**Cloudflare (opcional, para purgar `/index.html` tras cada deploy):**
- `CLOUDFLARE_ZONE_ID`: Zone ID de `moreausoft.com`
- `CLOUDFLARE_API_TOKEN`: Token con permiso exclusivo `Zone → Cache Purge → Purge`

---

## 5. Despliegue manual/asistido desde local (Skill `hmfk-deploy-prod`)

1. Crea `.env.deploy.local` (ignorado por Git):
   ```dotenv
   DEPLOY_HOST=<IP_REAL_DEL_VPS>
   DEPLOY_USER=<usuario_hestia>
   DEPLOY_PORT=22
   DEPLOY_REMOTE_DIR=/home/<usuario_hestia>/web/hmfk.moreausoft.com/public_html
   DEPLOY_SSH_KEY_PATH=~/.ssh/hmfk_deploy_ed25519
   ```
2. Ejecuta:
   ```bash
   bash .agents/skills/hmfk-deploy-prod/scripts/deploy.sh
   ```
