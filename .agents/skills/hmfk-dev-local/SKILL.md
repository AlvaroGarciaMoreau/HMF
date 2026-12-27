---
name: hmfk-dev-local
description: >-
  Use this skill when the user wants to start HMFK locally for development or testing,
  either with Firebase Local Emulators (Auth + Firestore) or connected to a Firebase project.
---

# Desarrollo y Pruebas Locales de HMFK

Esta skill automatiza el arranque del entorno local de desarrollo y pruebas sin afectar producción.

## Requisitos Previos
- Node.js >= 22 (`node --version`)
- Dependencias instaladas (`npm install`)
- Java instalado si se ejecutan los emuladores de Firebase (`java -version`)

## Procedimiento

1. **Modo 100% local con Emuladores (Recomendado para pruebas seguras):**
   - Ejecuta el script auxiliar [start-local.sh](./scripts/start-local.sh) con el modo `emulators`:
     ```bash
     bash .agents/skills/hmfk-dev-local/scripts/start-local.sh emulators
     ```
   - O manualmente en dos terminales:
     - Terminal 1: `npm run emulators` (Auth en `127.0.0.1:9199`, Firestore en `127.0.0.1:8180`, UI en `http://127.0.0.1:4100`).
     - Terminal 2: `npm run dev:emulators` (App en `http://localhost:5173`).

2. **Modo local conectado al proyecto Firebase real:**
   - Verifica que `.env.local` exista y tenga `VITE_USE_EMULATORS=false` junto con `VITE_FIREBASE_*`.
   - Ejecuta:
     ```bash
     npm run dev
     ```

## Validación
- Confirma que Vite responde en `http://localhost:5173` y que `/login` carga sin errores en consola.
- En modo emulador, comprueba que aparece la insignia *"Modo pruebas locales (Emulador Firebase)"* y que el Emulator UI responde en `http://127.0.0.1:4100`.
