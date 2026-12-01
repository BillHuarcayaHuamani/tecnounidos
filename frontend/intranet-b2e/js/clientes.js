/* clientes.js: clientes y áreas solicitantes desde la API, con su actividad de solicitudes */
let datos = [];
const TIPO = { area_interna: "ÁREA", empresa: "EMPRESA", persona: "PERSONA" };
boot(draw);

async function draw() {
  if (!datos.length) {
    try { datos = await api("/areas-clientes"); } catch (e) { toast(e.mensaje, "err"); return; }
  }
  const f = $("#q").value.trim().toLowerCase();
  const list = datos.filter((c) => `${c.nombre} ${c.documento || ""} ${c.contacto || ""} ${c.ciudad || ""}`.toLowerCase().includes(f));
  $("#count").textContent = `${list.length} / ${datos.length}`;
  $("#cards").innerHTML = list.map((c) => `<article class="cc"><header><span class="ava" aria-hidden="true">${c.nombre.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span><div><h2>${c.nombre}</h2><small>${c.documento || "—"}</small></div><span class="bdg info" style="margin-left:auto">${TIPO[c.tipo]}</span></header>
  <dl><dt>${t("c_contact")}</dt><dd>${c.contacto || "—"}</dd><dt>${t("c_email")}</dt><dd>${c.correo || "—"}</dd><dt>${t("c_phone")}</dt><dd>${c.telefono || "—"}</dd><dt>${t("c_city")}</dt><dd>${c.ciudad || "—"}</dd><dt>${t("c_orders")}</dt><dd>${c.solicitudes}</dd><dt>${t("c_last")}</dt><dd>${c.ultima_solicitud ? new Date(c.ultima_solicitud).toLocaleDateString("es-PE") : t("c_none")}</dd></dl>
  <a class="btn ghost sm" href="pedidos.html?c=${c.id}">${t("c_see")}</a></article>`).join("");
}
$("#q").addEventListener("input", draw);
