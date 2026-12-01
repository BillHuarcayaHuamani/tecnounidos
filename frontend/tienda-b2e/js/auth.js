/* auth.js: inicio de sesión y registro con la API (backend + base de datos) */
boot();
const next = new URLSearchParams(location.search).get("next") || "account.html";

/* Mostrar / ocultar contraseña */
document.addEventListener("click", (e) => {
  const b = e.target.closest(".pwt");
  if (!b) return;
  const i = document.getElementById(b.dataset.for);
  const on = i.type === "password";
  i.type = on ? "text" : "password";
  b.setAttribute("aria-pressed", on);
  b.textContent = t(on ? "hide" : "show");
});

const V = (id) => document.getElementById(id);
const lf = document.getElementById("loginForm"),
  rf = document.getElementById("regForm");

if (lf) {
  bindForm(lf);
  lf.onsubmit = async (e) => {
    e.preventDefault();
    if (!validate(lf)) return;
    await corriendo(lf.querySelector("[type=submit]"), async () => {
      try {
        const r = await api("/auth/login", { method: "POST", body: { correo: V("email").value.trim(), password: V("pw").value } });
        tuGuardarSesion(r);
        log("login", { ok: true });
        toast(t("ok_login"));
        setTimeout(() => (location.href = next), 700);
      } catch (err) {
        log("login", { ok: false });
        toast(err.mensaje, "err");
        V("pw").focus();
      }
    });
  };
}

if (rf) {
  bindForm(rf);
  const bar = document.getElementById("mBar"), txt = document.getElementById("mTxt");
  V("pw").addEventListener("input", () => {
    const v = V("pw").value;
    const sc = (v.length >= 8) + /\d/.test(v) + /[A-Z]/.test(v) + /[^A-Za-z0-9]/.test(v);
    const lv = !v ? 0 : sc <= 2 ? 1 : sc == 3 ? 2 : 3;
    bar.style.width = lv * 33.3 + "%";
    bar.className = "s" + lv;
    txt.textContent = lv ? t(["", "s_weak", "s_mid", "s_strong"][lv]) : "–";
    if (V("pw2").value) check(rf.pw2);
  });
  rf.onsubmit = async (e) => {
    e.preventDefault();
    const ok = validate(rf), tm = document.getElementById("terms");
    document.getElementById("termsMsg").textContent = tm.checked ? "" : t("m_terms");
    if (!ok || !tm.checked) { if (ok) tm.focus(); return; }
    await corriendo(rf.querySelector("[type=submit]"), async () => {
      try {
        const r = await api("/auth/register", { method: "POST", body: {
          nombres: V("nombres").value.trim(), apellidos: V("apellidos").value.trim(), dni: V("dni").value,
          correo: V("email").value.trim(), telefono: V("phone").value, password: V("pw").value } });
        tuGuardarSesion(r);
        log("register");
        toast(t("ok_reg"));
        setTimeout(() => (location.href = next), 700);
      } catch (err) {
        toast(err.mensaje, "err");
      }
    });
  };
}
