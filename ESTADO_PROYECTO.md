# Estado del Proyecto: RindeCompras AR

## 🏗️ Arquitectura Actual
Aplicación web monolítica "Single Page" (SPA) basada en Vanilla JS, HTML5 y CSS3, diseñada para uso móvil y offline-first (vía `localStorage`).

### Componentes Clave (app.js)
1.  **Gestión de Licencias:** Sistema de activación basado en HMAC-SHA256 (`validarClave`, `firmarHmac`) que vincula un ID de dispositivo único (`obtenerDeviceId`) con una clave.
2.  **Módulos de Negocio:**
    *   **Presupuestos:** Cálculo de cuotas, descuentos por contado y exportación a WhatsApp.
    *   **Supermercado:** Optimización de reintegros con topes de billeteras virtuales.
    *   **Conversor:** Integración con `dolarapi.com` para cotizaciones en tiempo real.
3.  **Persistencia:** Todo el estado se sincroniza en `localStorage` (`rc_presu`, `rc_super`, `rc_tasas`).

### Estado de Integración (graphify)
El grafo muestra 4 comunidades principales en `app.js`:
*   **Comunidad 0:** Utilidades y manejo de pestañas (`verTab`, `fmtARS`).
*   **Comunidad 1:** Lógica de presupuestos (`renderPresu`, `agregarPresu`).
*   **Comunidad 2:** Seguridad y Licenciamiento (`validarClave`, `activarLicencia`).
*   **Comunidad 3:** Lista de supermercado (`renderSuper`).

---

## ✅ Completado recientemente
*   Implementación de lógica de trial de 3 días.
*   Integración con API de cotizaciones en vivo.
*   Mecanismo de copia y envío por WhatsApp.
*   Refactorización CSS: Extracción de estilos a `styles.css`.
*   Implementación PWA: `manifest.json` y `sw.js` para modo offline.
*   Modularización: `app.js` separado en `security.js`, `logic.js` y `ui.js`.

---

## 🛠️ En progreso / Próximos pasos
1.  **Seguridad:** La `SECRET_KEY` está hardcodeada en el frontend.

---

## 🚀 Sugerencias de Mejora
*   **Instalación PWA:** Añadir un `manifest.json` y un *Service Worker* para que sea instalable y funcione 100% offline.
*   **Validación de Claves:** Mover la firma HMAC a un backend simple si se desea evitar que los usuarios generen sus propias claves localmente.
*   **Componentización:** Si el proyecto crece, considerar migrar a una estructura de componentes (incluso con Vanilla JS) para evitar la manipulación directa de `innerHTML`.
