---
name: hmfk-docs-sync
description: >-
  Use this skill whenever features, routes, Firestore schema, security rules, or deployment
  settings change in HMFK so that the user manual and technical docs remain accurate.
---

# Sincronización de Documentación de HMFK

Mantiene actualizados el manual de uso y toda la documentación técnica del proyecto.

## Documentos Gestionados
- [README.md](../../../../README.md) — Resumen, arranque rápido e índice de documentación.
- [docs/MANUAL_DE_USO.md](../../../../docs/MANUAL_DE_USO.md) — Manual de usuario final en español.
- [docs/DOCUMENTACION_TECNICA.md](../../../../docs/DOCUMENTACION_TECNICA.md) — Arquitectura, componentes, modelo de datos y scripts.
- [docs/SEGURIDAD.md](../../../../docs/SEGURIDAD.md) — Modelo de amenazas, autenticación, reglas Firestore y cabeceras HTTP.
- [docs/DESPLIEGUE.md](../../../../docs/DESPLIEGUE.md) — Guía paso a paso para `hmfk.moreausoft.com` y GitHub Actions.

## Checklist de Revisión
1. Si cambió alguna pantalla o flujo, actualizar `docs/MANUAL_DE_USO.md`.
2. Si cambió el esquema Firestore o reglas, actualizar `docs/DOCUMENTACION_TECNICA.md` y `docs/SEGURIDAD.md`.
3. Si cambiaron variables de entorno o secretos CI/CD, actualizar `.env.example` y `docs/DESPLIEGUE.md`.
4. Verificar que todos los enlaces internos entre archivos Markdown funcionan.
