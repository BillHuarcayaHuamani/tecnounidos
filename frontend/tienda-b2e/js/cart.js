/* cart.js: carrito con cantidades, deshacer y confirmación de pedido */
let urgSel = "normal", justTxt = "";
boot(draw);
function draw() {
  const c = getCart(),
    box = document.getElementById("cartBox");
  if (!c.length) {
    box.innerHTML = `<div class="panel empty"><div class="big" aria-hidden="true">🛒</div><h2>${t("c_empty")}</h2><a class="btn" href="index.html">${t("c_see")}</a></div>`;
    return;
  }
  const sub = c.reduce((a, x) => a + x.p * x.q, 0),
    ship = sub >= 299 ? 0 : 15,
    tot = sub + ship;
  box.innerHTML = `<div class="cartgrid"><section class="panel" aria-label="${t("c_title")}">${c
    .map(
      (x) => `
  <article class="item"><div class="thumb">${IMG[x.id] ? `<img src="${IMG[x.id]}" alt="${x.alt}" onerror="this.parentNode.textContent='${x.ic}'">` : x.ic}</div>
  <div><h3>${x.n}</h3><div class="qty" role="group" aria-label="${x.n}">
   <button data-a="dec" data-id="${x.id}" aria-label="−">−</button><output aria-live="polite">${x.q}</output><button data-a="inc" data-id="${x.id}" aria-label="+">+</button></div></div>
  <div class="itemr"><b>${money(x.p * x.q)}</b><br><button class="linkbtn" data-a="del" data-id="${x.id}">${t("c_del")}</button></div></article>`,
    )
    .join("")}
  <button class="linkbtn" data-a="clear">${t("c_clear")}</button></section>
  <aside class="panel sum"><h2>${t("c_title")}</h2>
   <div class="row"><span>${t("c_sub")}</span><span>${money(sub)}</span></div>
   <div class="row"><span>${t("c_ship")}</span><span>${ship ? money(ship) : "✔ " + t("c_free")}</span></div>
   <div class="row tot"><span>${t("c_tot")}</span><span>${money(tot)}</span></div>
   <small>${t("c_igv")}: ${money((tot / 1.18) * 0.18)}</small><br><br>
   <div class="field"><label for="urg">${t("c_urg")}</label><div class="inp"><select id="urg"><option value="normal" ${urgSel === "normal" ? "selected" : ""}>${t("u_normal")}</option><option value="alta" ${urgSel === "alta" ? "selected" : ""}>${t("u_alta")}</option><option value="critica" ${urgSel === "critica" ? "selected" : ""}>${t("u_critica")}</option></select></div></div>
   <div class="field"><label for="just">${t("c_just")}</label><div class="inp"><textarea id="just" rows="2" maxlength="300">${justTxt.replace(/</g, "&lt;")}</textarea></div></div>
   <button id="btnOrder" class="btn accent block">${t("c_order")}</button></aside></div>`;
}
document.getElementById("cartBox").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.id === "btnOrder") {
    confirmOrder(b);
    return;
  }
  let c = getCart();
  const i = c.findIndex((x) => x.id == b.dataset.id),
    a = b.dataset.a;
  if (!a) return;
  if (a === "inc") c[i].q++;
  if (a === "dec") c[i].q = Math.max(1, c[i].q - 1);
  if (a === "del") {
    const [it] = c.splice(i, 1);
    toast(t("c_removed"), "ok", {
      label: t("c_undo"),
      fn: () => {
        const k = getCart();
        k.splice(i, 0, it);
        setCart(k);
        paint();
        keepFocus(draw);
      },
    });
  }
  if (a === "clear") {
    const old = c;
    c = [];
    toast(t("c_removed"), "ok", {
      label: t("c_undo"),
      fn: () => {
        setCart(old);
        paint();
        keepFocus(draw);
      },
    });
  }
  setCart(c);
  log("cart", { a });
  paint();
        keepFocus(draw);
});
document.getElementById("cartBox").addEventListener("input", (e) => {
  if (e.target.id === "urg") urgSel = e.target.value;
  if (e.target.id === "just") justTxt = e.target.value;
});
/* Enviar la solicitud a la API. La clave de idempotencia evita duplicados si se reintenta o se hace doble clic. */
async function confirmOrder(b) {
  if (!tuToken()) {
    toast(t("c_need"), "err", { label: t("login"), fn: () => (location.href = "login.html?next=cart.html") });
    return;
  }
  const clave = sessionStorage.getItem("tu_idem") || (() => { const k = crypto.randomUUID(); sessionStorage.setItem("tu_idem", k); return k; })();
  await corriendo(b, async () => {
    try {
      const sol = await api("/solicitudes", {
        method: "POST", headers: { "Idempotency-Key": clave },
        body: { items: getCart().map((i) => ({ sku: "TU-" + String(i.id).padStart(3, "0"), cantidad: i.q })), urgencia: urgSel, justificacion: justTxt.trim() || undefined },
      });
      sessionStorage.removeItem("tu_idem");
      setCart([]); urgSel = "normal"; justTxt = "";
      log("order_ok", { n: sol.id });
      paint();
      document.getElementById("cartBox").innerHTML =
        `<div class="panel done" role="status"><div class="big" aria-hidden="true">✔</div><h2>${t("c_ok")}</h2><p>${t("c_okd")} <b>#${sol.id}</b></p><a class="btn" href="solicitudes.html">${t("s_see")}</a> <a class="btn ghost" href="index.html">${t("c_see")}</a></div>`;
    } catch (err) {
      toast(err.mensaje, "err");
      if (err.status && err.status < 500) sessionStorage.removeItem("tu_idem");
    }
  });
}
