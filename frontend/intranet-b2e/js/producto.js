/* producto.js: agregar o editar un producto con la API (NO se elimina: se cambia a «Descontinuado») */
const sku = new URLSearchParams(location.search).get("sku");
let cur = null, cargado = false;
boot(async () => {
  const v = { cat: $("#cat").value, state: $("#state").value };
  $("#h1").textContent = t(sku ? "p_edit" : "p_new");
  $("#cat").innerHTML = Object.keys(CAT_IC).map((c) => `<option value="${c}">${t("cat_" + c)}</option>`).join("");
  $("#state").innerHTML = `<option value="act">${t("st_act")}</option><option value="dis">${t("st_dis")}</option>`;
  if (!cargado) {   // primera carga: rellenar el formulario
    cargado = true;
    if (sku) { try { cur = adaptar(await api("/productos/" + encodeURIComponent(sku))); } catch (e) { toast(e.mensaje, "err"); } }
    const d = cur || { sku: "", name: "", desc: "", stock: "", min: "", price: "", loc: "", img: "", cat: "repuestos", state: "act" };
    ["sku", "name", "desc", "stock", "min", "price", "loc", "img"].forEach((k) => ($("#" + k).value = d[k]));
    if (!cur) $("#sku").placeholder = t("p_sku_auto");
    $("#cat").value = d.cat; $("#state").value = d.state;
    prev();
  } else { $("#cat").value = v.cat; $("#state").value = v.state; }
});

function prev() {
  const i = $("#prev"), v = $("#img").value.trim();
  i.hidden = !v;
  if (v) i.src = IMG_BASE + v;
}
$("#img").addEventListener("input", prev);
$("#prev").onerror = function () { this.hidden = true; };
bindForm($("#pf"));
bindDictation($("#pf"), $("#dictStatus"));

$("#pf").onsubmit = async (e) => {
  e.preventDefault();
  if (rec) rec.abort();
  if (!validate(e.target)) return;
  await corriendo(e.target.querySelector("[type=submit]"), async () => {
    const body = {
      nombre: $("#name").value.trim(), descripcion: $("#desc").value.trim(), categoria: $("#cat").value,
      stock: Number($("#stock").value), stock_minimo: Number($("#min").value), precio: Number($("#price").value),
      ubicacion: $("#loc").value.trim(), estado: $("#state").value === "act" ? "activo" : "descontinuado", imagen: $("#img").value.trim() || null,
    };
    try {
      const r = cur ? await api("/productos/" + cur.sku, { method: "PUT", body }) : await api("/productos", { method: "POST", body });
      log("product_saved", { sku: r.sku, new: !cur });
      flash(t(cur ? "saved_edit" : "saved_new"));
      location.href = "inventario.html";
    } catch (err) { toast(err.mensaje, "err"); }
  });
};
