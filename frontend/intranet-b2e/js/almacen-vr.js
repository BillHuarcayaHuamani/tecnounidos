/* almacen-vr.js: almacén virtual 3D con A-Frame. La ubicación de cada producto (A-01-02 = pasillo A, módulo 01, nivel 02) define su lugar en los estantes.
   Los estados se distinguen por color, forma (caja llena o contorno) y texto, no solo por color. */
const NIVELES = 5, ALTO_NIVEL = 0.7;
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const FILAS = ["A", "B", "C", "D"];
const posDe = (loc) => {
  const m = /^([A-D])-(\d{2})-(\d{2})$/.exec(loc || "");
  if (!m) return null;
  const f = FILAS.indexOf(m[1]), mod = +m[2], niv = Math.min(+m[3], NIVELES);
  return { f, x: (mod - 1) * 2.2 - 3.3, y: 0.3 + (niv - 1) * ALTO_NIVEL + 0.23, z: -6 * f - 4 };
};
const estado = (p) => (p.state === "dis" ? "DESCONTINUADO" : p.stock <= 0 ? "SIN STOCK" : p.stock <= p.min ? "STOCK BAJO" : "DISPONIBLE");
const color = (p) => (p.state === "dis" ? "#718096" : p.stock <= 0 || p.stock <= p.min ? "#B54700" : "#0057B8");

let prods = [], escena, rig, cam, sel = null;

async function construir() {
  prods = (await cargarProductos()).map((p) => ({ ...p, pos: posDe(p.loc) })).filter((p) => p.pos);
  let h = "";
  FILAS.forEach((L, f) => {
    const z = -6 * f - 4;
    [-4.4, -2.2, 0, 2.2, 4.4].forEach((x) => (h += `<a-box position="${x} 1.9 ${z}" width="0.08" height="3.8" depth="0.8" color="#4a5568"></a-box>`));
    for (let n = 0; n < NIVELES; n++) h += `<a-box position="0 ${0.3 + n * ALTO_NIVEL} ${z}" width="9" height="0.06" depth="0.8" color="#a0aec0"></a-box>`;
    h += `<a-text value="PASILLO ${L}" position="0 4.2 ${z}" align="center" width="10" color="#16212e"></a-text>`;
  });
  prods.forEach((p) => {
    const { x, y, z } = p.pos, vacio = p.stock <= 0 && p.state !== "dis";
    h += `<a-box class="sel" data-sku="${p.sku}" position="${x} ${y} ${z + 0.1}" width="0.7" height="0.4" depth="0.5"
      material="color: ${color(p)}; wireframe: ${vacio}; opacity: ${p.state === "dis" ? 0.6 : 1}; transparent: true"></a-box>
      <a-text value="${p.sku}\n${p.stock} uds\n${estado(p)}" align="center" position="${x} ${y} ${z + 0.37}" width="1.6" color="${vacio ? "#16212e" : "#ffffff"}"></a-text>`;
  });
  $("#mundo").innerHTML = h;
  $$("#mundo .sel").forEach((el) => {
    el.addEventListener("click", () => seleccionar(el.dataset.sku));
    el.addEventListener("mouseenter", () => ($("#hudT").setAttribute("value", `${el.dataset.sku} · ${estado(prods.find((p) => p.sku === el.dataset.sku))}`)));
  });
  lista();
}

function lista() {
  $("#vrList").innerHTML = prods.map((p) => `<button class="btn ghost sm block" style="justify-content:flex-start;text-align:left;margin-bottom:.4rem" data-sku="${p.sku}" aria-pressed="${sel === p.sku}">
    ${estadoIcono(p)} <span><b>${p.loc}</b> · ${p.sku}<br><small>${p.name}</small></span></button>`).join("");
}
const estadoIcono = (p) => (p.state === "dis" ? "◌" : p.stock <= 0 ? "✖" : p.stock <= p.min ? "⚠" : "✔");

function seleccionar(sku, mover) {
  const p = prods.find((x) => x.sku === sku);
  if (!p) return;
  $$("#mundo .sel").forEach((el) => el.setAttribute("scale", el.dataset.sku === sku ? "1.2 1.2 1.2" : "1 1 1"));
  sel = sku;
  const txt = `${p.name}. Ubicación ${p.loc}: pasillo ${p.loc[0]}, módulo ${p.loc.slice(2, 4)}, nivel ${p.loc.slice(5)}. Stock: ${p.stock} unidades (mínimo ${p.min}). Estado: ${estado(p)}.`;
  $("#vrInfo").innerHTML = `<b>${p.sku}</b> ${estadoIcono(p)}<br>${txt}<br><a href="producto.html?sku=${p.sku}">${t("i_edit")}</a>`;
  $("#hudT").setAttribute("value", `${p.loc} · ${p.stock} uds · ${estado(p)}`);
  if (mover) {
    rig.setAttribute("position", `${p.pos.x} 0 ${p.pos.z + 2.4}`);
    cam.setAttribute("position", "0 1.6 0");
    try { const lc = cam.components["look-controls"]; lc.yawObject.rotation.y = 0; lc.pitchObject.rotation.x = 0; } catch (e) { /* sin A-Frame */ }
  }
  if (PR.voice) speak(txt);
  lista();
  log("vr_select", { sku });
}

boot(async () => { if (!window.AFRAME) { $("#vrMsg").textContent = "⚠ " + t("v_noaframe"); } if (!prods.length || !$("#mundo").children.length) { escena = $("a-scene"); rig = $("#rig"); cam = $("#cam"); await construir(); } else lista(); });

$("#vrList").addEventListener("click", (e) => { const b = e.target.closest("button[data-sku]"); if (b) seleccionar(b.dataset.sku, true); });

/* Modo VR: visor con WebXR (Quest, etc.) o estéreo en celular; si no hay visor se sigue en pantalla */
const msg = $("#vrMsg");
navigator.xr?.isSessionSupported?.("immersive-vr").then((ok) => (msg.textContent = ok ? "✔ " + t("v_ok") : "ℹ " + t("v_none"))).catch(() => (msg.textContent = "ℹ " + t("v_none")));
if (!navigator.xr) msg.textContent = "ℹ " + t("v_none");
$("#btnVR").onclick = async () => {
  try { await escena.enterVR(); log("vr_enter"); } catch (e) { msg.textContent = "⚠ " + t("v_none"); }
};

/* Comandos de voz: «ir a batería», «ir a A-01-02» (los demás comandos los atiende voz.js) */
window.onVozExtra = (txt) => {
  const m = /^(ir|ve|llevame|muestrame|ubica|donde esta)\s*(a|al|a la)?\s*(.+)$/.exec(txt);
  if (!m) return false;
  const q = m[3], lc = /\b([a-d])\s?-?\s?0?(\d)\s?-?\s?0?(\d)\b/.exec(q);
  let p;
  if (lc) { const code = `${lc[1].toUpperCase()}-0${lc[2]}-0${lc[3]}`; p = prods.find((x) => x.loc === code); }
  if (!p) { const w = q.split(" ").filter((x) => x.length > 3); p = prods.find((x) => w.some((k) => norm(x.name).includes(k))); }
  if (!p) return false;
  seleccionar(p.sku, true);
  return true;
};
