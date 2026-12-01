/* ar.js: visor 3D y realidad aumentada de repuestos (model-viewer). Accesible: teclado, texto alternativo y sin movimiento obligatorio. */
const M = "../assets/models/";
/* id = mismo id que el catálogo del portal; dims en cm */
const AR_PROD = [
  { id: 1, n: "Módulo Display LCD FHD 15.6 pulgadas para laptop", p: 259, ic: "🖥️", alt: "Pantalla de laptop", m: "display-lcd.glb", dims: "36 × 23 × 0,6 cm", d: "Panel plano de 15,6 pulgadas, delgado, con borde negro y pantalla azul, sobre una pequeña base de apoyo." },
  { id: 2, n: "Cargador adaptador de energía universal 65W AC", p: 89, ic: "🔌", alt: "Cargador", m: "cargador.glb", dims: "10 × 3 × 5 cm", d: "Bloque negro rectangular con etiqueta gris, dos clavijas doradas y un cable delgado." },
  { id: 3, n: "Unidad de almacenamiento disco estado sólido SSD 1TB NVMe", p: 319, ic: "💾", alt: "Disco SSD", m: "ssd.glb", dims: "10 × 0,7 × 7 cm", d: "Placa metálica plana y oscura con etiqueta azul y un conector dorado en un extremo." },
  { id: 4, n: "Cable de red estructurado Ethernet UTP Categoría 6", p: 25, ic: "🌐", alt: "Cable de red", m: "cable-red.glb", dims: "Ø 15 × 4 cm", d: "Cable azul enrollado en tres vueltas, con un conector metálico en cada extremo." },
  { id: 5, n: "Batería de repuesto para laptop 11.1V 5200mAh", p: 149, ic: "🔋", alt: "Batería", m: "bateria.glb", dims: "20 × 1,8 × 10 cm", d: "Bloque negro plano con etiqueta blanca y un terminal dorado en un lado." },
  { id: 6, n: "Teclado inalámbrico español con teclado numérico", p: 79, ic: "⌨️", alt: "Teclado", m: "teclado.glb", dims: "44 × 2 × 14 cm", d: "Base oscura alargada con cuatro filas de teclas claras." },
  { id: 7, n: "Mouse inalámbrico ergonómico 2.4GHz", p: 45, ic: "🖱️", alt: "Mouse", m: "mouse.glb", dims: "11 × 4 × 6,6 cm", d: "Cuerpo ovalado y oscuro con una rueda pequeña amarilla en la parte superior." },
  { id: 8, n: "Router WiFi 6 doble banda AX1800", p: 229, ic: "📡", alt: "Router WiFi", m: "router.glb", dims: "20 × 3 × 14 cm (con antenas, 13 cm de alto)", d: "Caja blanca baja con cuatro antenas negras verticales y tres luces azules al frente." },
  { id: 9, n: "Memoria RAM 16GB DDR4 SODIMM para laptop", p: 189, ic: "💽", alt: "Memoria RAM", m: "ram.glb", dims: "6,7 × 0,1 × 3 cm", d: "Placa verde muy delgada con cuatro chips negros y contactos dorados en el borde." },
];
const mv = $("#mv"), msg = $("#arMsg");
let cur = AR_PROD[0];
const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

function lista() {
  $("#arList").innerHTML = AR_PROD.map((x) => `<button class="btn ghost ar-item" data-id="${x.id}" aria-pressed="${x.id === cur.id}"><span aria-hidden="true">${x.ic}</span> ${x.n}</button>`).join("");
}
function mostrar(x, hablar) {
  cur = x;
  mv.setAttribute("src", M + x.m);
  mv.setAttribute("alt", `Modelo 3D: ${x.alt}. ${x.d}`);
  $("#arName").textContent = x.n;
  $("#arInfo").innerHTML = `<div><dt>${t("ar_dims")}</dt><dd>${x.dims}</dd></div><div><dt>${t("ar_price")}</dt><dd>S/ ${x.p.toFixed(2)}</dd></div><div class="wide"><dt>${t("ar_desc")}</dt><dd>${x.d}</dd></div>`;
  msg.textContent = "";
  lista();
  if (hablar && PR.voice) speak(`${x.n}. ${x.d} Medidas: ${x.dims}.`);
  log("ar_select", { id: x.id });
}
boot(() => mostrar(cur, false));

const q = Number(new URLSearchParams(location.search).get("p"));
if (q) { const x = AR_PROD.find((y) => y.id === q); if (x) mostrar(x, false); }

$("#arList").addEventListener("click", (e) => { const b = e.target.closest(".ar-item"); if (b) mostrar(AR_PROD.find((y) => y.id == b.dataset.id), true); });

/* Controles con botones: alternativa al arrastre del mouse o los dedos (teclado y lectores de pantalla) */
const orbita = () => { const o = mv.getCameraOrbit(); return { th: o.theta, ph: o.phi, r: o.radius }; };
const poner = (th, ph, r) => (mv.cameraOrbit = `${th}rad ${ph}rad ${r}m`);
$("#rotL").onclick = () => { const o = orbita(); poner(o.th - 0.5, o.ph, o.r); };
$("#rotR").onclick = () => { const o = orbita(); poner(o.th + 0.5, o.ph, o.r); };
$("#zIn").onclick = () => { const o = orbita(); poner(o.th, o.ph, o.r * 0.8); };
$("#zOut").onclick = () => { const o = orbita(); poner(o.th, o.ph, o.r * 1.25); };
$("#rst").onclick = () => { mv.cameraOrbit = "auto auto auto"; mv.resetTurntableRotation?.(); };
$("#auto").onclick = function () { const on = !mv.hasAttribute("auto-rotate"); on ? mv.setAttribute("auto-rotate", "") : mv.removeAttribute("auto-rotate"); this.setAttribute("aria-pressed", on); };
if (reducido) $("#auto").title = "Tu sistema pide reducir el movimiento: el giro automático está apagado.";

/* Realidad aumentada: Android (WebXR o Scene Viewer) o iPhone/iPad (Quick Look). Requiere HTTPS y un dispositivo compatible. */
$("#btnAR").onclick = () => {
  if (mv.canActivateAR) { mv.activateAR(); log("ar_open", { id: cur.id }); }
  else msg.textContent = "⚠ " + t("ar_noar");
};
mv.addEventListener("ar-status", (e) => { if (e.detail.status === "failed") msg.textContent = "⚠ " + t("ar_noar"); });
mv.addEventListener("error", () => { msg.textContent = "⚠ " + t(location.protocol === "file:" ? "ar_file" : "ar_err"); });
if (location.protocol === "file:") msg.textContent = "⚠ " + t("ar_file");

/* Agregar a la solicitud (misma estructura que el carrito del portal) */
$("#arAdd").onclick = () => {
  const c = getCart(), it = c.find((i) => i.id === cur.id);
  it ? it.q++ : c.push({ id: cur.id, n: cur.n, p: cur.p, ic: cur.ic, alt: cur.alt, q: 1 });
  setCart(c); paint(); toast(t("ar_added")); log("ar_add", { id: cur.id });
};
