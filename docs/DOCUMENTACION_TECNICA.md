# Documentación Técnica — HMFK

Este documento detalla la arquitectura de software, modelo de datos, flujo de estado, pruebas, automatización con skills e integración MCP de la aplicación **HMFK**.

---

## 1. Stack Tecnológico

| Capa | Tecnología | Uso |
| :--- | :--- | :--- |
| Frontend | React + Vite (ESM) | SPA rápida con división de bundles (`firebase`, `charts`, `pdf`) |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) | Diseño *mobile-first*, CSS nativo para `<dialog>`, `:user-invalid` y `@container` |
| Iconografía | `lucide-react` | Iconos vectoriales ligeros y accesibles |
| Enrutamiento | `react-router-dom` | Rutas públicas (`/login`, `/register`, `/recovery`) y privadas (`/`, `/estadisticas`) |
| Backend (BaaS) | Firebase Modular SDK (Auth + Cloud Firestore Standard) | Autenticación con verificación de email y persistencia en tiempo real |
| Fechas | `date-fns` (`locale: es`) | Calendario L–D, rangos de periodo y series temporales sin desfases horarios |
| Visualización | `recharts` | Gráfico de barras temporal y gráfico circular (donut) |
| Informes PDF | `jspdf` + `jspdf-autotable` | Exportación de informes paginados en español |
| Calidad / Tests | ESLint 9, Vitest, Testing Library, `@firebase/rules-unit-testing` | Linting, pruebas unitarias y pruebas de seguridad de reglas Firestore |

---

## 2. Estructura del Proyecto

```text
HMFK/
├── .agents/
│   └── skills/
│       ├── hmfk-dev-local/         # Arranque local y emuladores
│       ├── hmfk-quality-check/     # Lint, tests, build y auditoría de secretos
│       ├── hmfk-firebase-ops/      # Gestión de proyecto, reglas e índices Firebase
│       ├── hmfk-deploy-prod/       # Build y despliegue automatizado a producción
│       └── hmfk-docs-sync/         # Sincronización de documentación
├── .github/workflows/
│   ├── ci.yml                      # CI en cada push/PR
│   └── deploy.yml                  # Despliegue automático a hmfk.moreausoft.com
├── docs/
│   ├── MANUAL_DE_USO.md
│   ├── DOCUMENTACION_TECNICA.md
│   ├── SEGURIDAD.md
│   └── DESPLIEGUE.md
├── public/
│   ├── .htaccess                   # Rewrites SPA + cabeceras de seguridad Apache
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx          # Sidebar escritorio + Bottom Nav móvil
│   │   │   └── ProtectedRoute.jsx  # Guardia de sesión y verificación de email
│   │   ├── modals/
│   │   │   ├── AddRegistroModal.jsx
│   │   │   └── AddActividadModal.jsx
│   │   └── ui/
│   │       ├── ConfirmDialog.jsx   # Confirmación destructiva accesible
│   │       ├── FloatingButton.jsx  # FAB reutilizable
│   │       ├── GoogleAuthButton.jsx # Botón oficial de acceso con Google
│   │       └── ModalDialog.jsx     # Wrapper nativo <dialog> + fallback Safari
│   ├── context/
│   │   ├── AuthContext.jsx         # Estado Firebase Auth + recarga de JWT verificado
│   │   └── DataContext.jsx         # Suscripciones en tiempo real a personas y veces
│   ├── firebase/
│   │   ├── config.js               # Inicialización modular y conexión a emuladores
│   │   └── firestoreService.js     # Capa CRUD validada de Cloud Firestore
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Recovery.jsx
│   │   ├── Home.jsx
│   │   └── Estadisticas.jsx
│   ├── test/
│   │   ├── setup.js
│   │   ├── validation.test.js
│   │   ├── dateUtils.test.js
│   │   └── firestore.rules.test.js
│   ├── utils/
│   │   ├── constants.js
│   │   ├── dateUtils.js
│   │   ├── pdfGenerator.js
│   │   └── validation.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── AGENTS.md
├── firebase.json
├── firestore.indexes.json
├── firestore.rules
├── vite.config.js
└── package.json
```

---

## 3. Modelo de Datos en Cloud Firestore (Standard Edition)

Toda la información de usuario se encapsula estrictamente bajo `users/{userId}`:

### `users/{userId}`
| Campo | Tipo | Obligatorio | Restricciones |
| :--- | :--- | :--- | :--- |
| `email` | `string` | Sí | 3–254 caracteres, coincide con `request.auth.token.email` |
| `createdAt` | `timestamp` | Sí | `serverTimestamp()` inmutable |
| `updatedAt` | `timestamp` | Opcional | `serverTimestamp()` al actualizar |

### `users/{userId}/actividades/{actividadId}` («Qué se hizo»)
| Campo | Tipo | Obligatorio | Restricciones |
| :--- | :--- | :--- | :--- |
| `nombre` | `string` | Sí | 1–80 caracteres, no solo espacios |
| `colorEtiqueta` | `string` | Sí | Hexadecimal `#RRGGBB` |
| `createdAt` | `timestamp` | Sí | `serverTimestamp()` inmutable |
| `updatedAt` | `timestamp` | Opcional | `serverTimestamp()` al actualizar |

### `users/{userId}/veces/{vezId}`
| Campo | Tipo | Obligatorio | Restricciones |
| :--- | :--- | :--- | :--- |
| `fecha` | `string` | Sí | Formato ISO `YYYY-MM-DD` (evita desfases de zona horaria y permite ordenación lexicográfica directa) |
| `hora` | `string` | Sí (puede ser `""`) | Vacío o formato 24h `HH:MM` |
| `actividadId` | `string` | Sí | ID existente en `users/{userId}/actividades` al crear o reasignar |
| `actividadNombre` | `string` | Sí | 1–80 caracteres (desnormalizado para informes y preservación histórica) |
| `porno` | `boolean` | Sí | `true` / `false` para contabilizar uso de porno en estadísticas e informes |
| `descripcion` | `string` | Sí (puede ser `""`) | 0–2000 caracteres |
| `createdAt` | `timestamp` | Sí | `serverTimestamp()` inmutable |
| `updatedAt` | `timestamp` | Opcional | `serverTimestamp()` al actualizar |

### Índices (`firestore.indexes.json`)
- `veces`: `(fecha DESC, createdAt DESC)`
- `veces`: `(actividadId ASC, fecha DESC)`

---

## 4. Flujo de Estado y Tiempo Real

1. **`AuthProvider`** escucha `onAuthStateChanged(auth)`.
   - Al verificar correo (`refreshVerificationStatus`), ejecuta `user.reload()` seguido de `user.getIdToken(true)` para que Firestore Rules reciba inmediatamente el claim `email_verified: true`.
   - Solo con `emailVerified === true` invoca `ensureUserProfile(uid, email)`.
2. **`DataProvider`** se suscribe una única vez a `actividades` («Qué se hizo») y `veces` mediante `onSnapshot` cuando el usuario está autenticado y verificado, y cancela las suscripciones inmediatamente al cerrar sesión.
3. **Modales nativos (`ModalDialog`):** usan `<dialog>` + `showModal()`, `closedby="any"` (con fallback de puntero para Safari), y `overscroll-behavior: contain` en `dialog:modal` y `dialog::backdrop`. Al pulsar `+` dentro de `AddRegistroModal`, `AddActividadModal` se apila de forma nativa en el *top layer* sin desmontar ni resetear el formulario principal.

---

## 5. MCP de Firebase

El servidor MCP oficial de Firebase ha sido configurado en `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "firebase": {
      "command": "npx",
      "args": ["-y", "firebase-tools@latest", "mcp"]
    }
  }
}
```

Tras reiniciar/recargar Antigravity, el agente dispondrá directamente de las herramientas del MCP de Firebase para consultar proyectos, Firestore, Authentication, reglas y despliegues sin llamadas manuales.
