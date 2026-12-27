# Especificación Técnica: Aplicación de Registro y Estadísticas Personales

Este documento describe la arquitectura, el modelo de datos, los flujos de usuario y los requisitos técnicos para desarrollar una aplicación web moderna en **React** utilizando **Firebase** (Authentication y Firestore) con una interfaz limpia, minimalista y completamente en **español**.

---

## 1. Stack Tecnológico Recomendado

* **Frontend:** React (con Vite para un arranque rápido).
* **Estilos y UI:** Tailwind CSS + `lucide-react` (iconografía limpia) o `shadcn/ui`.
* **Enrutamiento:** `react-router-dom`.
* **Backend as a Service (BaaS):** Firebase v10+ (Modular SDK):
  * *Firebase Authentication:* Correo/contraseña, recuperación y verificación de correo.
  * *Cloud Firestore:* Base de datos NoSQL en tiempo real.
* **Calendario y Fechas:** `react-calendar` o `react-day-picker` + `date-fns` (configurado con el locale `es`).
* **Gráficos y Estadísticas:** `recharts`.
* **Generación de Informes PDF:** `jspdf` y `jspdf-autotable` (o `html2canvas` + `jspdf` para capturar los gráficos).

---

## 2. Arquitectura de Datos (Cloud Firestore)

Para garantizar la privacidad y la escalabilidad, los datos de cada usuario deben estar aislados bajo su propio `uid`.

### Colección: `users/{userId}`
Almacena metadatos básicos del perfil si son necesarios en el futuro.
```json
{
  "email": "usuario@ejemplo.com",
  "createdAt": "Timestamp"
}
```

### Subcolección: `users/{userId}/personas`
Almacena la lista de personas registradas por el usuario.
```json
{
  "id": "auto-id",
  "nombre": "Alex",
  "alias": "A.",
  "colorEtiqueta": "#3b82f6",
  "createdAt": "Timestamp"
}
```

### Subcolección: `users/{userId}/veces`
Almacena cada registro o evento individual.
```json
{
  "id": "auto-id",
  "fecha": "Timestamp (o string ISO YYYY-MM-DD)",
  "hora": "22:30",
  "personaId": "id-de-la-persona",
  "personaNombre": "Alex", // Desnormalizado para agilizar consultas y PDF
  "descripcion": "Noche tranquila en casa...",
  "createdAt": "Timestamp"
}
```

### Reglas de Seguridad de Firestore (`firestore.rules`)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 3. Pantallas y Flujos de Usuario

### A. Autenticación (Públicas)
* **Login (`/login`):**
  * Campos: Correo electrónico y contraseña.
  * Enlaces a *Registro* y *Recuperar contraseña*.
  * Validación: Si el usuario no ha verificado su correo (`user.emailVerified === false`), mostrar aviso y opción para reenviar el correo de verificación.
* **Registro (`/register`):**
  * Campos: Correo electrónico, contraseña y confirmar contraseña.
  * Al crear la cuenta (`createUserWithEmailAndPassword`), disparar automáticamente `sendEmailVerification(user)`.
* **Recuperación de Contraseña (`/recovery`):**
  * Campo: Correo electrónico.
  * Acción: Llama a `sendPasswordResetEmail(auth, email)` y muestra confirmación en pantalla.

### B. Home / Calendario (`/`) — *Privada*
* **Barra de Navegación (Bottom Nav en móvil / Sidebar en escritorio):**
  * Acceso rápido entre **Calendario (Home)** y **Estadísticas**.
  * Botón para cerrar sesión.
* **Vista Principal (Calendario en Español):**
  * Días con registros marcados visualmente (puntos indicadores o badge con el número de veces).
  * Al pulsar un día, se despliega una lista inferior o panel lateral con las **observaciones/detalles** de los registros de esa fecha (hora, persona, descripción), con opción de editar o eliminar.
* **Botón Flotante (FAB `+`):**
  * Situado en la esquina inferior derecha.
  * Al pulsarlo, abre un **Modal / Popup** con el formulario de nuevo registro:
    * **Cuándo:** Selector de fecha (por defecto hoy o el día seleccionado en el calendario) y hora opcional.
    * **Con quién:** Selector (`select` o chips) conectado en tiempo real a la colección `personas`.
      * Incluye un botón **`+`** junto al selector que abre un mini-modal para añadir rápidamente una nueva persona a la colección sin perder los datos del formulario actual.
    * **Descripción / Observaciones:** Área de texto multilínea.
    * **Botón Guardar:** Escribe en `users/{uid}/veces` y cierra el modal.

### C. Estadísticas e Informes (`/estadisticas`) — *Privada*
* **Filtros de Rango de Fecha:**
  * Selector de pestañas (Segmented Control): **Semanal** | **Mensual** | **Anual** | **Por fechas** (rango personalizado `desde` - `hasta`).
* **Tarjetas de Resumen (KPIs):**
  * Total de veces en el periodo seleccionado.
  * Media por semana / mes.
  * Persona más frecuente (opcional).
* **Gráficos Interactivos (`recharts`):**
  * Gráfico de barras o área mostrando la evolución temporal (días de la semana, semanas del mes o meses del año).
  * Gráfico circular (donut) con la distribución por persona.
* **Tabla de Detalle del Periodo:**
  * Listado limpio de los registros incluidos en el filtro actual.
* **Botón Flotante para Generar PDF (FAB con icono de impresora/documento):**
  * Genera y descarga automáticamente un archivo PDF bien maquetado con:
    * Título del informe y rango de fechas en español.
    * Resumen numérico (totales y promedios).
    * Captura o tabla de resumen por fechas/personas.
    * Detalle de observaciones.

---

## 4. Estructura de Carpetas Sugerida

```text
src/
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx          # Navegación principal (Home / Estadísticas)
│   │   └── ProtectedRoute.jsx  # Redirige a /login si no hay sesión
│   ├── modals/
│   │   ├── AddRegistroModal.jsx # Popup del botón flotante
│   │   └── AddPersonaModal.jsx  # Mini-modal disparado por el '+'
│   └── ui/
│       └── FloatingButton.jsx  # Botón flotante reutilizable
├── context/
│   └── AuthContext.jsx         # Estado global de Firebase Auth
├── firebase/
│   └── config.js               # Inicialización de Firebase y Firestore
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Recovery.jsx
│   ├── Home.jsx                # Calendario + lista de detalles
│   └── Estadisticas.jsx        # Gráficos + filtros + botón PDF
├── utils/
│   ├── dateUtils.js            # Funciones de date-fns con locale 'es'
│   └── pdfGenerator.js         # Lógica con jspdf y jspdf-autotable
├── App.jsx
└── main.jsx
```

---

## 5. Directrices de Diseño UI/UX

* **Estética Limpia y Moderna:** Fondo claro (`#F8FAFC`), tarjetas blancas con bordes suaves (`border-slate-200`) y sombras sutiles (`shadow-sm`).
* **Paleta de Colores:** Un color principal sereno (por ejemplo, Índigo `#4F46E5` o Violeta `#7C3AED`) para botones primarios, FABs y elementos activos en el calendario.
* **Localización Total:**
  * Asegurar que `date-fns` importe `es` de `date-fns/locale` para que días de la semana (`L, M, X, J, V, S, D`) y meses (`enero`, `febrero`...) estén siempre en español.
  * Todos los textos, alertas, placeholders y encabezados del PDF en español.
* **Mobile-First:** Diseño pensado prioritariamente para pantallas de móvil (área táctil cómoda para los FABs y modales tipo *bottom sheet*), pero totalmente adaptable a escritorio.

---

## 6. Pasos de Implementación

1. **Configuración Inicial:** Crear el proyecto con Vite + React, instalar Tailwind CSS, `firebase`, `react-router-dom`, `date-fns`, `lucide-react`, `recharts`, `jspdf` y `jspdf-autotable`.
2. **Firebase Setup:** Crear el proyecto en Firebase Console, activar *Authentication (Email/Password)* y *Cloud Firestore*, y copiar las credenciales en `src/firebase/config.js`.
3. **Autenticación:** Implementar `AuthContext.jsx` y las pantallas `Login`, `Register` y `Recovery` con verificación de correo.
4. **CRUD de Personas y Registros:** Crear los modales `AddPersonaModal` y `AddRegistroModal` conectados a Firestore.
5. **Calendario en Home:** Integrar el calendario en español y la vista de detalles al seleccionar un día.
6. **Estadísticas y PDF:** Construir las consultas filtradas por fecha, renderizar los gráficos en `Estadisticas.jsx` y conectar la función `pdfGenerator.js` al botón flotante.