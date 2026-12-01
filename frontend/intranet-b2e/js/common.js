/* ===== common.js: datos de prueba, idioma, accesibilidad, validación y estructura (menú/barra) ===== */

/* >>> RUTAS DE IMÁGENES (cámbialas por tus archivos) <<< */
const LOGO="../assets/img/logo.svg";               // Logo del menú lateral
const IMG_BASE="../assets/img/productos/";         // Carpeta de fotos de productos (el campo "Imagen" del producto es solo el nombre del archivo)
const CAT_IC={repuestos:"🖥️",almacenamiento:"💾",redes:"🌐",perifericos:"⌨️"};

/* ---------- Datos de prueba (se guardan en localStorage la primera vez) ---------- */
/* ---------- Textos (ES / Quechua provisional: revisar con hablante nativo) ---------- */
const D={
es:{skip:"Saltar al contenido principal",contrast:"Alto contraste",bigtext:"Texto grande",logout:"Cerrar sesión",wait:"Procesando...",e_rol:"Esta cuenta no tiene acceso a la intranet. Usa una cuenta de gestor de almacén o administrador.",h_area:"Área",h_urg:"Urgencia",h_lines:"Líneas",h_by:"Solicitante",o_detail:"Ver detalle",o_det_t:"Detalle de la solicitud",st_cancelado:"Cancelado",u_normal:"Normal",u_alta:"Alta",u_critica:"Crítica",p_sku_auto:"Se asigna al guardar",voice:"Narración",haptic:"Vibración",close:"Cerrar aviso",speak:"Escuchar",o_rep:"Reponer stock",i_sort:"Ordenar por",sort_name:"Nombre",sort_stock:"Menor stock",sort_price:"Menor precio",micnet:"El dictado falló por la red del navegador. Prueba con Chrome o Edge, o escribe con el teclado.",micoff:"Dictado no disponible en este navegador (usa Chrome o Edge).",mic_s:"Buscar por voz",role:"Gestor de almacén",hello:"Hola",
n_dash:"Panel",n_inv:"Inventario",n_cli:"Clientes y áreas",n_ord:"Pedidos",n_new:"Nuevo producto",n_vr:"Almacén 3D (VR)",v_title:"Almacén virtual 3D",v_sub:"Ubica cada repuesto en su estante y recorre el almacén en realidad virtual.",v_enter:"Entrar en modo VR",v_view:"Vista 3D",v_help:"Escritorio: W A S D o flechas para moverte y arrastra el mouse para mirar. Celular: mueve el teléfono. Visor VR: mira un producto unos segundos para seleccionarlo.",v_list:"Productos y ubicaciones",v_ok:"Visor de realidad virtual detectado.",v_none:"No se detectó un visor VR: puedes recorrer el almacén en pantalla (mouse y teclado) o en el celular.",v_noaframe:"No se pudo cargar el motor 3D. Revisa tu conexión a internet.",
l_title:"Portal de trabajadores",l_sub:"Ingresa con tu correo corporativo.",art_t:"Control del almacén, simple y accesible",art_s:"Consulta stock, repone repuestos y procesa pedidos desde cualquier dispositivo.",f_email:"Correo corporativo",f_pw:"Contraseña",enter:"Ingresar",demo:"Cuenta de prueba: tecnico@tecnounidos.pe · Tech1234",show:"Mostrar",hide:"Ocultar",e_login:"No pudimos iniciar sesión. Revisa tu correo y contraseña e intenta nuevamente.",ok_login:"¡Bienvenido! Ingresando...",
d_title:"Panel de control",d_sub:"Resumen del almacén",k_prod:"Productos activos",k_low:"Productos por reponer",k_pend:"Pedidos pendientes",k_cli:"Clientes y áreas",d_cat:"Unidades en stock por categoría",d_alert:"Productos por reponer",d_recent:"Pedidos recientes",d_ok:"Todo en orden: no hay productos por reponer.",reset:"Restablecer datos de prueba",reset_ok:"Datos de prueba restablecidos.",
h_sku:"SKU",h_name:"Producto",h_cat:"Categoría",h_stock:"Stock",h_min:"Mínimo",h_price:"Precio",h_loc:"Ubicación",h_state:"Estado",h_act:"Acción",h_id:"N.º",h_cli:"Cliente",h_total:"Total",h_date:"Fecha",
cat_repuestos:"Repuestos",cat_almacenamiento:"Almacenamiento",cat_redes:"Cables y redes",cat_perifericos:"Periféricos",s_ok:"Disponible",s_low:"Stock bajo",s_out:"Sin stock",st_act:"Activo",st_dis:"Descontinuado",
i_title:"Inventario de productos",i_ph:"Busca por descripción o lenguaje cotidiano...",search:"Buscar",i_smart:"Búsqueda inteligente (IA)",i_all:"Todas las categorías",i_low:"Solo por reponer",i_edit:"Editar",i_none:"No encontramos productos. Prueba con otras palabras, como “cargador” o “cable”.",i_match:"Similitud",calc:"Calculando similitud de coseno...",i_res:"resultados",
c_title:"Clientes y áreas solicitantes",c_ph:"Buscar cliente...",c_contact:"Contacto",c_email:"Correo",c_phone:"Teléfono",c_city:"Ciudad",c_orders:"Pedidos",c_last:"Último pedido",c_see:"Ver pedidos",c_none:"Sin pedidos",
p_new:"Nuevo producto",p_edit:"Editar producto",f_sku:"SKU (código)",f_name:"Nombre del producto",f_cat:"Categoría",f_desc:"Descripción",f_stock:"Stock actual",f_min:"Stock mínimo",f_price:"Precio (S/)",f_loc:"Ubicación en almacén",f_state:"Estado",f_img:"Imagen (nombre del archivo)",f_img_h:"Guarda la foto en assets/img/productos/ y escribe aquí su nombre, ej. ssd.jpg",save:"Guardar",cancel:"Cancelar",noDel:"Los productos no se eliminan: si ya no se vende, cambia el estado a «Descontinuado».",saved_new:"¡Producto agregado con éxito!",saved_edit:"¡Producto actualizado con éxito!",back:"Volver al inventario",
a_tip:"Toca el micrófono y habla: el texto se transcribe solo. El dictado reconoce español (Perú).",listening:"Escuchando... habla ahora",nosr:"Tu navegador no permite dictado. Prueba con Chrome o Edge.",micdeny:"No pudimos usar el micrófono. Permite el acceso en tu navegador.",micfail:"No te escuchamos bien. Intenta nuevamente.",dict:"Dictar",
o_title:"Pedidos",o_all:"Todos los estados",o_proc:"Procesar",o_done:"Marcar entregado",o_items:"Productos",st_pend:"Pendiente",st_proc:"En proceso",st_del:"Entregado",o_ok:"Pedido #{n} procesado: el stock se actualizó.",o_err:"No se pudo procesar el pedido #{n}: «{p}» no tiene stock suficiente. Repón stock en Inventario e intenta nuevamente.",o_dn:"Pedido #{n} marcado como entregado.",o_filter:"Mostrando solo los pedidos de:",o_clear:"Quitar filtro",
m_req:"Este campo es obligatorio.",m_email:"Escribe un correo válido, por ejemplo nombre@empresa.pe.",m_name:"Escribe al menos 3 caracteres.",m_desc:"Escribe una descripción de al menos 10 caracteres.",m_int:"Escribe un número entero de 0 en adelante.",m_price:"Escribe un precio mayor a 0.",m_loc:"Escribe la ubicación, por ejemplo A-01-02."},
qu:{skip:"Kay ukhuman riy",contrast:"Aswan k'anchay",bigtext:"Hatun qillqa",logout:"Lluqsiy",wait:"Ruwashan...",e_rol:"Kay cuentaqa mana intranetman yaykuyta atinchu.",h_area:"Ruwana",h_urg:"Utqay",h_lines:"Siq'i",h_by:"Mañaqkuq",o_detail:"Qhaway",o_det_t:"Mañaypa willakuynin",st_cancelado:"Saqisqa",u_normal:"Kaqlla",u_alta:"Hatun",u_critica:"Ancha utqay",p_sku_auto:"Waqaychaspa churakun",voice:"Rimachiy",haptic:"Kuyuchiy",close:"Willayta wisq'ay",speak:"Uyariy",o_rep:"Stockta yapay",i_sort:"Imaynata churay",sort_name:"Sutin",sort_stock:"Aswan pisi stock",sort_price:"Aswan pisi chanin",micnet:"Rimayqa mana atirqanchu. Chrome icha Edgewan ruway.",micoff:"Kay navegadorpi rimayqa mana kanchu.",mic_s:"Rimaspa maskay",role:"Waqaychana kamachiq",hello:"Allillanchu",
n_dash:"Llapan qhawana",n_inv:"Waqaychana",n_cli:"Rantiqkuna",n_ord:"Mañaykuna",n_new:"Musuq rantikuna",n_vr:"Waqaychana 3D (VR)",v_title:"Waqaychana 3D",v_sub:"Sapa repuestota maypi kasqanta tariy, VR-pi puriy.",v_enter:"VR-man yaykuy",v_view:"3D rikuy",v_help:"W A S D nisqawan puriy, mausta kuyuchispa qhaway.",v_list:"Rantikuna maypi kasqan",v_ok:"VR rikuchiq tarisqa.",v_none:"Mana VR rikuchiq tarisqachu: pantallapi puriyta atinki.",v_noaframe:"Mana 3D ruwayta atirqanchu. Internetniykita qhaway.",
l_title:"Llank'aqkunapaq yaykuna",l_sub:"Empresa correoykiwan yaykuy.",art_t:"Waqaychanata kamachiy, mana sasachakuspa",art_s:"Stockta qhaway, repuestokunata yapay, mañaykunata ruway.",f_email:"Empresa correo",f_pw:"Pakasqa simi",enter:"Yaykuy",demo:"Pruebanapaq: tecnico@tecnounidos.pe · Tech1234",show:"Rikuchiy",hide:"Pakay",e_login:"Mana yaykuyta atirqanchu. Correoykita pakasqa simiykitawan qhaway, huk kutitaq ruway.",ok_login:"¡Allin hamusqayki! Yaykushanki...",
d_title:"Kamachina panel",d_sub:"Waqaychanap willakuynin",k_prod:"Llank'aq rantikuna",k_low:"Yapanapaq rantikuna",k_pend:"Suyaq mañaykuna",k_cli:"Qillqasqa rantiqkuna",d_cat:"Stock categoríakama",d_alert:"Yapanapaq rantikuna",d_recent:"Qhipa mañaykuna",d_ok:"Allinmi: mana yapanapaq kanchu.",reset:"Pruebanapaq willakuykunata kutichiy",reset_ok:"Pruebanapaq willakuykuna kutichisqa.",
h_sku:"SKU",h_name:"Rantikuna",h_cat:"Categoría",h_stock:"Stock",h_min:"Aswan pisi",h_price:"Chanin",h_loc:"Maypi",h_state:"Imayna kasqan",h_act:"Ruway",h_id:"Yupay",h_cli:"Rantiq",h_total:"Llapan",h_date:"P'unchaw",
cat_repuestos:"Repuestokuna",cat_almacenamiento:"Waqaychana",cat_redes:"Cablekuna, redkuna",cat_perifericos:"Yanapakuqkuna",s_ok:"Kan",s_low:"Pisi",s_out:"Mana kanchu",st_act:"Llank'an",st_dis:"Saqisqa",
i_title:"Rantikunap waqaychana",i_ph:"Maskay ima munasqaykita...",search:"Maskay",i_smart:"Yuyaysapa maskay (IA)",i_all:"Llapa categoría",i_low:"Yapanapaqlla",i_edit:"Allinchay",i_none:"Mana tarirqanchu. Huk simikunawan ruway: “cargador”, “cable”.",i_match:"Tupay",calc:"Tupuchkani...",i_res:"tarisqa",
c_title:"Qillqasqa rantiqkuna",c_ph:"Rantiqta maskay...",c_contact:"Rimana",c_email:"Correo",c_phone:"Telefono",c_city:"Llaqta",c_orders:"Mañaykuna",c_last:"Qhipa mañay",c_see:"Mañaykunata qhaway",c_none:"Mana mañayniyuq",
p_new:"Musuq rantikuna",p_edit:"Rantikunata allinchay",f_sku:"SKU (kód)",f_name:"Rantikunap sutin",f_cat:"Categoría",f_desc:"Willakuy",f_stock:"Kunan stock",f_min:"Aswan pisi stock",f_price:"Chanin (S/)",f_loc:"Waqaychanapi maypi",f_state:"Imayna kasqan",f_img:"Rikch'ay (willañan sutin)",f_img_h:"Rikch'ayta assets/img/productos/ nisqapi waqaychay, kaypi sutinta qillqay: ssd.jpg",save:"Waqaychay",cancel:"Mana",noDel:"Rantikunata mana qichunkuchu: mana rantisqaña kaqtinqa «Saqisqa» nisqata akllay.",saved_new:"¡Musuq rantikuna yapasqa!",saved_edit:"¡Rantikuna musuqchasqa!",back:"Waqaychanaman kutiy",
a_tip:"Micrófonota ñit'iy hinaspa rimay: qillqayqa kikillan lluqsin. Español (Perú) simita hap'in.",listening:"Uyarichkani... rimay",nosr:"Kay navegadorqa rimayta mana qillqanchu. Chrome icha Edgewan ruway.",micdeny:"Micrófonota mana llamk'achiyta atirqanchu. Navegadorpi saqiy.",micfail:"Mana allintachu uyarirqayki. Huk kutitaq ruway.",dict:"Rimaspa qillqay",
o_title:"Mañaykuna",o_all:"Llapa imayna kasqan",o_proc:"Ruway",o_done:"Chayasqa nispa churay",o_items:"Rantikuna",st_pend:"Suyashan",st_proc:"Ruwakushan",st_del:"Chayasqa",o_ok:"#{n} mañay ruwasqa: stock musuqchasqa.",o_err:"Mana atirqanchu #{n} mañayta ruyayta: «{p}» mana stock sapa kanchu. Waqaychanapi yapay, huk kutitaq ruway.",o_dn:"#{n} mañay chayasqa nispa churasqa.",o_filter:"Kaykunallata rikuchishan:",o_clear:"Filtrota qichuy",
m_req:"Kayta junt'ana kan.",m_email:"Allin correota qillqay, kay hina: sutiy@empresa.pe.",m_name:"Aswanpas 3 qillqay.",m_desc:"Aswanpas 10 qillqayuq willakuyta qillqay.",m_int:"0-manta aswan junt'asqa yupayta qillqay.",m_price:"0-manta aswan chaninta qillqay.",m_loc:"Maypi kasqanta qillqay, kay hina: A-01-02."}};

/* ---------- Utilidades ---------- */
const g=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v===null?d:v}catch(e){return d}};
const s=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const $=x=>document.querySelector(x),$$=x=>[...document.querySelectorAll(x)];
const SES0=g("tsi_session",null),PROF0=g("tu_profiles",{});
let PR=Object.assign({lang:"es",hc:false,big:false,voice:false,haptic:true},g("tsi_prefs",{}),(SES0&&PROF0[SES0.email])||{});
/* Perfil de accesibilidad por empleado (clave compartida con la tienda si ambos se sirven desde el mismo origen) */
function savePrefs(){s("tsi_prefs",PR);if(typeof syncPrefs==="function")syncPrefs();const u=g("tsi_session",null);if(u){const p=g("tu_profiles",{});p[u.email]=PR;s("tu_profiles",p)}}
function speak(txt){if(!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang="es-PE";const v=speechSynthesis.getVoices().find(x=>/^es/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)}
function haptic(bad){if(PR.haptic&&navigator.vibrate)navigator.vibrate(bad?[80,50,80]:[60])}
/* Conserva el foco del teclado al redibujar tablas (WCAG 2.4.3) */
function keepFocus(fn){const a=document.activeElement,k=a&&a.dataset&&a.dataset.a?{a:a.dataset.a,id:a.dataset.id}:null;fn();
 let el=k&&(document.querySelector(`[data-a="${k.a}"][data-id="${k.id}"]`)||document.querySelector("[data-a]"));
 if(!el){el=document.querySelector("#main h1");if(el)el.setAttribute("tabindex","-1")}if(el)el.focus()}
const t=k=>(D[PR.lang]||D.es)[k]||D.es[k]||k;
const tpl=(k,o)=>t(k).replace(/\{(\w+)\}/g,(m,x)=>o[x]);
const money=n=>"S/ "+n.toFixed(2);
const log=(e,d)=>{(window.uxLog=window.uxLog||[]).push({e,t:Math.round(performance.now()),...d});console.log("[UX]",e,d||"")};
const flash=m=>sessionStorage.setItem("tsi_flash",m);

const stockB=p=>p.stock<=0?`<span class="bdg out">✖ ${t("s_out")}</span>`:p.stock<=p.min?`<span class="bdg low">⚠ ${t("s_low")}</span>`:`<span class="bdg ok">✔ ${t("s_ok")}</span>`;
const stateB=p=>`<span class="bdg ${p.state==="act"?"info":"low"}">${p.state==="act"?t("st_act"):t("st_dis")}</span>`;
const thumb=p=>`<div class="thumb">${p.img?`<img src="${IMG_BASE+p.img}" alt="${p.name}" onerror="this.parentNode.textContent='${CAT_IC[p.cat]}'">`:`<span role="img" aria-label="${p.name}">${CAT_IC[p.cat]}</span>`}</div>`;

function toast(m,type,act){let c=$("#toasts");if(!c){c=document.createElement("div");c.id="toasts";c.className="toasts";c.setAttribute("aria-live","polite");document.body.append(c)}
 const bad=type==="err",d=document.createElement("div");d.className="toast"+(bad?" err":"");d.setAttribute("role",bad?"alert":"status");
 const sp=document.createElement("span");sp.textContent=(bad?"⚠ ":"✔ ")+m;d.append(sp);
 if(act){const b=document.createElement("button");b.className="tbtn";b.textContent=act.label;b.onclick=()=>{act.fn();d.remove()};d.append(b)}
 const x=document.createElement("button");x.className="tbtn";x.textContent="✕";x.setAttribute("aria-label",t("close"));x.onclick=()=>d.remove();d.append(x);
 while(c.children.length>=3)c.firstChild.remove();c.append(d); /* permanece hasta que la persona lo cierre (WCAG 2.2.1) */
 haptic(bad);if(PR.voice)speak(m);return d}
/* Botón con feedback inmediato: se deshabilita y muestra spinner (evita clics duplicados) */
function run(btn,ms,cb){const h=btn.innerHTML;btn.disabled=true;btn.innerHTML='<span class="spinner" aria-hidden="true"></span><span>'+t("wait")+"</span>";
 setTimeout(()=>{btn.disabled=false;btn.innerHTML=h;cb()},ms)}

/* ---------- Validación en tiempo real ---------- */
const RULES={name:v=>v.length>=3,desc:v=>v.length>=10,loc:v=>v.length>=3,int:v=>/^\d+$/.test(v),price:v=>+v>0,email:v=>/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v)};
function check(i){const f=i.closest(".field"),v=i.value.trim(),r=i.dataset.v;let ok=true,m="";
 if(i.required&&!v){ok=false;m="m_req"}else if(v&&r&&!RULES[r](v)){ok=false;m="m_"+r}
 f.classList.toggle("ok",ok&&!!v);f.classList.toggle("bad",!ok);f.querySelector(".st").textContent=!ok?"✖":v?"✔":"";f.querySelector(".msg").textContent=ok?"":t(m);i.setAttribute("aria-invalid",!ok);const mg=f.querySelector(".msg");if(!mg.id)mg.id=(i.id||"f")+"-msg";i.setAttribute("aria-describedby",mg.id);return ok}
function bindForm(f){f.querySelectorAll(".field input,.field textarea").forEach(i=>{i.addEventListener("blur",()=>check(i));i.addEventListener("input",()=>{if(i.closest(".field").matches(".ok,.bad"))check(i)})})}
function validate(f){let first=null;f.querySelectorAll(".field input,.field textarea").forEach(i=>{if(!check(i)&&!first)first=i});if(first)first.focus();return !first}

/* ---------- Dictado por voz (Web Speech API) ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
const NUM={cero:0,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9};
function fmt(x,m){x=x.trim();if(m==="digits")return x.toLowerCase().replace(/[a-záéíóú]+/g,w=>w in NUM?NUM[w]:"").replace(/\D/g,"");
 if(m==="name")return x.replace(/\b\p{L}/gu,c=>c.toUpperCase());return x}
function bindDictation(root,status){root.addEventListener("click",e=>{const b=e.target.closest(".mic");if(!b)return;
 if(!SR){status.textContent="⚠ "+t("nosr");toast(t("nosr"),"err");return}
 const same=rec&&rec.btn===b;if(rec)rec.abort();if(same)return;
 const r=new SR(),inp=document.getElementById(b.dataset.for);r.btn=b;rec=r;r.lang="es-PE";r.interimResults=true;
 r.onstart=()=>{b.setAttribute("aria-pressed","true");status.textContent="🎙 "+t("listening");log("dictate",{f:inp.id})};
 r.onresult=ev=>{inp.value=fmt([...ev.results].map(x=>x[0].transcript).join(" "),b.dataset.mode);check(inp)};
 r.onerror=ev=>{if(ev.error!=="aborted")status.textContent="⚠ "+t(ev.error==="not-allowed"?"micdeny":ev.error==="network"?"micnet":"micfail")};
 r.onend=()=>{b.setAttribute("aria-pressed","false");if(!status.textContent.startsWith("⚠"))status.textContent="";if(rec===r)rec=null};
 status.textContent="";r.start()})}

/* ---------- Estructura: menú lateral, barra superior, preferencias ---------- */
const NAV=[["dashboard","📊","n_dash"],["inventario","📦","n_inv"],["clientes","👥","n_cli"],["pedidos","🧾","n_ord"],["almacen-vr","🥽","n_vr"]];
const PAGE=document.body.dataset.page;
function applyPrefs(){document.documentElement.lang=PR.lang;document.body.classList.toggle("hc",PR.hc);document.body.classList.toggle("big",PR.big)}
function i18n(){$$("[data-i18n]").forEach(e=>e.textContent=t(e.dataset.i18n));$$("[data-i18n-ph]").forEach(e=>e.placeholder=t(e.dataset.i18nPh))}
function toolsHTML(){return `<button id="btnLang" class="tool" lang="${PR.lang==="es"?"qu":"es"}" aria-pressed="${PR.lang==="qu"}">${PR.lang==="es"?"🌐 Runasimi (Quechua)":"🌐 Español"}</button>
<button id="btnContrast" class="tool" aria-pressed="${PR.hc}">${t("contrast")}</button><button id="btnText" class="tool" aria-pressed="${PR.big}">${t("bigtext")}</button><button id="btnVoice" class="tool" aria-pressed="${PR.voice}">${t("voice")}</button><button id="btnHaptic" class="tool" aria-pressed="${PR.haptic}">${t("haptic")}</button>`}
function paint(){const sd=$("#side");
 if(sd){const u=g("tsi_session",{name:"?",role:""});
  sd.innerHTML=`<a class="brand" href="dashboard.html"><img src="${LOGO}" alt="TecnoUnidos S.A."></a><nav aria-label="Principal">${NAV.map(n=>`<a href="${n[0]}.html"${PAGE===n[0]?' aria-current="page"':""}><span aria-hidden="true">${n[1]}</span>${t(n[2])}</a>`).join("")}</nav><a class="newbtn" href="producto.html">＋ ${t("n_new")}</a>`;
  $("#top").innerHTML=toolsHTML()+`<div class="user"><span class="ava" aria-hidden="true">${u.name.split(" ").map(x=>x[0]).join("").slice(0,2)}</span><div><b>${u.name}</b><small>${u.role||t("role")}</small></div></div><button id="btnOut" class="btn ghost sm">${t("logout")}</button>`;
  $("#btnOut").onclick=()=>{tsiCerrarSesion()}}
 const at=$("#authTools");if(at)at.innerHTML=toolsHTML();
 const set=(id,fn)=>{const b=$(id);if(b)b.onclick=fn};
 set("#btnLang",()=>{PR.lang=PR.lang==="es"?"qu":"es";change("#btnLang")});set("#btnContrast",()=>{PR.hc=!PR.hc;change("#btnContrast")});set("#btnText",()=>{PR.big=!PR.big;change("#btnText")});set("#btnVoice",()=>{PR.voice=!PR.voice;change("#btnVoice");if(PR.voice)speak(t("voice"))});set("#btnHaptic",()=>{PR.haptic=!PR.haptic;change("#btnHaptic");haptic(false)});i18n()}
function change(f){savePrefs();applyPrefs();paint();if(window._onLang)_onLang();const b=$(f);if(b)b.focus();log("pref",PR)}
function boot(onLang){window._onLang=onLang;if(PAGE!=="login"&&(!g("tsi_session",null)||!localStorage.getItem("tsi_token"))){location.href="login.html";return false}
 applyPrefs();paint();const fl=sessionStorage.getItem("tsi_flash");if(fl){toast(fl);sessionStorage.removeItem("tsi_flash")}if(onLang)onLang();$$(".mic").forEach(b=>{if(!SR){b.disabled=true;b.title=t("micoff")}});return true}
