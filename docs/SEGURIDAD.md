# Arquitectura de Seguridad — HMFK

La privacidad de los registros personales es un requisito crítico de HMFK. La seguridad se implementa por capas (*defense in depth*) cubriendo identidad, base de datos, frontend, transporte y ciclo de despliegue.

---

## 1. Seguridad en Autenticación

1. **Verificación obligatoria de correo (`email_verified`) y acceso federado Google:**
   - Al registrarse con correo/contraseña (`createUserWithEmailAndPassword`), se dispara automáticamente `sendEmailVerification` en idioma español (`auth.languageCode = 'es'`).
   - Al acceder con **Google** (`GoogleAuthProvider` + `signInWithPopup` con fallback automático a `signInWithRedirect` si el navegador bloquea ventanas emergentes), Google proporciona el correo verificado y el perfil se inicializa bajo las mismas reglas estrictas de `firestore.rules`.
   - El frontend (`ProtectedRoute`) bloquea el acceso a `/` y `/estadisticas` mientras `emailVerified === false`.
   - El servidor (`firestore.rules`) **rechaza toda lectura y escritura** si `request.auth.token.email_verified != true`, por lo que incluso un cliente manipulado no puede acceder a Firestore sin correo verificado.
   - Al pulsar *«Ya he verificado mi correo»*, se ejecuta `user.reload()` + `user.getIdToken(true)` para refrescar el JWT con el claim actualizado.
2. **Política de contraseñas seguras:**
   - Exigencia mínima en registro de 8 caracteres con mayúsculas, minúsculas y números, con indicador visual en vivo y compatibilidad total con gestores de contraseñas (`autocomplete="new-password"` / `"current-password"`, permitido pegar contraseñas).
3. **Protección frente a enumeración de cuentas:**
   - Los errores de inicio de sesión (`auth/wrong-password`, `auth/user-not-found`, `auth/invalid-credential`) muestran un mensaje unificado en español.
   - La recuperación de contraseña confirma la solicitud de forma uniforme sin revelar si un correo está registrado o no.
4. **Control de abuso en correos de verificación:**
   - Enfriamiento (*cooldown*) de 60 segundos en cliente para reenvíos, complementado con el *rate limiting* nativo de Firebase Auth.
5. **Dominios autorizados:**
   - Restringir *Authentication > Settings > Authorized domains* estrictamente a `localhost`, `hmfk.moreausoft.com` y el subdominio de Firebase del proyecto.

---

## 2. Seguridad de Datos (`firestore.rules`)

Las reglas de Firestore fueron diseñadas bajo principio de mínimo privilegio y auditadas contra el checklist de seguridad (evitando *update bypass*, escalada de privilegios y abuso de almacenamiento):

- **Denegación por defecto:** cualquier ruta fuera de `users/{userId}` y sus subcolecciones `actividades` y `veces` está bloqueada (`allow read, write: if false`). La antigua subcolección `personas` queda bloqueada para escritura (solo lectura/limpieza de pruebas anteriores).
- **Aislamiento estricto por UID + email verificado:** `request.auth != null && request.auth.uid == userId && request.auth.token.email_verified == true`.
- **Bloqueo de enumeración de usuarios:** `allow list: if false` en `/users`.
- **Anti-suplantación de email:** en `users/{userId}`, el campo `email` debe coincidir exactamente con `request.auth.token.email`.
- **Paridad de validación `create` vs `update`:**
  - Lista cerrada de campos permitidos (`keys().hasOnly(...)`) y obligatorios (`keys().hasAll(...)`).
  - Validación estricta de tipos (`is string`, `is bool`, `is timestamp`) y formatos mediante expresiones regulares (`fecha` ISO `YYYY-MM-DD`, `hora` 24h `HH:MM` o vacío, `colorEtiqueta` `#RRGGBB`).
  - Integridad referencial: al crear una `vez` o cambiar su `actividadId`, se comprueba con `exists(...)` que la opción pertenece al mismo usuario.
  - Inmutabilidad de `createdAt`: igual a `request.time` en `create`, prohibido alterarlo en `update`.
- **Protección contra abuso de almacenamiento (DoS):**
  - Límites máximos de longitud en todos los campos (`nombre <= 80`, `descripcion <= 2000`, `email <= 254`).

### Pruebas automáticas de reglas
La suite [src/test/firestore.rules.test.js](../src/test/firestore.rules.test.js) verifica con `@firebase/rules-unit-testing`:
- Rechazo a usuarios anónimos y no verificados.
- Aislamiento entre dos usuarios verificados (`alice` vs `bob`).
- Bloqueo de listado global en `/users`.
- Rechazo de formatos inválidos, textos > 2000 caracteres, personas inexistentes y manipulación de `createdAt`.

Ejecución:
```bash
npm run test:rules
```

---

## 3. Seguridad Web y Cabeceras HTTP

- **Cero sumideros DOM peligrosos:** no se usa `innerHTML`, `dangerouslySetInnerHTML`, `document.write` ni `eval`. React escapa automáticamente todas las descripciones y nombres de usuario.
- **Cabeceras en producción (`public/.htaccess` para Apache2 en HestiaCP y `deploy/hestia/nginx-spa-security.conf` para Nginx standalone):**
  - `Content-Security-Policy`: `script-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`, `frame-ancestors 'none'`, conexiones limitadas a `'self'` y endpoints oficiales de Firebase/Google APIs.
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), geolocation=(), microphone=()`
  - `Cross-Origin-Opener-Policy: same-origin-allow-popups`
  - `Cross-Origin-Resource-Policy: same-origin`
  - `Options -Indexes` y bloqueo de archivos ocultos (`^\.`) preservando `/.well-known/acme-challenge/` para Let's Encrypt en HestiaCP.
- **Transporte cifrado extremo a extremo (Cloudflare + HestiaCP):**
  - Configurar Cloudflare en modo **SSL/TLS Full (Strict)** junto con un **Cloudflare Origin Certificate** o **Let's Encrypt** en HestiaCP, activar **Always Use HTTPS** y habilitar **HSTS** progresivamente desde Cloudflare.

---

## 4. Gestión de Secretos

- `.gitignore` excluye `.env`, `.env.local`, `.env.*.local`, `.env.deploy.local`, `serviceAccountKey.json`, `*.pem` y `*.key`.
- Tanto el CI (`.github/workflows/ci.yml`) como la skill `hmfk-quality-check` fallan automáticamente si detectan archivos sensibles rastreados en Git.
- Las credenciales de despliegue automático se almacenan exclusivamente en **GitHub Repository Secrets** o en `.env.deploy.local` fuera de control de versiones.
