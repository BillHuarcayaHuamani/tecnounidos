/* voz.js: comandos de voz para navegar (interfaz por voz). Pulsa el botón 🎙 o Alt+V y di, por ejemplo: «ir a inventario», «buscar disco», «alto contraste», «ayuda».
   Usa el reconocimiento de voz del navegador (Chrome o Edge). Se carga con <script src="voz.js" data-app="portal|intranet">. */
(() => {
  const app = document.currentScript.dataset.app;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\- ]/g, " ").replace(/\s+/g, " ").trim();
  const RUTAS = {
    portal: [[/\b(mis solicitudes|seguimiento)\b/, "solicitudes.html"], [/\b(solicitud|carrito)\b/, "cart.html"], [/\b(cuenta|perfil|mis datos)\b/, "account.html"], [/\b(iniciar sesion|login|ingresar)\b/, "login.html"], [/\bregistr/, "register.html"],
      [/\b(3d|ar|realidad aumentada)\b/, "ar.html"], [/\b(inicio|portal|tienda)\b/, "index.html"]],
    intranet: [[/\b(almacen|vr|realidad virtual|3d)\b/, "almacen-vr.html"], [/\b(nuevo producto|agregar producto)\b/, "producto.html"], [/\b(panel|dashboard)\b/, "dashboard.html"],
      [/\binventario\b/, "inventario.html"], [/\bclientes?\b/, "clientes.html"], [/\bpedidos?\b/, "pedidos.html"]],
  }[app] || [];
  const BUSCAR = app === "intranet" ? "inventario.html" : "index.html";
  const TOGGLES = [[/contraste/, "#btnContrast"], [/texto grande|letra grande/, "#btnText"], [/narracion|lectura en voz/, "#btnVoice"], [/vibracion/, "#btnHaptic"]];
  const AYUDA = app === "intranet" ? "«ir a inventario», «ir a pedidos», «ir a almacén 3D», «buscar disco», «ir a batería» (en el almacén 3D), «alto contraste», «texto grande», «quechua»"
    : "«ir a solicitud», «ir a mi cuenta», «ver en 3D», «buscar pantalla», «alto contraste», «texto grande», «narración», «quechua»";
  const aviso = (m, err) => (typeof toast === "function" ? toast(m, err ? "err" : undefined) : console.log(m));

  const css = document.createElement("style");
  css.textContent = `.vozbtn{position:fixed;left:1rem;bottom:1rem;z-index:60;width:58px;height:58px;border-radius:50%;border:3px solid #ffc72c;background:var(--blue,#0057b8);color:#fff;font-size:1.5rem;cursor:pointer}
  body.hc .vozbtn{color:#000}.vozbtn[aria-pressed=true]{background:var(--accent,#b54700);animation:vozp 1.2s infinite}.vozbtn:disabled{opacity:.45;cursor:not-allowed}
  @keyframes vozp{0%{box-shadow:0 0 0 0 #ffc72caa}100%{box-shadow:0 0 0 16px #ffc72c00}}@media(prefers-reduced-motion:reduce){.vozbtn[aria-pressed=true]{animation:none}}`;
  document.head.append(css);
  const btn = document.createElement("button");
  btn.className = "vozbtn";
  btn.setAttribute("aria-pressed", "false");
  btn.setAttribute("aria-label", "Comandos de voz. Pulsa y di, por ejemplo: ayuda. Atajo: Alt más V");
  btn.title = "Comandos de voz (Alt+V)";
  btn.innerHTML = '<span aria-hidden="true">🎙</span>';
  if (!SR) { btn.disabled = true; btn.title = "Comandos de voz no disponibles en este navegador (usa Chrome o Edge)."; }
  document.body.append(btn);

  function ejecutar(txt) {
    if (/^(ayuda|que puedo decir|comandos)/.test(txt)) return aviso("Puedes decir: " + AYUDA);
    if (window.onVozExtra && window.onVozExtra(txt)) return aviso("Entendí: " + txt);
    let m = /^(buscar|busca|encuentra|busco)\s+(.+)$/.exec(txt);
    if (m) { aviso("Buscando: " + m[2]); return setTimeout(() => (location.href = `${BUSCAR}?q=${encodeURIComponent(m[2])}`), 600); }
    if (/quechua|runasimi/.test(txt) && document.documentElement.lang !== "qu") return $btn("#btnLang", txt);
    if (/espanol|castellano/.test(txt) && document.documentElement.lang === "qu") return $btn("#btnLang", txt);
    for (const [re, sel] of TOGGLES) if (re.test(txt)) return $btn(sel, txt);
    if (/^(ir|ve|abre|abrir|llevame|muestrame|ver|mostrar)\b/.test(txt) || RUTAS.some(([re]) => re.test(txt))) {
      const r = RUTAS.find(([re]) => re.test(txt));
      if (r) { aviso("Abriendo: " + txt); return setTimeout(() => (location.href = r[1]), 600); }
    }
    aviso(`No entendí «${txt}». Di «ayuda» para ver los comandos.`, true);
  }
  function $btn(sel, txt) { const b = document.querySelector(sel); if (b) { b.click(); aviso("Entendí: " + txt); } else aviso("Ese comando no está en esta página.", true); }

  let rec = null;
  function escuchar() {
    if (!SR) return;
    if (rec) { rec.abort(); return; }
    const r = new SR(); rec = r; r.lang = "es-PE"; r.interimResults = false; r.maxAlternatives = 3;
    r.onstart = () => { btn.setAttribute("aria-pressed", "true"); aviso("🎙 Escuchando... di un comando"); };
    r.onresult = (e) => { const alts = [...e.results[0]].map((a) => norm(a.transcript)); ejecutar(alts[0]); };
    r.onerror = (e) => { if (e.error !== "aborted") aviso(e.error === "not-allowed" ? "No pudimos usar el micrófono. Permite el acceso en tu navegador." : e.error === "network" ? "El reconocimiento falló por la red del navegador. Prueba con Chrome o Edge." : "No te escuchamos bien. Intenta nuevamente.", true); };
    r.onend = () => { btn.setAttribute("aria-pressed", "false"); if (rec === r) rec = null; };
    r.start();
  }
  btn.onclick = escuchar;
  document.addEventListener("keydown", (e) => { if (e.altKey && e.key.toLowerCase() === "v") { e.preventDefault(); escuchar(); } });
})();
