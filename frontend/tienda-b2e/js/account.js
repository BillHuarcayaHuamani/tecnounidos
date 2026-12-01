/* account.js: ver y editar datos, con dictado por voz (Web Speech API) en cada campo */
const AVATAR = ""; // >>> RUTA DE IMAGEN de perfil, ej: "img/perfil.jpg" (vacío = se muestran las iniciales)
const DEMO = {
  nombres: "Carlos Andrés",
  apellidos: "Quispe Mamani",
  dni: "45678912",
  email: "demo@tecnounidos.pe",
  phone: "987654321",
  address: "Av. Arequipa 1234, Lima",
};
let user = g("tu_session", null),
  demo = !user,
  editing = false;
if (demo) user = DEMO;
/* [id, etiqueta, regla de validación, modo de dictado, ancho completo] */
const F = [
  ["nombres", "f_names", "name", "name"],
  ["apellidos", "f_surn", "name", "name"],
  ["dni", "f_dni", "dni", "digits"],
  ["phone", "f_phone", "phone", "digits"],
  ["email", "f_email", "email", "email", 1],
  ["address", "f_addr", "addr", "text", 1],
];
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
boot(draw);
/* Con sesión, los datos salen de la base de datos */
if (tuToken())
  api("/usuarios/me").then((u) => {
    user = { ...user, id: u.id, nombres: u.nombres, apellidos: u.apellidos, dni: u.dni, email: u.correo, phone: u.telefono, address: u.direccion || "" };
    demo = false;
    s("tu_session", user);
    if (!editing) { paint(); draw(); }
  }).catch(() => {});

function draw() {
  const vals = editing
    ? Object.fromEntries(
        F.map((f) => [
          f[0],
          document.getElementById(f[0])
            ? document.getElementById(f[0]).value
            : user[f[0]],
        ]),
      )
    : user;
  document.getElementById("demoNote").hidden = !demo;
  document.getElementById("pName").textContent =
    user.nombres + " " + user.apellidos;
  document.getElementById("pMail").textContent = user.email;
  document.getElementById("sOrd").textContent = g("tu_orders", []).length;
  document.getElementById("sCart").textContent = cartCount();
  document.getElementById("avatar").innerHTML = AVATAR
    ? `<img src="${AVATAR}" alt="Foto de perfil" onerror="this.parentNode.textContent='${user.nombres[0]}${user.apellidos[0]}'">`
    : user.nombres[0] + user.apellidos[0];
  document.getElementById("view").innerHTML = F.map(
    (f) => `<div><dt>${t(f[1])}</dt><dd>${user[f[0]] || "—"}</dd></div>`,
  ).join("");
  document.getElementById("fields").innerHTML = F.map(
    (
      f,
    ) => `<div class="field${f[4] ? " wide" : ""}"><label for="${f[0]}">${t(f[1])}</label>
  <div class="inp"><input id="${f[0]}" ${tuToken() && (f[0] === "dni" || f[0] === "email") ? "readonly" : ""} value="${(vals[f[0]] || "").replace(/"/g, "&quot;")}" data-v="${f[2]}" required ${f[3] === "digits" ? 'inputmode="numeric"' : ""}><span class="st" aria-hidden="true"></span>
  <button type="button" class="mic" ${SR ? "" : 'disabled title="' + t("micoff") + '"'} data-for="${f[0]}" data-mode="${f[3]}" aria-pressed="false" aria-label="${t("dict")}: ${t(f[1])}" title="${t("dict")}"><span aria-hidden="true">🎤</span></button></div>
  <small class="msg" role="alert"></small></div>`,
  ).join("");
  bindForm(document.getElementById("editForm"));
  document.getElementById("view").hidden = editing;
  document.getElementById("editForm").hidden = !editing;
  document.getElementById("btnEdit").hidden = editing;
}

function setEdit(on) {
  editing = on;
  draw();
  if (on) document.getElementById(F[0][0]).focus();
  log("edit", { on });
}
document.getElementById("btnEdit").onclick = () => setEdit(true);
document.getElementById("btnCancel").onclick = () => {
  stopDict();
  setEdit(false);
};
document.getElementById("btnOut").onclick = () => tuCerrarSesion();
document.getElementById("editForm").onsubmit = (e) => {
  e.preventDefault();
  stopDict();
  const f = e.target;
  if (!validate(f)) return;
  corriendo(f.querySelector("[type=submit]"), async () => {
    const v = (id) => document.getElementById(id).value.trim();
    try {
      if (tuToken()) {
        const u = await api("/usuarios/me", { method: "PUT", body: { nombres: v("nombres"), apellidos: v("apellidos"), telefono: v("phone"), direccion: v("address") } });
        user = { ...user, nombres: u.nombres, apellidos: u.apellidos, phone: u.telefono, address: u.direccion || "" };
      } else {
        F.forEach((x) => (user[x[0]] = v(x[0])));
      }
      s("tu_session", user);
      demo = false;
      editing = false;
      toast(t("a_saved"));
      log("profile_saved");
      paint();
      draw();
    } catch (err) {
      toast(err.mensaje || err.message, "err");
    }
  });
};

/* ---------- Dictado por voz ---------- */
const NUM = {
  cero: 0,
  uno: 1,
  dos: 2,
  tres: 3,
  cuatro: 4,
  cinco: 5,
  seis: 6,
  siete: 7,
  ocho: 8,
  nueve: 9,
};
function fmt(x, m) {
  x = x.trim();
  if (m === "digits")
    return x
      .toLowerCase()
      .replace(/[a-záéíóú]+/g, (w) => (w in NUM ? NUM[w] : ""))
      .replace(/\D/g, "");
  if (m === "email")
    return x
      .toLowerCase()
      .replace(/\s*arroba\s*/g, "@")
      .replace(/\s*punto\s*/g, ".")
      .replace(/\s*gui[oó]n bajo\s*/g, "_")
      .replace(/\s+/g, "");
  if (m === "name") return x.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
  return x;
}
let rec = null;
function stopDict() {
  if (rec) rec.abort();
}
document.getElementById("fields").addEventListener("click", (e) => {
  const b = e.target.closest(".mic");
  if (!b) return;
  const st = document.getElementById("dictStatus");
  if (!SR) {
    st.textContent = "⚠ " + t("nosr");
    toast(t("nosr"), "err");
    return;
  }
  const same = rec && rec.btn === b;
  if (rec) rec.abort();
  if (same) return;
  const r = new SR(),
    inp = document.getElementById(b.dataset.for);
  r.btn = b;
  rec = r;
  r.lang = "es-PE";
  r.interimResults = true;
  r.onstart = () => {
    b.setAttribute("aria-pressed", "true");
    st.textContent = "🎙 " + t("listening");
    log("dictate_start", { f: inp.id });
  };
  r.onresult = (ev) => {
    inp.value = fmt(
      [...ev.results].map((x) => x[0].transcript).join(" "),
      b.dataset.mode,
    );
    check(inp);
  }; /* transcripción en vivo */
  r.onerror = (ev) => {
    if (ev.error !== "aborted")
      st.textContent =
        "⚠ " + t(ev.error === "not-allowed" ? "micdeny" : ev.error === "network" ? "micnet" : "micfail");
  };
  r.onend = () => {
    b.setAttribute("aria-pressed", "false");
    if (!st.textContent.startsWith("⚠")) st.textContent = "";
    if (rec === r) rec = null;
  };
  st.textContent = "";
  r.start();
});
