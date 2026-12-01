/* dashboard.js: indicadores, stock por categoría, alertas de reposición y solicitudes recientes (datos de la API) */
const ESTADO = { pendiente: ["low", "⏳", "st_pend"], en_proceso: ["info", "⚙", "st_proc"], entregado: ["ok", "✔", "st_del"], cancelado: ["out", "✖", "st_cancelado"] };
const ordB = (e) => `<span class="bdg ${ESTADO[e][0]}">${ESTADO[e][1]} ${t(ESTADO[e][2])}</span>`;
const fecha = (iso) => new Date(iso).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
boot(draw);

async function draw() {
  let d;
  try { d = await api("/dashboard/resumen"); } catch (e) { toast(e.mensaje, "err"); return; }
  const k = d.indicadores;
  $("#kpis").innerHTML = [["k_prod", k.productos_activos, ""], ["k_low", k.por_reponer, "warn"], ["k_pend", k.pendientes, ""], ["k_cli", k.clientes_areas, ""]]
    .map((c) => `<div class="kpi ${c[2]}"><b>${c[1]}</b><span>${t(c[0])}</span></div>`).join("");
  const mx = Math.max(...d.stock_por_categoria.map((c) => c.unidades), 1);
  $("#bars").innerHTML = d.stock_por_categoria.map((c) => `<div class="bar"><span>${t("cat_" + c.codigo)}</span><div class="track" aria-hidden="true"><i style="width:${(c.unidades / mx) * 100}%"></i></div><b>${c.unidades}</b></div>`).join("");
  $("#alerts").innerHTML = d.por_reponer.length
    ? `<table class="tbl"><caption class="sr">${t("d_alert")}</caption><thead><tr><th scope="col">${t("h_name")}</th><th scope="col" class="num">${t("h_stock")}</th><th scope="col"></th></tr></thead><tbody>${d.por_reponer.map((p) => `<tr><td>${p.nombre}<br><small>${p.sku}</small></td><td class="num">${p.stock} / ${p.stock_minimo}<br>${stockB({ stock: p.stock, min: p.stock_minimo })}</td><td><a class="btn sm ghost" href="producto.html?sku=${p.sku}">${t("i_edit")}</a></td></tr>`).join("")}</tbody></table>`
    : `<p>✔ ${t("d_ok")}</p>`;
  $("#recent").innerHTML = `<table class="tbl stack"><caption class="sr">${t("d_recent")}</caption><thead><tr><th scope="col">${t("h_id")}</th><th scope="col">${t("h_by")}</th><th scope="col">${t("h_date")}</th><th scope="col" class="num">${t("h_total")}</th><th scope="col">${t("h_state")}</th></tr></thead><tbody>${d.solicitudes_recientes.map((o) => `<tr><td data-label="${t("h_id")}">#${o.id}</td><td data-label="${t("h_by")}">${o.solicitante}</td><td data-label="${t("h_date")}">${fecha(o.creado_en)}</td><td class="num" data-label="${t("h_total")}">${money(o.total)}</td><td data-label="${t("h_state")}">${ordB(o.estado)}</td></tr>`).join("")}</tbody></table>`;
}
