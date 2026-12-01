/* login.js: inicio de sesión de trabajadores con la API (solo gestor de almacén o administrador) */
if (tsiToken() && g("tsi_session", null)) location.href = "dashboard.html";
boot();
bindForm($("#lf"));
$("#pwt").onclick = function () {
  const i = $("#pw"), on = i.type === "password";
  i.type = on ? "text" : "password";
  this.setAttribute("aria-pressed", on);
  this.textContent = t(on ? "hide" : "show");
};
$("#lf").onsubmit = async (e) => {
  e.preventDefault();
  if (!validate(e.target)) return;
  await corriendo(e.target.querySelector("[type=submit]"), async () => {
    try {
      const r = await api("/auth/login", { method: "POST", body: { correo: $("#email").value.trim(), password: $("#pw").value } });
      if (r.usuario.rol === "solicitante") { toast(t("e_rol"), "err"); return; }
      tsiGuardarSesion(r);
      log("login", { ok: true });
      toast(t("ok_login"));
      setTimeout(() => (location.href = "dashboard.html"), 700);
    } catch (err) {
      log("login", { ok: false });
      toast(err.mensaje, "err");
      $("#pw").focus();
    }
  });
};
