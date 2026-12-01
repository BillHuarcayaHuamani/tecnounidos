# TecnoUnidos S.A. · Ecosistema B2E (prototipo final con AR, VR y voz)

- `tienda-b2e/`   Portal del empleado: búsqueda semántica, solicitud de repuestos, cuenta y **visor 3D / realidad aumentada** (`html/ar.html`).
- `intranet-b2e/` Intranet de almacén: panel, inventario, productos, clientes y áreas, pedidos y **almacén virtual 3D (VR)** (`html/almacen-vr.html`).
- Ambos incluyen **comandos de voz** (botón 🎙 o Alt+V) con `js/voz.js`.
- El **portal ya usa la API** (`tecnounidos-backend`): inicio de sesión y registro, búsqueda semántica en el servidor, envío de solicitudes con clave anti-duplicados, «Mis solicitudes», datos de la cuenta y perfil de accesibilidad guardados en la base de datos. La **intranet** también usa la API: panel, inventario (con búsqueda semántica en el servidor), alta y edición de productos, clientes y áreas, pedidos (procesar descuenta stock en la base de datos) y almacén 3D con los productos reales.

## Cómo ejecutar
1. Inicia la API: en `tecnounidos-backend` ejecuta `npm run dev` (debe responder en http://localhost:3000/api/v1/health).
2. La dirección de la API del portal está en `tienda-b2e/js/config.js` (cámbiala al publicar el backend).
3. **No abras los HTML con doble clic**: el navegador bloquea la carga de los modelos 3D y las llamadas a la API. Usa Live Server (puerto 5500, ya permitido por el CORS del backend) o `python -m http.server`.

Sirve esta carpeta con una sola instancia de Live Server (o `python -m http.server`) y abre:
- Portal: `/tienda-b2e/html/index.html`  ·  Intranet: `/intranet-b2e/html/login.html`
Cuentas de prueba (las mismas en la base de datos): portal `demo@tecnounidos.pe` / `Demo1234`; intranet `tecnico@tecnounidos.pe` / `Tech1234` (gestor) o `admin@tecnounidos.pe` / `Admin1234`. Las cuentas de solicitante no pueden entrar a la intranet.

## Realidad aumentada (portal)
- Visor 3D con Google model-viewer; modelos en `tienda-b2e/assets/models/*.glb` (medidas reales). Reemplázalos por modelos reales conservando el nombre del archivo, o regénéralos con `tools/generar-modelos.mjs`.
- **AR en celular:** Android (Chrome, WebXR o Scene Viewer) o iPhone/iPad (Safari, Quick Look). Requiere **HTTPS** (al publicar la página) y conexión a internet; en computadora se usa el visor 3D.
- Accesible: botones para girar, acercar y restablecer (alternativa al mouse), texto alternativo y descripción de cada modelo, giro automático desactivado por defecto.

## Realidad virtual (intranet)
- Almacén 3D con A-Frame (WebXR). La ubicación `A-01-02` de cada producto = pasillo A, módulo 01, nivel 02. Estados con color, forma y texto (caja llena, contorno si no hay stock).
- Modos: visor VR (botón «Entrar en modo VR»), estéreo en celular o recorrido en pantalla (W A S D y mouse). La lista de productos es la alternativa accesible a la escena 3D.

## Comandos de voz (Chrome o Edge)
Pulsa 🎙 (o Alt+V) y di: «ayuda», «ir a inventario», «ir a almacén 3D», «ir a batería» (en el almacén 3D), «buscar disco», «ver en 3D», «alto contraste», «texto grande», «narración», «quechua».

## Pendiente de la entrega final
Versión base A para las pruebas A/B, despliegue (API en Render, sitios en GitHub Pages o Netlify; cambiar `js/config.js` y `CORS_ORIGINS`), hallazgos H-3, H-4 y H-5 del taller, y las pruebas con usuarios reales.
