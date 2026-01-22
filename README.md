# Punto Pymes - Sistema de Gestión

Este proyecto es el frontend para la plataforma de gestión de PYMES, desarrollado con **React**, **TypeScript** y **Vite**.

## 🚀 Inicio Rápido

Para ejecutar este proyecto en tu entorno local (laptop del compañero), sigue estos pasos:

1.  **Instalar dependencias:**
    ```bash
    npm install
    ```
2.  **Iniciar servidor de desarrollo:**
    ```bash
    npm run dev
    ```

---

## 📦 Librerías y Dependencias Necesarias

A continuación se detallan las librerías principales que utiliza el proyecto. Al ejecutar `npm install`, todas estas se instalarán automáticamente.

### 1. Dependencias Principales (Core & UI)

Estas son las bibliotecas base para el funcionamiento de la interfaz y la lógica de la aplicación.

*   **Core**:
    *   `react` (^19.1.1) / `react-dom` (^19.1.1): Biblioteca principal de UI.
    *   `react-router-dom` (^7.9.5): Manejo de rutas y navegación.

*   **Interfaz de Usuario (UI)**:
    *   `@headlessui/react` (^2.2.9): Componentes accesibles y sin estilos (Menus, Dialogs).
    *   `lucide-react` (^0.552.0): Colección de iconos SVG.
    *   `framer-motion` (^12.23.24): Biblioteca para animaciones fluidas.
    *   `tailwindcss` (^3.4.18): Framework de estilos CSS.

*   **Gestión de Estado**:
    *   `zustand` (^5.0.8): Manejo ligero y rápido del estado global.
    *   `immer` (^10.2.0): Facilita trabajar con estados inmutables.

*   **Visualización de Datos**:
    *   `chart.js` (^4.5.1) y `react-chartjs-2` (^5.3.1): Creación de gráficos estadísticos.
    *   `fullcalendar` (^6.1.19): Calendario interactivo y gestión de eventos.

*   **Internacionalización**:
    *   `i18next` (^25.6.0) y `react-i18next`: Soporte para múltiples idiomas.

### 2. Herramientas de Desarrollo

Estas dependencias son necesarias para compilar y trabajar en el código.

*   **Build & Server**: `vite` (^7.1.7)
*   **Lenguaje**: `typescript` (~5.9.3)
*   **Calidad de Código**: `eslint`, `globals`, `typescript-eslint`.

## 🛠 Scripts Disponibles

*   `npm run dev`: Inicia el servidor local.
*   `npm run build`: Compila la aplicación para producción.
*   `npm run preview`: Vista previa de la build de producción.
*   `npm run lint`: Ejecuta la revisión de calidad de código.
