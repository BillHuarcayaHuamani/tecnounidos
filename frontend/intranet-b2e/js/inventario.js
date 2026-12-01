/* inventario.js: tabla de productos desde la API. Con «búsqueda inteligente» el servidor usa TF-IDF + similitud coseno. */
let q = "", busy = false;
boot(async () => {
  const sel = $("#cat"), v = sel.value, so = $("#sort"), sv = so.value;
  sel.innerHTML = `<option value="">${t("i_all")}</option>` + Object.keys(CAT_IC).map((c) => `<option value="${c}">${t("cat_" + c)}</option>`).join("");
  sel.value = v;
  so.innerHTML = `<option value="">${t("i_sort")}</option><option value="name">${t("sort_name")}</option><option value="stock">${t("sort_stock")}</option><option value="price">${t("sort_price")}</option>`;
  so.value = sv;
  await draw();
});

async function draw() {
  const cat = $("#cat").value, low = $("#low").checked, st = $("#status");
  let list;
  try {
    if (q && $("#smart").checked) {
      const r = await api("/busqueda?limite=50&q=" + encodeURIComponent(q));
      list = r.items.map((i) => ({ p: adaptar(i), s: i.similitud }));
    } else {
      const r = await api("/productos?limit=100" + (q ? "&q=" + encodeURIComponent(q) : ""));
      list = r.items.map((i) => ({ p: adaptar(i), s: null }));
    }
  } catch (e) { toast(e.mensaje, "err"); return; }
  if (cat) list = list.filter((r) => r.p.cat === cat);
  if (low) list = list.filter((r) => r.p.stock <= r.p.min && r.p.state === "act");
  const sk = $("#sort").value;
  if (!q && sk) list.sort((a, b) => (sk === "name" ? a.p.name.localeCompare(b.p.name) : sk === "stock" ? a.p.stock - b.p.stock : a.p.price - b.p.price));
  $("#count").textContent = String(list.length);
  st.textContent = q ? `${list.length} ${t("i_res")} “${q}”` : "";
  $("#tbl").innerHTML = list.length
    ? `<table class="tbl stack"><caption class="sr">${t("i_title")}</caption><thead><tr><th scope="col"></th><th scope="col">${t("h_sku")}</th><th scope="col">${t("h_name")}</th><th scope="col">${t("h_cat")}</th><th scope="col" class="num">${t("h_stock")}</th><th scope="col" class="num">${t("h_price")}</th><th scope="col">${t("h_loc")}</th><th scope="col">${t("h_state")}</th><th scope="col">${t("h_act")}</th></tr></thead><tbody>${list.map((r) => { const p = r.p; return `<tr class="${p.state === "dis" ? "dim" : ""}">
  <td>${thumb(p)}</td><td data-label="${t("h_sku")}">${p.sku}</td><td data-label="${t("h_name")}"><span>${p.name}${r.s !== null ? `<br><small><b>${t("i_match")}: ${r.s.toFixed(4)}</b></small>` : ""}</span></td>
  <td data-label="${t("h_cat")}">${t("cat_" + p.cat)}</td><td class="num" data-label="${t("h_stock")}">${p.stock}<br>${stockB(p)}</td><td class="num" data-label="${t("h_price")}">${money(p.price)}</td>
  <td data-label="${t("h_loc")}">${p.loc}</td><td data-label="${t("h_state")}">${stateB(p)}</td><td><a class="btn sm" href="producto.html?sku=${p.sku}">${t("i_edit")}</a></td></tr>`; }).join("")}</tbody></table>`
    : `<p>⚠ ${t("i_none")}</p>`;
}

$("#sf").onsubmit = async (e) => {
  e.preventDefault();
  if (busy) return;
  busy = true;
  const b = $("#btnS");
  q = $("#q").value.trim();
  log("search", { q });
  b.disabled = true; b.textContent = t("wait"); $("#spin").hidden = false; $("#tbl").innerHTML = "";
  await draw();
  $("#spin").hidden = true; b.disabled = false; b.textContent = t("search"); busy = false;
};
$("#cat").onchange = draw;
$("#sort").onchange = draw;
$("#low").onchange = draw;
bindDictation($("#sf"), $("#status"));
/* ?q=... (por ejemplo desde un comando de voz) */
const qp = new URLSearchParams(location.search).get("q");
if (qp) { $("#q").value = qp; $("#sf").requestSubmit(); }
