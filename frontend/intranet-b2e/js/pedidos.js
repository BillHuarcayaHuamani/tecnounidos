/* pedidos.js: solicitudes de repuestos desde la API. Procesar descuenta stock de forma atómica en la base de datos. */
const cf = new URLSearchParams(location.search).get("c");   // filtro por cliente o área
const ESTADO = { pendiente: ["low", "⏳", "st_pend"], en_proceso: ["info", "⚙", "st_proc"], entregado: ["ok", "✔", "st_del"], cancelado: ["out", "✖", "st_cancelado"] };
const ordB = (e) => `<span class="bdg ${ESTADO[e][0]}">${ESTADO[e][1]} ${t(ESTADO[e][2])}</span>`;
const fecha = (iso) => new Date(iso).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
let abierta = null;

boot(async () => {
  const v = $("#fs").value;
  $("#fs").innerHTML = `<option value="">${t("o_all")}</option>` + Object.keys(ESTADO).map((k) => `<option value="${k}">${t(ESTADO[k][2])}</option>`).join("");
  $("#fs").value = v;
  await draw();
});

async function draw() {
  const f = $("#fs").value;
  let rows;
  try { rows = await api("/solicitudes?" + (f ? `estado=${f}&` : "") + (cf ? `area_id=${cf}` : "")); } catch (e) { toast(e.mensaje, "err"); return; }
  const fl = $("#filt");
  fl.hidden = !cf;
  if (cf) fl.innerHTML = `${t("o_filter")} <b>${rows[0]?.area || "#" + cf}</b> · <a href="pedidos.html">${t("o_clear")}</a>`;
  $("#count").textContent = String(rows.length);
  $("#tbl").innerHTML = `<table class="tbl stack"><caption class="sr">${t("o_title")}</caption><thead><tr><th scope="col">${t("h_id")}</th><th scope="col">${t("h_by")}</th><th scope="col">${t("h_area")}</th><th scope="col">${t("h_urg")}</th><th scope="col">${t("h_date")}</th><th scope="col" class="num">${t("h_total")}</th><th scope="col">${t("h_state")}</th><th scope="col">${t("h_act")}</th></tr></thead><tbody>${rows.map((o) => `<tr>
  <td data-label="${t("h_id")}">#${o.id}</td><td data-label="${t("h_by")}">${o.solicitante}</td><td data-label="${t("h_area")}">${o.area || "—"}</td><td data-label="${t("h_urg")}">${t("u_" + o.urgencia)}</td>
  <td data-label="${t("h_date")}">${fecha(o.creado_en)}</td><td class="num" data-label="${t("h_total")}">${money(o.total)}<br><small>${o.lineas} ${t("h_lines").toLowerCase()}</small></td><td data-label="${t("h_state")}">${ordB(o.estado)}</td>
  <td><button class="btn sm ghost" data-a="det" data-id="${o.id}">${t("o_detail")}</button>
  ${o.estado === "pendiente" ? `<button class="btn sm" data-a="proc" data-id="${o.id}">${t("o_proc")}</button>` : o.estado === "en_proceso" ? `<button class="btn sm ghost" data-a="done" data-id="${o.id}">${t("o_done")}</button>` : ""}</td></tr>`).join("")}</tbody></table>`;
  if (abierta) detalle(abierta, false);
}

async function detalle(id, enfocar = true) {
  abierta = id;
  try {
    const s = await api("/solicitudes/" + id), box = $("#det");
    box.hidden = false;
    box.innerHTML = `<h2 id="detH" tabindex="-1">${t("o_det_t")} #${s.id} · ${ordB(s.estado)}</h2>
      <p>${s.solicitante}${s.area ? " · " + s.area : ""} · ${t("h_urg")}: ${t("u_" + s.urgencia)}${s.justificacion ? " · " + s.justificacion.replace(/</g, "&lt;") : ""}</p>
      <div class="tw"><table class="tbl"><caption class="sr">${t("o_items")}</caption><thead><tr><th scope="col">${t("h_name")}</th><th scope="col" class="num">${t("h_stock")}</th><th scope="col" class="num">${t("h_total")}</th></tr></thead>
      <tbody>${s.items.map((i) => `<tr><td>${i.nombre}<br><small>${i.sku}</small></td><td class="num">${i.cantidad}</td><td class="num">${money(i.subtotal)}</td></tr>`).join("")}</tbody></table></div>`;
    if (enfocar) $("#detH").focus();
  } catch (e) { toast(e.mensaje, "err"); }
}

/* Redibuja la lista sin que el teclado o el lector de pantalla pierdan su lugar (WCAG 2.4.3) */
async function refrescar() {
  const id = document.activeElement?.dataset?.id;
  await draw();
  const el = document.querySelector(`[data-id="${id}"]`) || $("#main h1");
  if (el) { if (el.tagName === "H1") el.tabIndex = -1; el.focus(); }
}

$("#fs").onchange = draw;
$("#tbl").addEventListener("click", async (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b || b.disabled) return;
  const id = Number(b.dataset.id), a = b.dataset.a;
  if (a === "det") return detalle(id);
  await corriendo(b, async () => {
    try {
      await api(`/solicitudes/${id}/${a === "proc" ? "procesar" : "entregar"}`, { method: "POST" });
      toast(tpl(a === "proc" ? "o_ok" : "o_dn", { n: id }));
      log(a === "proc" ? "order_ok" : "order_done", { id });
    } catch (err) {
      log("order_fail", { id, codigo: err.codigo });
      if (err.accion?.tipo === "reponer_stock") toast(err.mensaje, "err", { label: t("o_rep"), fn: () => (location.href = "producto.html?sku=" + err.accion.sku) });
      else toast(err.mensaje, "err");
    }
  });
  await refrescar();
});
