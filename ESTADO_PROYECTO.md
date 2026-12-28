# Estado del Proyecto: RindeCompras AR

## 🏗️ Arquitectura Actual
Aplicación web monolítica "Single Page" (SPA) basada en Vanilla JS, HTML5 y CSS3, diseñada para uso móvil y offline-first (vía `localStorage`).

### Componentes Clave
1.  **Gestión de Licencias:** Sistema de activación basado en HMAC-SHA256 con protección de integridad local.
2.  **Módulos de Negocio:** Presupuestos, lista de supermercado y conversor de divisas.
3.  **Persistencia:** Todo el estado se sincroniza en `localStorage`.

---

## ✅ Completado recientemente
*   Implementación de lógica de trial de 3 días.
*   Integración con API de cotizaciones en vivo.
*   Mecanismo de copia y envío por WhatsApp.
*   Refactorización CSS: Extracción de estilos a `styles.css`.
*   Implementación PWA: `manifest.json` y `sw.js` para modo offline.
*   Modularización: `app.js` separado en `security.js`, `logic.js` y `ui.js`.
*   Seguridad: Ofuscación de `SECRET_KEY` y verificación de integridad en `localStorage`.

---

## 🛠️ En progreso / Próximos pasos
1.  **Backend:** Evaluar migración a un backend para manejar las licencias de forma centralizada y eliminar la dependencia de la `SECRET_KEY` en el frontend.

---

## 🚀 Sugerencias de Mejora
*   **Validación de Claves:** Mover la firma HMAC a un backend para mayor robustez.
*   **Componentización:** Si el proyecto crece, migrar a una estructura de componentes para evitar la manipulación directa de `innerHTML`.
