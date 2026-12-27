# Manual de Uso — HMFK

Bienvenido a **HMFK**, tu aplicación privada de registro y estadísticas personales en español. Este manual explica paso a paso cómo crear tu cuenta, registrar eventos diarios, gestionar personas, analizar estadísticas y descargar informes en PDF.

---

## 1. Acceso y Cuenta Personal

### 1.1 Crear una cuenta nueva
1. Abre la aplicación y pulsa en **Crear cuenta** (`/register`).
2. **Opción rápida con Google:** pulsa **Registrarse con Google**, elige tu cuenta de Google y accederás directamente con tu correo verificado.
3. **Opción con correo y contraseña:** introduce tu **correo electrónico**, crea una **contraseña segura** (mínimo **8 caracteres**, mayúscula, minúscula y número), confírmala y pulsa **Crear cuenta**.
4. Revisa tu bandeja de entrada (y carpeta de correo no deseado): recibirás un **correo de verificación**.
5. Pulsa el enlace de verificación del correo. **Por tu seguridad, HMFK no permite acceder ni guardar datos hasta que el correo esté verificado.**

### 1.2 Iniciar sesión
1. Ve a **Iniciar sesión** (`/login`).
2. Puedes entrar pulsando **Continuar con Google** o introduciendo tu correo y contraseña (puedes pulsar el icono del ojo para verificar lo que escribes).
3. Si aún no habías verificado tu correo, verás un aviso en pantalla con dos botones:
   - **Comprobar verificación:** úsalo justo después de hacer clic en el enlace de tu buzón.
   - **Reenviar correo:** solicita un nuevo enlace (con espera de seguridad de 60 segundos entre envíos).

### 1.3 Recuperar contraseña olvidada
1. En la pantalla de acceso, pulsa **¿Olvidaste tu contraseña?** (`/recovery`).
2. Escribe tu correo electrónico y pulsa **Enviar enlace de recuperación**.
3. Sigue las instrucciones del correo recibido para establecer una contraseña nueva.

### 1.4 Cerrar sesión
- En **ordenador**: pulsa **Cerrar sesión** en la parte inferior de la barra lateral izquierda.
- En **móvil**: pulsa **Salir** en la esquina superior derecha.

---

## 2. Pantalla Principal: Calendario (`/`)

### 2.1 Navegación por el calendario
- El calendario se muestra completamente en **español** con semanas de **lunes (L) a domingo (D)**.
- Usa las flechas **`<`** y **`>`** para cambiar de mes, o el botón **Hoy** para volver inmediatamente a la fecha actual.
- En la esquina superior derecha verás el resumen de cuántas veces llevas registradas en el mes visible.
- Cada día con registros muestra:
  - Una **insignia numérica** con el total de registros de ese día.
  - **Puntos de color** correspondientes a las etiquetas de las personas asociadas.

### 2.2 Ver, editar y eliminar registros de un día
1. Pulsa sobre cualquier día del calendario.
2. En el panel **Registros del día seleccionado** (a la derecha en escritorio o debajo en móvil) verás cada anotación con:
   - Nombre y alias de la persona con su color identificativo.
   - Hora del registro (si se indicó).
   - Observaciones completas.
3. Para **editar** un registro, pulsa el icono del **lápiz**, modifica los datos y pulsa **Actualizar registro**.
4. Para **eliminar** un registro, pulsa el icono de la **papelera** y confirma en la ventana emergente.

### 2.3 Añadir un nuevo registro (Botón flotante `+`)
1. Pulsa el botón flotante índigo **`+ Nuevo registro`** situado en la esquina inferior derecha (o el botón **Añadir** del día seleccionado).
2. Completa el formulario:
   - **Cuándo (fecha):** se preselecciona automáticamente el día activo en el calendario (puedes cambiarlo).
   - **Hora (opcional):** selecciona la hora si deseas llevar control horario.
   - **Con quién:** elige una persona de tu lista.
     - Si la persona todavía no existe, pulsa el botón **`+`** situado junto al selector: se abrirá una mini-ventana para crearla al instante **sin perder la fecha, hora ni descripción que ya hayas escrito**.
   - **Descripción / Observaciones:** añade tus notas personales (hasta 2.000 caracteres).
3. Pulsa **Guardar registro**. El calendario y las estadísticas se actualizarán al instante en tiempo real.

### 2.4 Gestionar personas
Desde la tarjeta **Personas** en la pantalla de Calendario puedes:
- Crear nuevas personas (**Nueva**), asignando nombre, alias opcional (por ejemplo `A.`) y color de etiqueta.
- Editar su nombre, alias o color en cualquier momento.
- Eliminar personas que ya no necesites (los registros históricos anteriores conservarán el nombre guardado para no perder trazabilidad).

---

## 3. Estadísticas e Informes PDF (`/estadisticas`)

Accede desde **Estadísticas** en el menú lateral (escritorio) o en la barra inferior (móvil).

### 3.1 Filtros disponibles
- **Selector de periodo:**
  - **Semanal:** lunes a domingo de la semana seleccionada.
  - **Mensual:** mes natural completo.
  - **Anual:** los 12 meses del año seleccionado.
  - **Por fechas:** rango libre indicando fecha **Desde** y **Hasta**.
- **Flechas de periodo y botón Actual:** navega rápidamente a semanas, meses o años anteriores y vuelve al periodo en curso.
- **Filtro por persona:** muestra todas las personas o filtra las métricas, gráficos y tabla por una persona concreta.

### 3.2 Indicadores y gráficos
- **Tarjetas KPI:** Total de veces (y días distintos), media semanal, media mensual proyectada y persona más frecuente del periodo.
- **Gráfico de evolución temporal:** barras interactivas por día, semana o mes según el rango elegido.
- **Gráfico circular (donut):** proporción por persona con leyenda de cantidades y porcentajes.
- **Tabla de detalle:** lista cronológica de todas las anotaciones incluidas en el filtro actual (se transforma automáticamente en tarjetas legibles en teléfonos móviles).

### 3.3 Exportar informe en PDF
1. Ajusta el periodo y el filtro de persona que desees incluir.
2. Pulsa el botón flotante oscuro con icono de impresora (**Exportar PDF**) en la esquina inferior derecha (o el botón **Generar PDF** en escritorio).
3. Se descargará automáticamente un archivo `hmfk-informe-AAAA-MM-DD_AAAA-MM-DD.pdf` con:
   - Portada/cabecera con el rango de fechas en español y fecha de generación.
   - Tarjetas numéricas de resumen (total, medias y persona más frecuente).
   - Tabla de resumen por persona.
   - Tabla detallada con fecha, hora, persona y observaciones de cada registro.

---

## 4. Preguntas Frecuentes

- **¿Puede otra persona ver mis datos?**
  No. Cada cuenta almacena su información de forma aislada bajo su propio identificador (`uid`) y las reglas de servidor de Firestore bloquean cualquier intento de lectura o escritura ajeno.
- **¿Por qué no puedo entrar justo tras registrarme?**
  Porque la verificación de correo es obligatoria por seguridad. Abre el enlace recibido por correo y pulsa **Comprobar verificación**.
- **¿Funciona bien en móvil?**
  Sí. La aplicación está diseñada *mobile-first*, con barra inferior de navegación, botones flotantes cómodos para el pulgar, formularios tipo *bottom sheet* y tablas adaptativas.
