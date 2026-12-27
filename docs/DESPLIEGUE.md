# Guía de Despliegue Automático — `hmfk.moreausoft.com`

Esta guía describe cómo conectar HMFK con Firebase en producción y activar el despliegue automático hacia `http://hmfk.moreausoft.com/` (recomendado con HTTPS).

---

## 1. Preparar Firebase (Una sola vez)

1. Vincular el proyecto Firebase (p. ej. `hmfk-f9c9c`):
   ```bash
   npx -y firebase-tools@latest use hmfk-f9c9c
   ```
2. Registrar la aplicación Web y extraer sus variables:
   ```bash
   npx -y firebase-tools@latest apps:create web hmfk-web --project hmfk-f9c9c
   npx -y firebase-tools@latest apps:sdkconfig WEB <APP_ID> --project hmfk-f9c9c
   ```
3. Habilitar **Email/Password** en Firebase Authentication y añadir `hmfk.moreausoft.com` (sin `http://` ni barra final) junto a `localhost` en **Authentication > Settings > Authorized domains**.
4. Desplegar reglas de seguridad e índices de Firestore:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes --project hmfk-f9c9c
   ```

---

## 2. Despliegue Automático con GitHub Actions

El repositorio incluye [.github/workflows/deploy.yml](../.github/workflows/deploy.yml), que en cada `push` a la rama `main` ejecuta:
1. `npm ci`
2. `npm run lint` y `npm test`
3. `npm run build` con las variables de producción de Firebase
4. Subida automática de `dist/` (incluyendo `.htaccess`) al servidor de `hmfk.moreausoft.com`.

### 2.1 Variables de Repositorio (GitHub > Settings > Secrets and variables > Actions > Variables)

| Variable | Valores posibles | Ejemplo |
| :--- | :--- | :--- |
| `DEPLOY_METHOD` | `ssh`, `ftps` o `firebase` | `ssh` (recomendado) o `ftps` |
| `VITE_APP_URL` | URL pública de producción | `https://hmfk.moreausoft.com` |

> Mientras `DEPLOY_METHOD` no esté definido, el workflow de despliegue permanece inactivo de forma segura para no fallar en pushes previos a la configuración del servidor.

### 2.2 Secretos de Firebase (GitHub > Actions > Secrets)

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

### 2.3 Secretos del Servidor según `DEPLOY_METHOD`

#### Opción A: `DEPLOY_METHOD = ssh` (SSH + rsync — Más rápida y segura)
- `DEPLOY_HOST`: host o IP del servidor (ej. `hmfk.moreausoft.com` o IP)
- `DEPLOY_USER`: usuario SSH
- `DEPLOY_PORT`: puerto SSH (por defecto `22`)
- `DEPLOY_REMOTE_DIR`: ruta absoluta en el servidor (ej. `/var/www/hmfk.moreausoft.com/public_html`)
- `DEPLOY_SSH_KEY`: clave privada SSH dedicada para despliegue

#### Opción B: `DEPLOY_METHOD = ftps` (Hosting compartido / cPanel)
- `DEPLOY_HOST`: servidor FTP/FTPS
- `DEPLOY_USER`: usuario FTP
- `DEPLOY_PASSWORD`: contraseña FTP
- `DEPLOY_PORT`: puerto (por defecto `21`)
- `DEPLOY_REMOTE_DIR`: carpeta destino terminada en `/` (ej. `/public_html/` o `/`)

#### Opción C: `DEPLOY_METHOD = firebase` (Firebase Hosting + dominio personalizado)
- `FIREBASE_TOKEN`: token de despliegue o Service Account en GitHub Actions
- Apuntar registros DNS (`A`/`TXT`) de `hmfk.moreausoft.com` según Firebase Hosting Console (incluye certificado SSL automático).

---

## 3. Despliegue Asistido desde Local (Skill `hmfk-deploy-prod`)

Si deseas lanzar un despliegue desde tu máquina local:

1. Crea `.env.deploy.local` (ignorado por Git):
   ```dotenv
   DEPLOY_METHOD=ssh
   DEPLOY_HOST=hmfk.moreausoft.com
   DEPLOY_USER=tu_usuario
   DEPLOY_PORT=22
   DEPLOY_REMOTE_DIR=/ruta/a/hmfk
   ```
2. Ejecuta:
   ```bash
   bash .agents/skills/hmfk-deploy-prod/scripts/deploy.sh
   ```

---

## 4. Checklist de Verificación Post-Despliegue

- [ ] La página principal abre correctamente en `hmfk.moreausoft.com`.
- [ ] Recargar `/login`, `/register` o `/estadisticas` con F5 no da error 404 (funciona `public/.htaccess` o rewrite de Nginx).
- [ ] Registro de prueba envía correo de verificación en español.
- [ ] Las cabeceras de seguridad (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`) están presentes en la respuesta HTTP.
- [ ] Certificado SSL/HTTPS activo y redirección HTTP → HTTPS activada en `.htaccess`.
