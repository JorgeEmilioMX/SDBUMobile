# Sistema de Control de Biblioteca Universitaria — Móvil (React Native + Expo)

Aplicación móvil nativa desarrollada con **React Native + Expo** para el **Proyecto A: Sistema de Control de Biblioteca Universitaria** de la **Universidad Tecnológica El Retoño (UTR)** — Ingeniería en Desarrollo y Gestión de Software (9° Cuatrimestre), **Equipo `equipo-a2`**.

---

## Tecnologías Utilizadas

- **React Native 0.88** + **Expo ~58**
- **React Navigation 7** (`@react-navigation/stack` y `@react-navigation/bottom-tabs`)
- **Expo SecureStore** (`expo-secure-store`) para almacenamiento encriptado del JWT y datos de sesión
- **@expo/vector-icons** (`Ionicons`) para iconografía nativa
- **Fetch API** mediante cliente HTTP genérico (`apiFetch`)

---

## Arquitectura de Seguridad y Manejo de Errores

Todas las peticiones hacia la API RESTful envían el esquema de **doble token JWT**:

- `x-api-token`: Token de aplicación del equipo (`equipo-a2`) leído desde `EXPO_PUBLIC_API_APP_TOKEN`.
- `Authorization: Bearer <token>`: JWT del usuario almacenado en `SecureStore`.

El cliente genérico [`src/utils/apiFetch.js`](src/utils/apiFetch.js) gestiona de forma centralizada las respuestas HTTP:

| Código | Comportamiento implementado |
| :--- | :--- |
| **`400`** | Muestra mensajes de validación debajo de cada campo y alerta en pantalla. |
| **`401`** | Limpia automáticamente `SecureStore`, restablece el estado de autenticación y redirige al Login (excepto en credenciales inválidas del login). |
| **`403`** | Dispara alerta nativa de **403 — Acceso Restringido** y bloquea la pantalla administrativa para roles no autorizados. |
| **`404`** | Informa al usuario cuando el recurso no existe. |
| **`409`** | Muestra el mensaje exacto devuelto por la API (sin stock, registro duplicado, préstamo ya devuelto, etc.). |
| **`429`** | Indica esperar unos segundos antes de reintentar por límite de tasa. |

---

## Pantallas y Flujos Implementados

### Flujo Público
- **Iniciar Sesión (`LoginScreen`):** Inputs controlados de correo y contraseña, validaciones y persistencia segura en `SecureStore`.
- **Registro (`RegisterScreen`):** Alta de nuevos estudiantes con rol `USER` por defecto y redirección al Login.

### Flujo Autenticado (`USER` y `ADMIN`)
- **Catálogo de Libros (`CatalogScreen`):** Búsqueda en tiempo real (título, autor, ISBN), filtros por categoría (`/api/books/categories`) y disponibilidad, `FlatList` con `RefreshControl` y botón de solicitud de préstamo.
- **Detalle y Préstamo (`DetailScreen` y `LoanRequestModal`):** Detalle completo del libro (`GET /api/books/{id}`) y solicitud de préstamo con fecha estimada (`YYYY-MM-DD`).
- **Mis Préstamos (`MyLoansScreen`):** Historial de préstamos del usuario con filtro por estatus (`PRESTADO`, `DEVUELTO`) y badge de `VENCIDO`.
- **Perfil (`ProfileScreen`):** Visualización de matrícula, correo, rol, estatus y cierre de sesión seguro.

### Flujo Exclusivo `ADMIN`
- **Panel de Administrador (`AdminPanelScreen`):** Pestaña visible únicamente para rol `ADMIN`, dividida en 3 secciones:
  1. **Libros:** Alta y edición de ejemplares (`isbn`, `titulo`, `autor`, `categoria`, `stockTotal`).
  2. **Préstamos:** Listado global con filtro por estatus, campo de observaciones y registro de devoluciones.
  3. **Usuarios:** Buscador por nombre/matrícula/correo, filtros por rol y estatus, cambio de rol (`USER` / `ADMIN`) y activación/desactivación.

---

## Estructura del Proyecto

```text
├── assets/
├── src/
│   ├── components/
│   │   └── LoanRequestModal.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── navigation/
│   │   └── AppNavigator.js
│   ├── screens/
│   │   ├── AdminPanelScreen.js
│   │   ├── CatalogScreen.js
│   │   ├── DetailScreen.js
│   │   ├── LoginScreen.js
│   │   ├── MyLoansScreen.js
│   │   ├── ProfileScreen.js
│   │   └── RegisterScreen.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── booksService.js
│   │   ├── loansService.js
│   │   └── usersService.js
│   ├── theme/
│   │   └── styles.js
│   └── utils/
│       ├── apiFetch.js
│       └── storage.js
├── .env.example
├── App.js
├── app.json
├── index.js
└── package.json
```

---

## Instalación y Ejecución Local

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea o edita el archivo `.env` en la raíz del proyecto móvil tomando como base `.env.example`:
   ```env
   EXPO_PUBLIC_API_URL=https://proyecto-idgs9-v1.onrender.com
   EXPO_PUBLIC_API_APP_TOKEN=tu-token-de-aplicacion
   ```

3. **Iniciar el servidor de desarrollo Expo:**
   ```bash
   npx expo start
   ```

---

## Compilación Local de APK (Android CLI)

Para generar el archivo `.apk` de manera local sin EAS Build:

1. **Generar el proyecto nativo Android:**
   ```bash
   npx expo prebuild --platform android
   ```

2. **Compilar el APK Release con Gradle:**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   *(En Windows PowerShell usa `.\gradlew assembleRelease`.)*

3. El archivo generado se encontrará en:
   `android/app/build/outputs/apk/release/app-release.apk`

---

## Flujo de Trabajo GitFlow

- `main`: Rama de producción (versión final estable y APK compilado).
- `develop`: Rama de integración continua.
- `feature/*`: Desarrollo de nuevas pantallas o servicios.
- `fix/*`: Correcciones puntuales.
