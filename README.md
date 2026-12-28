# HMFK — Registro y Estadísticas Personales

Aplicación web moderna en **React + Vite + Tailwind CSS + Firebase** (Authentication y Cloud Firestore), diseñada con enfoque *mobile-first*, completamente en **español** y orientada a privacidad, seguridad y analítica visual con exportación a PDF.

- **Entorno de pruebas:** Local (`http://localhost:5173` + Firebase Emulator Suite o proyecto `hmfk-f9c9c`)
- **Destino de producción:** `https://hmfk.moreausoft.com/` (VPS con HestiaCP + Cloudflare, despliegue automático por SFTP-only con clave Ed25519)

---

## Características Principales

- **Autenticación segura en español:** Inicio de sesión con **Google** (OAuth popup con fallback automático a redirección) o con **correo/contraseña** con validación de fortaleza, verificación obligatoria de correo electrónico y recuperación con protección anti-enumeración.
- **Calendario interactivo (`/`):** Calendario en español (semana iniciando en lunes `L..D`), indicadores visuales por color y contador diario de veces, panel lateral/inferior de observaciones y botón flotante (`+`) con desplegable **Qué se hizo** (alta rápida inline sin perder el formulario) y casilla **Porno**.
- **Estadísticas e informes (`/estadisticas`):** Filtros **Semanal**, **Mensual**, **Anual** y **Por fechas**, filtros adicionales por **Qué se hizo** y **Porno**, tarjetas KPI (incluyendo recuento y porcentaje de uso de porno), gráficos interactivos (`recharts`), tabla responsive adaptativa y exportación a **PDF** (`jspdf` + `jspdf-autotable`).
- **Seguridad en profundidad:** Reglas estrictas de Cloud Firestore (`firestore.rules`) con aislamiento por `uid`, requisito de `email_verified == true`, validación estricta de esquema/tipos/tamaños y cabeceras HTTP de seguridad en `.htaccess` y `firebase.json`.
- **Automatización con Skills y CI/CD:** Skills de proyecto en `.agents/skills/`, flujos de GitHub Actions y configuración del **MCP oficial de Firebase**.

---

## Arranque Rápido en Local

### 1. Instalar dependencias

```bash
npm install
```

### 2. Pruebas 100% locales con Firebase Emulators (recomendado)

En una terminal inicia los emuladores de Auth y Firestore:

```bash
npm run emulators
```

En otra terminal inicia la aplicación conectada al emulador:

```bash
npm run dev:emulators
```

Abre `http://localhost:5173` (y la consola de emuladores en `http://127.0.0.1:4100`).

### 3. Conexión al proyecto Firebase real

```bash
cp .env.example .env.local
# Completa VITE_FIREBASE_* con las credenciales de tu app Web y pon VITE_USE_EMULATORS=false
npm run dev
```

---

## Scripts Disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Servidor de desarrollo Vite |
| `npm run dev:emulators` | Servidor Vite conectado a los emuladores locales |
| `npm run emulators` | Inicia Firebase Auth + Firestore Emulators y UI |
| `npm run lint` | Ejecuta ESLint sobre todo el código |
| `npm test` | Ejecuta pruebas unitarias con Vitest |
| `npm run test:rules` | Ejecuta la batería de pruebas de `firestore.rules` sobre el emulador |
| `npm run build` | Genera la compilación de producción en `dist/` |
| `npm run check` | Ejecuta `lint` + `test` + `build` |

---

## Automatización con Skills del Proyecto

Todas las tareas recurrentes están automatizadas mediante skills en `.agents/skills/`:

- **`hmfk-dev-local`** — Arranque local con emuladores o proyecto Firebase.
- **`hmfk-quality-check`** — Auditoría de secretos, lint, tests y compilación.
- **`hmfk-firebase-ops`** — Vinculación de proyecto Firebase, SDK config y despliegue de reglas/índices.
- **`hmfk-deploy-prod`** — Compilación y despliegue automático hacia `hmfk.moreausoft.com`.
- **`hmfk-docs-sync`** — Mantenimiento sincronizado de manuales y documentación.

---

## Documentación Completa

- [Manual de Uso](docs/MANUAL_DE_USO.md) — Guía paso a paso para usuarios finales.
- [Documentación Técnica](docs/DOCUMENTACION_TECNICA.md) — Arquitectura, modelo de datos, componentes y MCP de Firebase.
- [Guía de Seguridad](docs/SEGURIDAD.md) — Autenticación, reglas Firestore, pruebas de seguridad y cabeceras HTTP.
- [Guía de Despliegue Automático](docs/DESPLIEGUE.md) — Configuración de `hmfk.moreausoft.com` y GitHub Actions.
- [Especificación Original](especificaci_n_t_cnica_y_gu_a_de_desarrollo.md) — Requisitos técnicos base.
