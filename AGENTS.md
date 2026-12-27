# HMFK — Reglas y Convenciones del Proyecto

## Idioma y Experiencia de Usuario
- Toda la interfaz, validaciones, mensajes de error, fechas (`date-fns/locale/es`), gráficos e informes PDF deben estar en **español**.
- Diseño **mobile-first** con estética limpia (`#F8FAFC`, tarjetas blancas `border-slate-200`, acento índigo `#4F46E5`).
- Los modales deben usar `<dialog>` nativo (`ModalDialog`) con `showModal()` y `overscroll-behavior: contain`.

## Seguridad (Invariantes Obligatorios)
1. **Aislamiento de datos**: Toda colección de usuario vive bajo `users/{uid}/...` y las reglas Firestore exigen `request.auth.uid == userId && request.auth.token.email_verified == true`.
2. **Validación dual**: Validar siempre en cliente (`src/utils/validation.js`) y en servidor (`firestore.rules`).
3. **Sin secretos en Git**: Nunca guardar claves de Firebase, contraseñas FTP/SSH ni tokens en el repositorio. Usar `.env.local`, `.env.deploy.local` o GitHub Secrets.
4. **Sin XSS**: Prohibido usar `dangerouslySetInnerHTML`, `innerHTML` o `eval`.
5. **Autoría de reglas**: Cualquier modificación en `firestore.rules` debe auditarse y validarse con tests automáticos antes de desplegar.

## Soporte de Navegadores
- **Browser Support Policy**: Baseline Widely Available + progressive enhancement para características Newly Available (`<dialog closedby>`, `overscroll-behavior` en `::backdrop`, `@starting-style`) con fallbacks ligeros sin dependencias pesadas.

## Skills de Automatización del Proyecto
- `hmfk-dev-local`: Arranque en local con Vite y Firebase Emulators.
- `hmfk-quality-check`: Linting, pruebas unitarias, pruebas de reglas y build de producción.
- `hmfk-firebase-ops`: Sincronización y despliegue de reglas Firestore, índices y configuración de Firebase.
- `hmfk-deploy-prod`: Construcción y despliegue automatizado hacia `hmfk.moreausoft.com`.
- `hmfk-docs-sync`: Verificación y actualización del manual de uso y documentación técnica.
