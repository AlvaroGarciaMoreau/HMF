---
name: hmfk-firebase-ops
description: >-
  Use this skill to manage HMFK Firebase backend operations: linking the active Firebase project,
  fetching Web SDK config into .env.local, deploying Firestore rules and indexes, and verifying Auth domains.
---

# Operaciones de Firebase para HMFK

Automatiza la gestión de Firebase (Authentication, Firestore Rules, Indexes y SDK Config) usando Firebase CLI o el MCP oficial de Firebase.

## Requisitos
- Sesión iniciada en Firebase CLI (`npx -y firebase-tools@latest login:list`) o MCP de Firebase activo.
- Confirmación del ID de proyecto Firebase del usuario (p. ej. `hmfk-f9c9c`).

## Procedimiento

1. **Vincular el proyecto activo:**
   ```bash
   npx -y firebase-tools@latest use <PROJECT_ID>
   ```
2. **Registrar la app Web (solo si no existe) y obtener la configuración SDK:**
   ```bash
   npx -y firebase-tools@latest apps:list --project <PROJECT_ID>
   npx -y firebase-tools@latest apps:create web hmfk-web --project <PROJECT_ID>
   npx -y firebase-tools@latest apps:sdkconfig WEB <APP_ID> --project <PROJECT_ID>
   ```
   Copia los valores en `.env.local` (nunca los subas a Git).
3. **Desplegar reglas de seguridad e índices de Firestore:**
   - Con Firebase MCP (`firebase_deploy`): usar siempre `only: "firestore"` (NO `"firestore:rules"`, porque el MCP solo acepta nombres de servicio completos) y comprobar siempre el contenido desplegado con `firebase_get_security_rules`.
   - Con Firebase CLI:
     ```bash
     npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes --project <PROJECT_ID>
     ```
4. **Verificar dominios autorizados en Firebase Authentication:**
   - Confirmar que `localhost` y `hmfk.moreausoft.com` estén en *Authentication > Settings > Authorized domains*.
   - Confirmar que el proveedor *Correo electrónico / Contraseña* esté habilitado.

## Validación
- Comprueba con `npx -y firebase-tools@latest firestore:databases:list --project <PROJECT_ID>` que la base `(default)` está activa.
- Ejecuta `npm run test:rules` antes de cada despliegue de reglas.
