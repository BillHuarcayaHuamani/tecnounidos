/* ===== common.js: cabecera, idioma, accesibilidad, validación y carrito compartidos ===== */

/* >>> RUTAS DE IMÁGENES (cámbialas por tus archivos) <<< */
const LOGO_SRC = ""; // Logo de la empresa, ej: "img/logo.png" (vacío = logo de texto)
const IMG = {
  // Foto de cada producto por id (si el archivo no existe se muestra el emoji)
  1: "../assets/RVT156HKLNWCA0-B-001-2560.webp",
  2: "../assets/cargador.png",
  3: "img/productos/ssd.jpg",
  4: "img/productos/cable-red.jpg",
  5: "img/productos/bateria.jpg",
  6: "img/productos/teclado.jpg",
  7: "img/productos/mouse.jpg",
  8: "img/productos/router.jpg",
};

const D = {
  es: {
    skip: "Saltar al contenido principal",
    home: "Volver al portal",
    contrast: "Alto contraste",
    bigtext: "Texto grande",
    search: "Buscar",
    ph: "Busca por descripción, modelo o lenguaje cotidiano...",
    login: "Iniciar sesión",
    register: "Registrarse",
    account: "Mi cuenta",
    cart: "Solicitud",
    hello: "Hola",
    logout: "Cerrar sesión",
    wait: "Procesando...",
    h_name: "Producto",
    s_title:"Mis solicitudes",s_sub:"Sigue el estado de cada solicitud de repuestos.",s_num:"N.º",s_date:"Fecha",s_urg:"Urgencia",s_state:"Estado",s_total:"Total",s_view:"Ver detalle",s_cancel:"Cancelar solicitud",s_none:"Aún no tienes solicitudes.",s_items:"Repuestos solicitados",s_cant:"Cantidad",s_cancelled:"Solicitud cancelada.",s_see:"Ver mis solicitudes",st_pendiente:"Pendiente",st_en_proceso:"En proceso",st_entregado:"Entregado",st_cancelado:"Cancelado",u_normal:"Normal",u_alta:"Alta",u_critica:"Crítica",c_urg:"Urgencia",c_just:"Justificación (opcional)",ar_file:"Estás abriendo la página como archivo. Para ver los modelos 3D ábrela con Live Server (clic derecho en el HTML > Open with Live Server) o con otro servidor local.",
    ar_nav:"Ver en 3D / AR",ar_card:"Ver en 3D / AR",ar_title:"Ver repuestos en 3D y realidad aumentada",ar_sub:"Gira el repuesto, mira sus medidas reales y, desde un celular compatible, colócalo en tu espacio con la cámara.",ar_pick:"Elige un repuesto",ar_rotl:"⟲ Girar izquierda",ar_rotr:"⟳ Girar derecha",ar_zin:"＋ Acercar",ar_zout:"－ Alejar",ar_reset:"Restablecer vista",ar_auto:"Giro automático",ar_view:"Ver en mi espacio (AR)",ar_add:"Agregar a la solicitud",ar_dims:"Medidas",ar_price:"Precio referencial",ar_desc:"Descripción",ar_noar:"La realidad aumentada no está disponible en este dispositivo o navegador. Usa un celular Android (Chrome) o un iPhone (Safari) con HTTPS, o gira el modelo en pantalla.",ar_err:"No se pudo cargar el modelo 3D. Revisa tu conexión e intenta nuevamente.",ar_added:"¡Producto agregado a la solicitud!",
    voice: "Narración", haptic: "Vibración", close: "Cerrar aviso", speak: "Escuchar",
    micnet: "El dictado falló por la red del navegador. Prueba con Chrome o Edge, o escribe con el teclado.",
    micoff: "Dictado no disponible en este navegador (usa Chrome o Edge).",
    show: "Mostrar",
    hide: "Ocultar",
    f_email: "Correo electrónico",
    f_pw: "Contraseña",
    f_pw2: "Repite la contraseña",
    f_names: "Nombres",
    f_surn: "Apellidos",
    f_dni: "DNI",
    f_phone: "Celular",
    f_addr: "Área o ubicación de entrega",
    remember: "Recordarme en este equipo",
    enter: "Ingresar",
    noacc: "¿No tienes cuenta?",
    haveacc: "¿Ya tienes cuenta?",
    demo: "Cuenta de prueba: demo@tecnounidos.pe · Demo1234",
    l_title: "Bienvenido de nuevo",
    l_sub: "Ingresa para revisar tu carrito y tus pedidos.",
    r_title: "Crea tu cuenta",
    r_sub: "Te toma menos de un minuto.",
    create: "Crear cuenta",
    terms: "Acepto los términos y condiciones",
    art_t: "Tecnología y repuestos, a tu manera",
    art_s:
      "Busca como hablas. Compra sin errores. Una tienda pensada para todas las personas.",
    m_req: "Este campo es obligatorio.",
    m_email: "Escribe un correo válido, por ejemplo nombre@correo.com.",
    m_dni: "El DNI tiene 8 números.",
    m_phone: "El celular tiene 9 números y empieza con 9.",
    m_pw: "Usa al menos 8 caracteres, con letras y números.",
    m_match: "Las contraseñas no coinciden.",
    m_name: "Escribe al menos 2 letras.",
    m_addr: "Escribe una dirección más completa.",
    m_terms: "Debes aceptar los términos para continuar.",
    e_login:
      "No pudimos iniciar sesión. Revisa tu correo y contraseña e intenta nuevamente.",
    ok_login: "¡Bienvenido! Ingresando...",
    ok_reg: "¡Cuenta creada con éxito!",
    s_lbl: "Seguridad:",
    s_weak: "débil",
    s_mid: "media",
    s_strong: "fuerte",
    c_title: "Tu solicitud de repuestos",
    c_empty: "Tu solicitud está vacía",
    c_see: "Ver productos",
    c_del: "Quitar",
    c_sub: "Subtotal",
    c_ship: "Envío",
    c_free: "Gratis",
    c_tot: "Total",
    c_igv: "Incluye IGV (18%)",
    c_order: "Enviar solicitud",
    c_clear: "Vaciar solicitud",
    c_undo: "Deshacer",
    c_need: "Inicia sesión para enviar tu solicitud.",
    c_ok: "¡Solicitud registrada con éxito!",
    c_okd: "El almacén recibirá tu solicitud. Número de pedido:",
    c_removed: "Producto quitado",
    a_title: "Mis datos",
    edit: "Editar datos",
    save: "Guardar cambios",
    cancel: "Cancelar",
    orders: "Pedidos",
    a_demo:
      "Estás viendo datos de demostración. Inicia sesión para ver los tuyos.",
    a_tip:
      "Toca el micrófono de un campo y habla: el texto se transcribe solo. El dictado reconoce español (Perú).",
    listening: "Escuchando... habla ahora",
    nosr: "Tu navegador no permite dictado. Prueba con Chrome o Edge.",
    micdeny: "No pudimos usar el micrófono. Permite el acceso en tu navegador.",
    micfail: "No te escuchamos bien. Intenta nuevamente.",
    a_saved: "¡Datos actualizados con éxito!",
    dict: "Dictar",
    foot: "Prototipo académico – Interacción Hombre Máquina",
  },
  qu: {
    skip: "Kay ukhuman riy",
    home: "Rantina wasiman kutiy",
    contrast: "Aswan k'anchay",
    bigtext: "Hatun qillqa",
    search: "Maskay",
    ph: "Maskay ima munasqaykita...",
    login: "Yaykuy",
    register: "Qillqachikuy",
    account: "Ñuqap cuentayqa",
    cart: "Q'ipi",
    hello: "Allillanchu",
    logout: "Lluqsiy",
    wait: "Ruwashan...",
    h_name: "Rantikuna",
    s_title:"Mañaykuna",s_sub:"Sapa mañaypa imayna kasqanta qhaway.",s_num:"Yupay",s_date:"P'unchaw",s_urg:"Utqay",s_state:"Imayna kasqan",s_total:"Llapan",s_view:"Qhaway",s_cancel:"Mañayta saqiy",s_none:"Manaraqmi mañayniyki kan.",s_items:"Mañasqa repuestokuna",s_cant:"Hayk'a",s_cancelled:"Mañay saqisqa.",s_see:"Mañaykunata qhaway",st_pendiente:"Suyashan",st_en_proceso:"Ruwakushan",st_entregado:"Chayasqa",st_cancelado:"Saqisqa",u_normal:"Kaqlla",u_alta:"Hatun",u_critica:"Ancha utqay",c_urg:"Utqay",c_just:"Imarayku (munaspa)",ar_file:"Kay p'anqata archivo hina kicharqanki. Live Server nisqawan kichay.",
    ar_nav:"3D / AR qhaway",ar_card:"3D / AR qhaway",ar_title:"Repuestokunata 3D-pi rikuy",ar_sub:"Repuestota muyuchiy, chiqaq tupuyninta qhaway, celularwan kaypi churay.",ar_pick:"Repuestota akllay",ar_rotl:"⟲ Lluq'i muyuy",ar_rotr:"⟳ Paña muyuy",ar_zin:"＋ Asuyachiy",ar_zout:"－ Karuyachiy",ar_reset:"Kutichiy",ar_auto:"Kikillan muyuy",ar_view:"Wasiypi rikuy (AR)",ar_add:"Mañayman yapay",ar_dims:"Tupuy",ar_price:"Chanin",ar_desc:"Willakuy",ar_noar:"AR mana kanchu kay celularpi.",ar_err:"Mana 3D rikch'ayta apamuyta atirqanchu.",ar_added:"¡Mañayman yapasqa!",
    voice: "Rimachiy", haptic: "Kuyuchiy", close: "Willayta wisq'ay", speak: "Uyariy",
    micnet: "Rimayqa mana atirqanchu. Chrome icha Edgewan ruway, icha teclado nisqawan qillqay.",
    micoff: "Kay navegadorpi rimayqa mana kanchu (Chrome icha Edge).",
    show: "Rikuchiy",
    hide: "Pakay",
    f_email: "Correo",
    f_pw: "Pakasqa simi",
    f_pw2: "Pakasqa simita kutichiy",
    f_names: "Sutiykuna",
    f_surn: "Mama-taytaq sutin",
    f_dni: "DNI",
    f_phone: "Celular",
    f_addr: "Apachinapaq tiyana",
    remember: "Kay makinapi yuyaway",
    enter: "Yaykuy",
    noacc: "¿Manaraqchu cuentayki kan?",
    haveacc: "¿Cuentayuqchu kanki?",
    demo: "Pruebanapaq: demo@tecnounidos.pe · Demo1234",
    l_title: "Allin hamusqayki",
    l_sub: "Yaykuy, q'ipiykita mañasqaykikunata qhawanaykipaq.",
    r_title: "Cuentaykita ruway",
    r_sub: "Huk ratulla ruwakun.",
    create: "Cuentata ruway",
    terms: "Rimanakuykunata chaskini",
    art_t: "Tecnología repuestokunapas, munasqaykiman hina",
    art_s:
      "Rimasqaykiman hina maskay. Mana pantaspa rantiy. Llapa runapaq rantina.",
    m_req: "Kayta junt'ana kan.",
    m_email: "Allin correota qillqay, kay hina: sutiy@correo.com.",
    m_dni: "DNI-pi 8 yupay kan.",
    m_phone: "Celularpi 9 yupay kan, 9-manta qallarin.",
    m_pw: "Aswanpas 8 qillqayuq kachun, letrakuna yupaykunawan.",
    m_match: "Pakasqa simikuna manam kikinchu.",
    m_name: "Aswanpas 2 letra qillqay.",
    m_addr: "Aswan junt'asqa tiyanata qillqay.",
    m_terms: "Rimanakuykunata chaskina kanki.",
    e_login:
      "Mana yaykuyta atirqanchu. Correoykita pakasqa simiykitawan qhaway, huk kutitaq ruway.",
    ok_login: "¡Allin hamusqayki! Yaykushanki...",
    ok_reg: "¡Cuentayki allinta ruwasqa!",
    s_lbl: "Allin kaynin:",
    s_weak: "pisi",
    s_mid: "chawpi",
    s_strong: "kallpasapa",
    c_title: "Q'ipiyki",
    c_empty: "Q'ipiyki ch'usaqmi",
    c_see: "Rantikunata qhaway",
    c_del: "Qichuy",
    c_sub: "Yapasqa",
    c_ship: "Apachiy",
    c_free: "Mana qullqi",
    c_tot: "Llapan",
    c_igv: "IGV (18%) ukhupi",
    c_order: "Mañayta takyachiy",
    c_clear: "Q'ipita ch'usaqchay",
    c_undo: "Kutichiy",
    c_need: "Mañayta takyachinaykipaq yaykuy.",
    c_ok: "¡Mañasqayki allinta qillqasqa!",
    c_okd: "Willayta correoykiman kachasqayki. Mañay yupay:",
    c_removed: "Rantiy qichusqa",
    a_title: "Willayniykuna",
    edit: "Willayta allinchay",
    save: "Waqaychay",
    cancel: "Mana",
    orders: "Mañaykuna",
    a_demo:
      "Pruebanapaq willaykunatam qhawashanki. Yaykuy, qampata qhawanaykipaq.",
    a_tip:
      "Sapa kaqpi micrófonota ñit'iy hinaspa rimay: qillqayqa kikillan lluqsin. Español (Perú) simita hap'in.",
    listening: "Uyarichkani... rimay",
    nosr: "Kay navegadorqa rimayta mana qillqanchu. Chrome icha Edgewan ruway.",
    micdeny: "Micrófonota mana llamk'achiyta atirqanchu. Navegadorpi saqiy.",
    micfail: "Mana allintachu uyarirqayki. Huk kutitaq ruway.",
    a_saved: "¡Willaykuna allinta musuqchasqa!",
    dict: "Rimaspa qillqay",
    foot: "Yachay ruwana – Runa Makina Tinkuy",
  },
};

/* ---------- utilidades ---------- */
const g = (k, d) => {
  try {
    const v = JSON.parse(localStorage.getItem(k));
    return v === null ? d : v;
  } catch (e) {
    return d;
  }
};
const s = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};
const SES0 = g("tu_session", null), PROF0 = g("tu_profiles", {});
let PR = Object.assign({ lang: "es", hc: false, big: false, voice: false, haptic: true }, g("tu_prefs", {}), (SES0 && PROF0[SES0.email]) || {});
function savePrefs() {
  s("tu_prefs", PR);
  if (typeof syncPrefs === "function") syncPrefs();
  const u = g("tu_session", null);
  if (u) { const p = g("tu_profiles", {}); p[u.email] = PR; s("tu_profiles", p); }   // perfil de accesibilidad por empleado
}
function speak(txt) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt);
  u.lang = "es-PE";
  const v = speechSynthesis.getVoices().find((x) => /^es/i.test(x.lang));
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function haptic(bad) { if (PR.haptic && navigator.vibrate) navigator.vibrate(bad ? [80, 50, 80] : [60]); }
/* Conserva el foco del teclado cuando se vuelve a dibujar una lista (WCAG 2.4.3) */
function keepFocus(fn) {
  const a = document.activeElement, k = a && a.dataset && a.dataset.a ? { a: a.dataset.a, id: a.dataset.id } : null;
  fn();
  let el = k && (document.querySelector(`[data-a="${k.a}"][data-id="${k.id}"]`) || document.querySelector("[data-a]"));
  if (!el) { el = document.querySelector("#main h1,#main h2"); if (el) el.setAttribute("tabindex", "-1"); }
  if (el) el.focus();
}
const t = (k) => (D[PR.lang] || D.es)[k] || D.es[k] || k;
const $ = (x) => document.querySelector(x),
  $$ = (x) => [...document.querySelectorAll(x)];
const log = (e, d) => {
  (window.uxLog = window.uxLog || []).push({
    e,
    t: Math.round(performance.now()),
    ...d,
  });
  console.log("[UX]", e, d || "");
};
const getCart = () => g("tu_cart", []),
  setCart = (c) => s("tu_cart", c),
  cartCount = () => getCart().reduce((a, x) => a + x.q, 0);
const money = (n) => "S/ " + n.toFixed(2);

function toast(m, type, act) {
  let c = $("#toasts");
  if (!c) { c = document.createElement("div"); c.id = "toasts"; c.className = "toasts"; c.setAttribute("aria-live", "polite"); document.body.append(c); }
  const bad = type === "err", d = document.createElement("div");
  d.className = "toast" + (bad ? " err" : "");
  d.setAttribute("role", bad ? "alert" : "status");
  const sp = document.createElement("span"); sp.textContent = (bad ? "⚠ " : "✔ ") + m; d.append(sp);
  if (act) { const b = document.createElement("button"); b.className = "tbtn"; b.textContent = act.label; b.onclick = () => { act.fn(); d.remove(); }; d.append(b); }
  const x = document.createElement("button"); x.className = "tbtn"; x.textContent = "✕"; x.setAttribute("aria-label", t("close")); x.onclick = () => d.remove(); d.append(x);
  while (c.children.length >= 3) c.firstChild.remove();
  c.append(d);   // los avisos permanecen hasta que la persona los cierre (WCAG 2.2.1)
  haptic(bad); if (PR.voice) speak(m);
  return d;
}

/* Botón con feedback inmediato: se deshabilita y muestra spinner (evita clics duplicados) */
function run(btn, ms, cb) {
  const h = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML =
    '<span class="spinner" aria-hidden="true"></span><span>' +
    t("wait") +
    "</span>";
  setTimeout(() => {
    btn.disabled = false;
    btn.innerHTML = h;
    cb();
  }, ms);
}

/* ---------- validación en tiempo real ---------- */
const RULES = {
  name: (v) => v.length >= 2,
  dni: (v) => /^\d{8}$/.test(v),
  phone: (v) => /^9\d{8}$/.test(v),
  addr: (v) => v.length >= 5,
  email: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v),
  pw: (v) => v.length >= 8 && /\d/.test(v) && /[A-Za-z]/.test(v),
  match: (v, i) => v === $(i.dataset.match).value,
};
function check(i) {
  const f = i.closest(".field"),
    v = i.value.trim(),
    r = i.dataset.v;
  let ok = true,
    m = "";
  if (i.required && !v) {
    ok = false;
    m = "m_req";
  } else if (v && r && !RULES[r](v, i)) {
    ok = false;
    m = "m_" + r;
  }
  f.classList.toggle("ok", ok && !!v);
  f.classList.toggle("bad", !ok);
  f.querySelector(".st").textContent = !ok ? "✖" : v ? "✔" : "";
  f.querySelector(".msg").textContent = ok ? "" : t(m);
  i.setAttribute("aria-invalid", !ok);
  const mg = f.querySelector(".msg");
  if (!mg.id) mg.id = (i.id || "f") + "-msg";
  i.setAttribute("aria-describedby", mg.id);
  i.dataset.m = m;
  return ok;
}
function bindForm(f) {
  f.querySelectorAll(".field input").forEach((i) => {
    i.addEventListener("blur", () => check(i));
    i.addEventListener("input", () => {
      if (i.closest(".field").matches(".ok,.bad")) check(i);
    });
  });
}
function validate(f) {
  let first = null;
  f.querySelectorAll(".field input").forEach((i) => {
    if (!check(i) && !first) first = i;
  });
  if (first) first.focus();
  return !first;
}

/* ---------- cabecera / pie / preferencias ---------- */
function applyPrefs() {
  document.documentElement.lang = PR.lang;
  document.body.classList.toggle("hc", PR.hc);
  document.body.classList.toggle("big", PR.big);
}
function i18n() {
  $$("[data-i18n]").forEach((e) => (e.textContent = t(e.dataset.i18n)));
  $$("[data-i18n-al]").forEach((e) =>
    e.setAttribute("aria-label", t(e.dataset.i18nAl)),
  );
}
function headerHTML() {
  const u = g("tu_session", null);
  return `<a class="skip" href="#main">${t("skip")}</a>
<div class="topbar"><div class="wrap bar"><a class="toplink" href="index.html">← ${t("home")}</a>
<div class="tools" role="group" aria-label="Accesibilidad / Idioma">
<button id="btnLang" class="tool" lang="${PR.lang === "es" ? "qu" : "es"}" aria-pressed="${PR.lang === "qu"}" title="Runasimi / Español">${PR.lang === "es" ? "🌐 Runasimi (Quechua)" : "🌐 Español"}</button>
<button id="btnContrast" class="tool" aria-pressed="${PR.hc}">${t("contrast")}</button>
<button id="btnText" class="tool" aria-pressed="${PR.big}">${t("bigtext")}</button>
<button id="btnVoice" class="tool" aria-pressed="${PR.voice}">${t("voice")}</button><button id="btnHaptic" class="tool" aria-pressed="${PR.haptic}">${t("haptic")}</button></div></div></div>
<header class="head"><div class="wrap hrow">
<a href="index.html" class="logo" aria-label="TecnoUnidos S.A.">${LOGO_SRC ? `<img src="${LOGO_SRC}" alt="TecnoUnidos S.A." height="36">` : '<span aria-hidden="true">▣</span> Tecno<b>Unidos</b>'}</a>
<form class="search" role="search" action="index.html" method="get"><label for="q" class="sr">${t("search")}</label>
<input id="q" name="q" type="search" autocomplete="off" placeholder="${t("ph")}"><button type="submit">${t("search")}</button></form>
<nav class="acts" aria-label="Cuenta">${u ? `<a href="account.html">${t("hello")}, ${u.nombres.split(" ")[0]}</a>` : `<a href="login.html">${t("login")}</a><a href="register.html">${t("register")}</a>`}
${u ? `<a href="solicitudes.html">${t("s_title")}</a>` : ""}
<a href="ar.html">🥽 ${t("ar_nav")}</a>
<a href="cart.html">${t("cart")} <span class="count" aria-label="${cartCount()}">${cartCount()}</span></a></nav></div></header>`;
}
function paint() {
  const h = $("#siteHeader");
  if (h) h.innerHTML = headerHTML();
  const f = $("#siteFooter");
  if (f)
    f.innerHTML = `<footer class="foot"><div class="wrap">© 2026 TecnoUnidos S.A. · ${t("foot")}</div></footer>`;
  const set = (id, fn) => {
    const b = $(id);
    if (b) b.onclick = fn;
  };
  set("#btnLang", () => {
    PR.lang = PR.lang === "es" ? "qu" : "es";
    change("#btnLang");
  });
  set("#btnContrast", () => {
    PR.hc = !PR.hc;
    change("#btnContrast");
  });
  set("#btnText", () => {
    PR.big = !PR.big;
    change("#btnText");
  });
  set("#btnVoice", () => { PR.voice = !PR.voice; change("#btnVoice"); if (PR.voice) speak(t("voice")); });
  set("#btnHaptic", () => { PR.haptic = !PR.haptic; change("#btnHaptic"); haptic(false); });
  i18n();
}
function change(focus) {
  savePrefs();
  applyPrefs();
  paint();
  if (window._onLang) _onLang();
  const b = $(focus);
  if (b) b.focus();
  log("pref", PR);
}
function boot(onLang) {
  window._onLang = onLang;
  applyPrefs();
  paint();
  if (onLang) onLang();
}
