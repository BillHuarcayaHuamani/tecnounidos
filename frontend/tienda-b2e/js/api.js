/* api.js: cliente de la API de TecnoUnidos para el portal. No depende de common.js ni de app.js. */
const API_URL = window.TU_API_URL || "http://localhost:3000/api/v1";
const tuToken = () => localStorage.getItem("tu_token");
const tuLang = () => (document.documentElement.lang === "qu" ? "qu" : "es");

/** Llama a la API. Lanza un error con {codigo, mensaje, accion, detalle} (el mensaje ya viene en el idioma de la interfaz). */
async function api(ruta, { method = "GET", body, headers = {} } = {}) {
  const h = { "Accept-Language": tuLang(), ...headers };
  if (body !== undefined) h["Content-Type"] = "application/json";
  if (tuToken()) h.Authorization = "Bearer " + tuToken();
  let r;
  // Si el servidor tarda (la primera llamada tras un rato sin uso), se avisa para que la persona sepa qué pasa
  let aviso = null;
  const lento = setTimeout(() => { if (typeof toast === "function") aviso = toast(tuLang() === "qu" ? "Servidorwan tinkushani... ñawpaq kutipi huk minutu suyanayki kanman." : "Conectando con el servidor... la primera vez puede tardar hasta un minuto."); }, 4000);
  try {
    r = await fetch(API_URL + ruta, { method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (e) {
    clearTimeout(lento); aviso?.remove();
    const err = new Error("SIN_CONEXION");
    err.codigo = "SIN_CONEXION";
    err.mensaje = tuLang() === "qu" ? "Mana servidorwan tinkiyta atirqanchu. Internetniykita qhaway." : "No pudimos conectar con el servidor. Revisa tu conexión e intenta nuevamente.";
    throw err;
  }
  clearTimeout(lento); aviso?.remove();
  if (r.status === 204) return null;
  const data = await r.json().catch(() => ({}));
  if (!r.ok) {
    const err = new Error(data.codigo || "ERROR");
    Object.assign(err, { codigo: data.codigo, mensaje: data.mensaje || "Ocurrió un problema. Intenta nuevamente.", accion: data.accion, detalle: data.detalle, status: r.status });
    if (r.status === 401 && tuToken()) tuCerrarSesion(false);  // la sesión venció
    throw err;
  }
  return data;
}

/** Guarda la sesión recibida del login o del registro y aplica el perfil de accesibilidad del empleado. */
function tuGuardarSesion({ token, usuario: u, accesibilidad: a }) {
  localStorage.setItem("tu_token", token);
  localStorage.setItem("tu_session", JSON.stringify({ id: u.id, rol: u.rol, nombres: u.nombres, apellidos: u.apellidos, dni: u.dni, email: u.correo, phone: u.telefono, address: u.direccion || "" }));
  if (a) {
    const pr = { lang: a.idioma, hc: a.alto_contraste, big: a.texto_grande, voice: a.narracion, haptic: a.vibracion };
    localStorage.setItem("tu_prefs", JSON.stringify(pr));
    const p = JSON.parse(localStorage.getItem("tu_profiles") || "{}");
    p[u.correo] = pr;
    localStorage.setItem("tu_profiles", JSON.stringify(p));
  }
}

function tuCerrarSesion(redirigir = true) {
  localStorage.removeItem("tu_token");
  localStorage.removeItem("tu_session");
  if (redirigir) location.href = "login.html";
}

/** Deshabilita el botón y muestra el spinner mientras dura la operación (evita clics duplicados). */
async function corriendo(btn, fn) {
  const h = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner" aria-hidden="true"></span><span>' + (tuLang() === "qu" ? "Ruwashan..." : "Procesando...") + "</span>";
  try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = h; }
}

/** Envía el perfil de accesibilidad al servidor (se llama cada vez que la persona cambia idioma, contraste, etc.). */
let _syncT;
function syncPrefs() {
  if (!tuToken()) return;
  clearTimeout(_syncT);
  _syncT = setTimeout(() => {
    const p = JSON.parse(localStorage.getItem("tu_prefs") || "{}");
    api("/usuarios/me/accesibilidad", { method: "PUT", body: { idioma: p.lang === "qu" ? "qu" : "es", alto_contraste: !!p.hc, texto_grande: !!p.big, narracion: !!p.voice, vibracion: p.haptic !== false } }).catch(() => {});
  }, 400);
}
