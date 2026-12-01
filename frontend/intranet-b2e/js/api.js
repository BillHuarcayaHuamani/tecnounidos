/* api.js: cliente de la API de TecnoUnidos para la intranet. Los datos viven en la base de datos, no en el navegador. */
const API_URL = window.TU_API_URL || "http://localhost:3000/api/v1";
const tsiToken = () => localStorage.getItem("tsi_token");
const tsiLang = () => (document.documentElement.lang === "qu" ? "qu" : "es");
const ROLES = { gestor_almacen: "Gestor de almacén", administrador: "Administrador", solicitante: "Solicitante" };

/** Llama a la API. Lanza un error con {codigo, mensaje, accion, detalle}; el mensaje ya viene en el idioma de la interfaz. */
async function api(ruta, { method = "GET", body, headers = {} } = {}) {
  const h = { "Accept-Language": tsiLang(), ...headers };
  if (body !== undefined) h["Content-Type"] = "application/json";
  if (tsiToken()) h.Authorization = "Bearer " + tsiToken();
  let r;
  // Si el servidor tarda (la primera llamada tras un rato sin uso), se avisa para que la persona sepa qué pasa
  let aviso = null;
  const lento = setTimeout(() => { if (typeof toast === "function") aviso = toast(tsiLang() === "qu" ? "Servidorwan tinkushani... ñawpaq kutipi huk minutu suyanayki kanman." : "Conectando con el servidor... la primera vez puede tardar hasta un minuto."); }, 4000);
  try {
    r = await fetch(API_URL + ruta, { method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (e) {
    clearTimeout(lento); aviso?.remove();
    const err = new Error("SIN_CONEXION");
    err.codigo = "SIN_CONEXION";
    err.mensaje = tsiLang() === "qu" ? "Mana servidorwan tinkiyta atirqanchu. Internetniykita qhaway." : "No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.";
    throw err;
  }
  clearTimeout(lento); aviso?.remove();
  if (r.status === 204) return null;
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(data.codigo || "ERROR");
    Object.assign(err, { codigo: data.codigo, mensaje: data.mensaje || "Ocurrió un problema. Intenta nuevamente.", accion: data.accion, detalle: data.detalle, status: r.status });
    if (r.status === 401 && tsiToken()) tsiCerrarSesion();   // la sesión venció
    throw err;
  }
  return data;
}

/** Guarda la sesión del login y aplica el perfil de accesibilidad del empleado (idioma, contraste, texto, narración, vibración). */
function tsiGuardarSesion({ token, usuario: u, accesibilidad: a }) {
  localStorage.setItem("tsi_token", token);
  localStorage.setItem("tsi_session", JSON.stringify({ id: u.id, rol: u.rol, name: `${u.nombres} ${u.apellidos}`, email: u.correo, role: ROLES[u.rol] || u.rol }));
  if (a) {
    const pr = { lang: a.idioma, hc: a.alto_contraste, big: a.texto_grande, voice: a.narracion, haptic: a.vibracion };
    localStorage.setItem("tsi_prefs", JSON.stringify(pr));
    const p = JSON.parse(localStorage.getItem("tu_profiles") || "{}");
    p[u.correo] = pr;
    localStorage.setItem("tu_profiles", JSON.stringify(p));
  }
}

function tsiCerrarSesion() {
  localStorage.removeItem("tsi_token");
  localStorage.removeItem("tsi_session");
  location.href = "login.html";
}

/** Deshabilita el botón y muestra el spinner mientras dura la operación (evita clics duplicados). */
async function corriendo(btn, fn) {
  const h = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>' + (tsiLang() === "qu" ? "Ruwashan..." : "Procesando...") + "</span>";
  try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = h; }
}

/** Envía el perfil de accesibilidad al servidor cada vez que la persona cambia una opción. */
let _syncT;
function syncPrefs() {
  if (!tsiToken()) return;
  clearTimeout(_syncT);
  _syncT = setTimeout(() => {
    const p = JSON.parse(localStorage.getItem("tsi_prefs") || "{}");
    api("/usuarios/me/accesibilidad", { method: "PUT", body: { idioma: p.lang === "qu" ? "qu" : "es", alto_contraste: !!p.hc, texto_grande: !!p.big, narracion: !!p.voice, vibracion: p.haptic !== false } }).catch(() => {});
  }, 400);
}

/* La API usa nombres en español de la base de datos; la interfaz usa esta forma corta. */
const adaptar = (p) => ({
  sku: p.sku, name: p.nombre, desc: p.descripcion, cat: p.categoria, stock: p.stock, min: p.stock_minimo, price: p.precio,
  loc: p.ubicacion, state: p.estado === "activo" ? "act" : "dis", img: p.imagen || "", similitud: p.similitud,
});
const cargarProductos = async () => (await api("/productos?limit=100")).items.map(adaptar);
