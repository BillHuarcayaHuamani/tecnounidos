/* config.js: dirección de la API.
   - En tu computadora (localhost / 127.0.0.1) usa la API local.
   - Publicado (GitHub Pages) usa PROD_API: reemplázala por la URL de tu servicio en Render. */
const PROD_API = "https://REEMPLAZA-CON-TU-API.onrender.com/api/v1";
window.TU_API_URL = ["localhost", "127.0.0.1"].includes(location.hostname) ? "http://localhost:3000/api/v1" : PROD_API;
