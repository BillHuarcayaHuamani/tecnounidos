/* solicitudes.js: «Mis solicitudes», seguimiento del estado de cada solicitud (datos reales desde la API) */
if (!tuToken()) location.href = "login.html?next=solicitudes.html";
let lista = [], abierta = null;
const ICONO = { pendiente: "⏳", en_proceso: "⚙", entregado: "✔", cancelado: "✖" };
const CLASE = { pendiente: "low", en_proceso: "info", entregado: "ok", cancelado: "out" };
const badge = (e) => `<span class="bdg ${CLASE[e]}">${ICONO[e]} ${t("st_" + e)}</span>`;
const fecha = (iso) => new Date(iso).toLocaleDateString(tuLang() === "qu" ? "es-PE" : "es-PE", { day: "2-digit", month: "short", year: "numeric" });

boot(cargar);

async function cargar() {
  try { lista = await api("/solicitudes/mias"); } catch (e) { toast(e.mensaje, "err"); lista = []; }
  dibujar();
  if (abierta) detalle(abierta, false);
}

function dibujar() {
  $("#solList").innerHTML = lista.length
    ? `<div class="tw"><table class="tbl"><caption class="sr">${t("s_title")}</caption><thead><tr><th scope="col">${t("s_num")}</th><th scope="col">${t("s_date")}</th><th scope="col">${t("s_urg")}</th><th scope="col">${t("s_state")}</th><th scope="col">${t("s_total")}</th><th scope="col"></th></tr></thead><tbody>${lista.map((s) => `<tr>
      <td>#${s.id}</td><td>${fecha(s.creado_en)}</td><td>${t("u_" + s.urgencia)}</td><td>${badge(s.estado)}</td><td>${money(s.total)}</td>
      <td><button class="btn ghost sm" data-ver="${s.id}">${t("s_view")}</button></td></tr>`).join("")}</tbody></table></div>`
    : `<div class="panel empty"><div class="big" aria-hidden="true">📋</div><h2>${t("s_none")}</h2><a class="btn" href="index.html">${t("c_see")}</a></div>`;
}

async function detalle(id, enfocar = true) {
  abierta = id;
  try {
    const s = await api("/solicitudes/" + id);
    const box = $("#solDet");
    box.hidden = false;
    box.innerHTML = `<h2 id="solH" tabindex="-1">#${s.id} · ${badge(s.estado)}</h2>
      <p>${t("s_date")}: ${fecha(s.creado_en)} · ${t("s_urg")}: ${t("u_" + s.urgencia)}${s.justificacion ? " · " + s.justificacion.replace(/</g, "&lt;") : ""}</p>
      <div class="tw"><table class="tbl"><caption>${t("s_items")}</caption><thead><tr><th scope="col">${t("h_name")}</th><th scope="col">${t("s_cant")}</th><th scope="col">${t("s_total")}</th></tr></thead>
      <tbody>${s.items.map((i) => `<tr><td>${i.nombre}<br><small>${i.sku}</small></td><td>${i.cantidad}</td><td>${money(i.subtotal)}</td></tr>`).join("")}</tbody>
      <tfoot><tr><th scope="row" colspan="2">${t("c_tot")}</th><td><b>${money(s.total)}</b></td></tr></tfoot></table></div>
      ${s.estado === "pendiente" ? `<p><button class="btn ghost" data-cancel="${s.id}">${t("s_cancel")}</button></p>` : ""}`;
    if (enfocar) $("#solH").focus();
  } catch (e) { toast(e.mensaje, "err"); }
}

document.addEventListener("click", async (e) => {
  const v = e.target.closest("[data-ver]"), c = e.target.closest("[data-cancel]");
  if (v) detalle(Number(v.dataset.ver));
  if (c) {
    await corriendo(c, async () => {
      try { await api(`/solicitudes/${c.dataset.cancel}/cancelar`, { method: "POST" }); toast(t("s_cancelled")); await cargar(); }
      catch (err) { toast(err.mensaje, "err"); }
    });
  }
});
