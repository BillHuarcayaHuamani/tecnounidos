const P = [
  {
    id: 1,
    cat: "repuestos",
    ic: "🖥️",
    alt: "Pantalla de laptop",
    n: "Módulo Display LCD FHD 15.6 pulgadas para laptop",
    p: 259,
    o: null,
    k: "pantalla display lcd monitor laptop repuesto",
  },
  {
    id: 2,
    cat: "repuestos",
    ic: "🔌",
    alt: "Cargador",
    n: "Cargador adaptador de energía universal 65W AC",
    p: 89,
    o: 109,
    k: "cargador adaptador energía corriente cable laptop",
  },
  {
    id: 3,
    cat: "almacenamiento",
    ic: "💾",
    alt: "Disco SSD",
    n: "Unidad de almacenamiento disco estado sólido SSD 1TB NVMe",
    p: 319,
    o: 399,
    k: "disco ssd rápido guardar archivos memoria almacenamiento",
  },
  {
    id: 4,
    cat: "redes",
    ic: "🌐",
    alt: "Cable de red",
    n: "Cable de red estructurado Ethernet UTP Categoría 6",
    p: 25,
    o: null,
    k: "cable internet red ethernet conexión",
  },
  {
    id: 5,
    cat: "repuestos",
    ic: "🔋",
    alt: "Batería",
    n: "Batería de repuesto para laptop 11.1V 5200mAh",
    p: 149,
    o: null,
    k: "batería pila carga laptop repuesto",
  },
  {
    id: 6,
    cat: "perifericos",
    ic: "⌨️",
    alt: "Teclado",
    n: "Teclado inalámbrico español con teclado numérico",
    p: 79,
    o: 99,
    k: "teclado escribir inalámbrico computadora",
  },
  {
    id: 7,
    cat: "perifericos",
    ic: "🖱️",
    alt: "Mouse",
    n: "Mouse inalámbrico ergonómico 2.4GHz",
    p: 45,
    o: null,
    k: "mouse ratón inalámbrico computadora",
  },
  {
    id: 8,
    cat: "redes",
    ic: "📡",
    alt: "Router WiFi",
    n: "Router WiFi 6 doble banda AX1800",
    p: 229,
    o: 289,
    k: "router wifi internet inalámbrico señal módem",
  },
  {
    id: 9,
    cat: "almacenamiento",
    ic: "💽",
    alt: "Memoria RAM",
    n: "Memoria RAM 16GB DDR4 SODIMM para laptop",
    p: 189,
    o: null,
    k: "memoria ram laptop computadora rápido",
  },
];
const T = {
  es: {
    skip: "Saltar al contenido principal",
    shipping: "Atención de solicitudes internas en 24 horas",
    contrast: "Alto contraste",
    bigtext: "Texto grande",
    ph: "Busca por descripción, modelo o lenguaje cotidiano...",
    search: "Buscar",
    account: "Mi cuenta",
    login: "Iniciar sesión",
    cart: "Solicitud",
    c_all: "Todo",
    c_rep: "Repuestos",
    c_sto: "Almacenamiento",
    c_net: "Cables y redes",
    c_per: "Periféricos",
    h1: "Encuentra tu repuesto como lo nombras",
    sub: "Escribe “pantalla para laptop de oficina” y te mostramos el producto correcto.",
    popular: "Repuestos más solicitados",
    calc: "Calculando similitud de coseno...",
    b1: "Búsqueda inteligente",
    b1d: "Entiende lenguaje cotidiano.",
    b2: "Compra sin errores",
    b2d: "Validación y mensajes claros.",
    b3: "Accesible para todos",
    b3d: "Contraste, teclado y lectores de pantalla.",
    proto: "Prototipo académico – Interacción Hombre Máquina",
    add: "Agregar a la solicitud",
    wait: "Procesando...",
    s_title: "Mis solicitudes",
    ar_nav:"Ver en 3D / AR",ar_card:"Ver en 3D / AR",
    voice: "Narración", haptic: "Vibración", close: "Cerrar aviso", speak: "Escuchar", listening: "Escuchando... habla ahora", micoff: "Dictado no disponible en este navegador (usa Chrome o Edge).", micnet: "El dictado falló por la red del navegador. Prueba con Chrome o Edge, o escribe con el teclado.", micdeny: "No pudimos usar el micrófono. Permite el acceso en tu navegador.", micfail: "No te escuchamos bien. Intenta nuevamente.",
    ok: "¡Producto agregado a la solicitud!",
    fail: "No pudimos agregar el producto. Revisa tu conexión e intenta nuevamente.",
    empty: "Escribe qué necesitas, por ejemplo “disco rápido”.",
    res: "resultados para",
    none: "No encontramos coincidencias. Prueba con otras palabras, como “cargador” o “cable”.",
    best: "Mejor coincidencia",
    sim: "Similitud",
  },
  qu: {
    skip: "Kay ukhuman riy",
    shipping: "Ukhu mañaykuna 24 ura ukhupi",
    contrast: "Aswan k'anchay",
    bigtext: "Hatun qillqa",
    ph: "Maskay ima munasqaykita: “laptop-paq pantalla”...",
    search: "Maskay",
    account: "Ñuqap cuentayqa",
    login: "Yaykuy",
    cart: "Q'ipi",
    c_all: "Llapan",
    c_rep: "Repuestokuna",
    c_sto: "Waqaychana",
    c_net: "Cablekuna, redkuna",
    c_per: "Yanapakuqkuna",
    h1: "Munasqayki repuestota rimasqaykiwan tariy",
    sub: "“Oficina laptop-paq pantalla” nispa qillqay, allin rantikuyta rikuchisqayki.",
    popular: "Aswan rantisqa kaqkuna",
    calc: "Tupuchkani...",
    b1: "Yuyaysapa maskay",
    b1d: "Sapa p'unchaw rimayta hap'in.",
    b2: "Mana pantaspa rantiy",
    b2d: "Allinchasqa, sut'i willakuykuna.",
    b3: "Llapa runapaq",
    b3d: "K'anchay, teclado, ñawiyuq mana kaqkunapaq.",
    proto: "Yachay ruwana – Runa Makina Tinkuy",
    add: "Q'ipiman churay",
    wait: "Ruwashan...",
    s_title: "Mañaykuna",
    ar_nav:"3D / AR qhaway",ar_card:"3D / AR qhaway",
    voice: "Rimachiy", haptic: "Kuyuchiy", close: "Willayta wisq'ay", speak: "Uyariy", listening: "Uyarichkani... rimay", micoff: "Kay navegadorpi rimayqa mana kanchu (Chrome icha Edge).", micnet: "Rimayqa mana atirqanchu. Chrome icha Edgewan ruway.", micdeny: "Micrófonota mana llamk'achiyta atirqanchu.", micfail: "Mana allintachu uyarirqayki.",
    ok: "¡Allinmi! Q'ipiman churasqa.",
    fail: "Mana atirqanchu. Internetniykita qhaway, huk kutitaq ruway.",
    empty: "Ima munasqaykita qillqay, kay hina: “disco”.",
    res: "tarisqa:",
    none: "Mana tarirqanchu. Huk simikunawan ruway: “cargador”, “cable”.",
    best: "Aswan tupaq",
    sim: "Tupay",
  },
};
let L = "es",
  cat = "all",
  last = null,
  cart = 0,
  busy = false;
const PRF = () => {
  try {
    const u = JSON.parse(localStorage.getItem("tu_session")), p = JSON.parse(localStorage.getItem("tu_profiles")) || {};
    return Object.assign({ voice: false, haptic: true }, JSON.parse(localStorage.getItem("tu_prefs")) || {}, (u && p[u.email]) || {});
  } catch (e) {
    return {};
  }
};
const V = { voice: false, haptic: true };
const savePr = () => {
  const pr = { lang: L, hc: document.body.classList.contains("hc"), big: document.body.classList.contains("big"), voice: V.voice, haptic: V.haptic };
  localStorage.setItem("tu_prefs", JSON.stringify(pr));
  if (typeof syncPrefs === "function") syncPrefs();
  try { const u = JSON.parse(localStorage.getItem("tu_session")); if (u) { const p = JSON.parse(localStorage.getItem("tu_profiles")) || {}; p[u.email] = pr; localStorage.setItem("tu_profiles", JSON.stringify(p)); } } catch (e) {}
};
function speak(txt) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt); u.lang = "es-PE";
  const v = speechSynthesis.getVoices().find((x) => /^es/i.test(x.lang)); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
const haptic = (bad) => { if (V.haptic && navigator.vibrate) navigator.vibrate(bad ? [80, 50, 80] : [60]); };
const getC = () => {
  try {
    return JSON.parse(localStorage.getItem("tu_cart")) || [];
  } catch (e) {
    return [];
  }
};
cart = getC().reduce((x, i) => x + i.q, 0);
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const t = (k) => T[L][k];
const log = (e, d = {}) => {
  (window.uxLog = window.uxLog || []).push({
    e,
    t: Math.round(performance.now()),
    ...d,
  });
  console.log("[UX]", e, d);
};

// --- Búsqueda semántica: TF-IDF + similitud coseno (misma lógica del script Python) ---
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
const SYN = {
  pantalla: "display lcd monitor",
  disco: "ssd almacenamiento",
  rapido: "ssd nvme",
  internet: "red ethernet wifi",
  cable: "ethernet utp",
  repuesto: "repuesto",
  oficina: "laptop",
  guardar: "almacenamiento",
  archivos: "almacenamiento",
  corriente: "energia cargador",
};
const docs = P.map((p) => norm(p.n + " " + p.k));
const vocab = [...new Set(docs.flat())];
const idf = (w) =>
  Math.log((1 + docs.length) / (1 + docs.filter((d) => d.includes(w)).length)) +
  1;
const vec = (ws) => vocab.map((w) => ws.filter((x) => x === w).length * idf(w));
const cos = (a, b) => {
  let d = 0,
    x = 0,
    y = 0;
  a.forEach((v, i) => {
    d += v * b[i];
    x += v * v;
    y += b[i] * b[i];
  });
  return x && y ? d / Math.sqrt(x * y) : 0;
};
function rank(q) {
  let w = norm(q);
  w = w.concat(...w.map((x) => norm(SYN[x] || "")));
  const qv = vec(w);
  return P.map((p, i) => ({ p, s: cos(qv, vec(docs[i])) }))
    .filter((r) => r.s > 0.05)
    .sort((a, b) => b.s - a.s);
}

// --- Render ---
function render(list, withScore) {
  const g = $("#grid");
  g.innerHTML = "";
  list
    .filter((r) => cat === "all" || r.p.cat === cat)
    .forEach((r, i) => {
      const p = r.p;
      const c = document.createElement("article");
      c.className = "card" + (withScore && i === 0 ? " best" : "");
      c.innerHTML = `<div class="img" role="img" aria-label="${p.alt}">${p.ic}</div>
  ${withScore ? `<span class="match">${i === 0 ? t("best") + " · " : ""}${t("sim")}: ${r.s.toFixed(4)}</span>` : ""}
  ${p.o ? `<span class="off">-${Math.round((1 - p.p / p.o) * 100)}% OFF</span>` : ""}
  <h3>${p.n}</h3><div class="price">S/ ${p.p.toFixed(2)} ${p.o ? `<s><span class="sr">Antes </span>S/ ${p.o.toFixed(2)}</s>` : ""}</div>
  <button type="button" class="btn ghost sm spk" data-say="${p.n}. Precio ${p.p.toFixed(2)} soles" aria-label="${t("speak")}: ${p.n}"><span aria-hidden="true">🔊</span> ${t("speak")}</button>
  <a class="btn ghost sm" href="ar.html?p=${p.id}"><span aria-hidden="true">🥽</span> ${t("ar_card")}</a>
  <button class="add" data-id="${p.id}"><span>${t("add")}</span></button>`;
      g.append(c);
    });
}
const all = () => P.map((p) => ({ p, s: 0 }));
function toast(m, err) {
  const d = document.createElement("div");
  d.className = "toast" + (err ? " err" : "");
  d.setAttribute("role", err ? "alert" : "status");
  const sp = document.createElement("span"); sp.textContent = (err ? "⚠ " : "✔ ") + m; d.append(sp);
  const x = document.createElement("button"); x.className = "tbtn"; x.textContent = "✕"; x.setAttribute("aria-label", t("close")); x.onclick = () => d.remove(); d.append(x);
  const c = $("#toasts"); while (c.children.length >= 3) c.firstChild.remove();
  c.append(d);   // permanece hasta que la persona lo cierre (WCAG 2.2.1)
  haptic(err); if (V.voice) speak(m);
}

// --- Buscar con feedback inmediato ---
$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = $("#q").value.trim(),
    st = $("#status");
  if (!q) {
    st.className = "status err";
    st.textContent = "⚠ " + t("empty");
    $("#q").focus();
    return;
  }
  if (busy) return;
  busy = true;
  last = q;
  st.className = "status";
  st.textContent = "";
  const b = $("#btnSearch");
  b.disabled = true;
  b.textContent = t("wait");
  $("#spin").hidden = false;
  $("#grid").innerHTML = "";
  log("search", { q });
  (async () => {
    let r;
    if (tuToken()) {
      try {   // con sesión: búsqueda semántica en el servidor
        const res = await api("/busqueda?q=" + encodeURIComponent(q));
        r = res.items.map((it) => ({ p: P.find((x) => x.id === Number(it.sku.slice(3))), s: it.similitud })).filter((x) => x.p);
      } catch (e) { r = null; }
    }
    if (!r) { await new Promise((ok) => setTimeout(ok, 500)); r = rank(q); }  // sin sesión o sin conexión: búsqueda local de demostración
    $("#spin").hidden = true;
    b.disabled = false;
    b.textContent = t("search");
    busy = false;
    if (!r.length) {
      st.className = "status err";
      st.textContent = "⚠ " + t("none");
    } else {
      st.textContent = `${r.length} ${t("res")} “${q}”`;
      render(r, true);
    }
  })();
});
$$("[data-try]").forEach(
  (b) =>
    (b.onclick = () => {
      $("#q").value = b.dataset.try;
      $("#searchForm").requestSubmit();
    }),
);
$$("[data-cat]").forEach(
  (b) =>
    (b.onclick = () => {
      cat = b.dataset.cat;
      $$("[data-cat]").forEach((x) => x.classList.toggle("on", x === b));
      log("category", { cat });
      last ? $("#searchForm").requestSubmit() : render(all());
    }),
);

// --- Solicitar pedido: spinner + botón deshabilitado (evita duplicados) ---
$("#grid").addEventListener("click", (e) => {
  const b = e.target.closest(".add");
  if (!b || b.disabled) return;
  b.disabled = true;
  b.innerHTML = `<span class="spinner" aria-hidden="true"></span><span>${t("wait")}</span>`;
  log("order_click", { id: b.dataset.id });
  setTimeout(() => {
    const fail = Math.random() < 0.15;
    b.disabled = false;
    b.innerHTML = `<span>${t("add")}</span>`;
    if (fail) {
      toast(t("fail"), true);
      log("order_error");
    } else {
      {
        const p = P.find((x) => x.id == b.dataset.id),
          c = getC(),
          it = c.find((x) => x.id == p.id);
        it
          ? it.q++
          : c.push({ id: p.id, n: p.n, p: p.p, ic: p.ic, alt: p.alt, q: 1 });
        localStorage.setItem("tu_cart", JSON.stringify(c));
        cart = c.reduce((x, i) => x + i.q, 0);
        $("#cartCount").textContent = cart;
        toast(t("ok"));
      }
      log("order_ok");
    }
  }, 1200);
});

// --- Idioma, contraste, texto ---
function setLang(l) {
  L = l;
  document.documentElement.lang = l;
  $$("[data-i18n]").forEach((e) => (e.textContent = t(e.dataset.i18n)));
  $$("[data-i18n-ph]").forEach((e) => (e.placeholder = t(e.dataset.i18nPh)));
  const bl = $("#btnLang");
  bl.textContent = l === "es" ? "🌐 Runasimi (Quechua)" : "🌐 Español";
  bl.lang = l === "es" ? "qu" : "es";
  bl.setAttribute("aria-pressed", l === "qu");
  last ? $("#searchForm").requestSubmit() : render(all());
  log("lang", { l });
  savePr();
}
$("#btnLang").onclick = () => setLang(L === "es" ? "qu" : "es");
const tog = (id, cls) =>
  ($(id).onclick = function () {
    const on = document.body.classList.toggle(cls);
    this.setAttribute("aria-pressed", on);
    log(cls, { on });
    savePr();
  });
tog("#btnContrast", "hc");
tog("#btnText", "big");
render(all());
$("#cartCount").textContent = cart;
const pr = PRF();
["hc", "big"].forEach((c) => {
  if (pr[c]) {
    document.body.classList.add(c);
    $(c === "hc" ? "#btnContrast" : "#btnText").setAttribute(
      "aria-pressed",
      "true",
    );
  }
});
if (pr.lang === "qu") setLang("qu");
const qp = new URLSearchParams(location.search).get("q");
if (qp) {
  $("#q").value = qp;
  $("#searchForm").requestSubmit();
}

// --- Narración, vibración, perfil del empleado y dictado en la barra de búsqueda ---
$("#grid").addEventListener("click", (e) => { const b = e.target.closest(".spk"); if (b) speak(b.dataset.say); });
Object.assign(V, { voice: !!pr.voice, haptic: pr.haptic !== false });
const tv = (id, k, fn) => { const b = $(id); b.setAttribute("aria-pressed", V[k]); b.onclick = () => { V[k] = !V[k]; b.setAttribute("aria-pressed", V[k]); savePr(); if (fn) fn(); }; };
tv("#btnVoice", "voice", () => V.voice && speak(t("voice")));
tv("#btnHaptic", "haptic", () => haptic(false));
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null; const mic = $("#micQ");
if (!SR) { mic.disabled = true; mic.title = t("micoff"); }
mic.onclick = () => {
  if (rec) { rec.abort(); return; }
  const r = new SR(), st = $("#status"); rec = r; r.lang = "es-PE"; r.interimResults = true;
  r.onstart = () => { mic.setAttribute("aria-pressed", "true"); st.textContent = "🎙 " + t("listening"); log("dictate_start", { f: "q" }); };
  r.onresult = (ev) => { $("#q").value = [...ev.results].map((x) => x[0].transcript).join(" "); };
  r.onerror = (ev) => { if (ev.error !== "aborted") st.textContent = "⚠ " + t(ev.error === "network" ? "micnet" : ev.error === "not-allowed" ? "micdeny" : "micfail"); };
  r.onend = () => { mic.setAttribute("aria-pressed", "false"); if (rec === r) rec = null; if ($("#q").value.trim() && !st.textContent.startsWith("⚠")) { st.textContent = ""; $("#searchForm").requestSubmit(); } };
  r.start();
};
if (tuToken()) $("#lnkSol").hidden = false;
