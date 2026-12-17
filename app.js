const SECRET_KEY = "COTIZABCV_SECRET_2026";
const WA_VENTAS = "584148484882";
const TRIAL_DIAS = 3;

let presu = JSON.parse(localStorage.getItem("rc_presu") || "[]");
let superLista = JSON.parse(localStorage.getItem("rc_super") || "[]");
let tasas = JSON.parse(localStorage.getItem("rc_tasas") || '{"blue":1250,"oficial":1080,"mep":1220,"tarjeta":1404,"cripto":1245,"brl":215}');
let fechaTasas = localStorage.getItem("rc_fecha_tasas") || "Referencia local offline";

function fmtARS(n) {
  return "$" + Number(n || 0).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function verTab(n) {
  [1, 2, 3].forEach(i => {
    document.getElementById("tab" + i).classList.toggle("hidden", i !== n);
    document.getElementById("tabBtn" + i).classList.toggle("active", i === n);
  });
}

function obtenerDeviceId() {
  let id = localStorage.getItem("bcv_device_id");
  if (!id) {
    const raw = [navigator.userAgent, screen.width, screen.height, Intl.DateTimeFormat().resolvedOptions().timeZone, Math.random()].join("|");
    let h = 0;
    for (let i = 0; i < raw.length; i++) h = ((h << 5) - h + raw.charCodeAt(i)) | 0;
    id = "DEV-" + Math.abs(h).toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
    localStorage.setItem("bcv_device_id", id);
  }
  return id;
}

async function firmarHmac(texto) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(SECRET_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(texto));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 12).toUpperCase();
}

async function validarClave(clave) {
  if (!clave) return false;
  const partes = clave.trim().toUpperCase().split("-");
  if (partes.length !== 4) return false;
  const dev = partes[0] + "-" + partes[1];
  const exp = partes[2];
  const firma = partes[3];
  if (dev !== obtenerDeviceId()) return false;
  if (exp !== "PERM") {
    const hoy = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    if (exp < hoy) return false;
  }
  return (await firmarHmac(dev + ":" + exp)) === firma;
}

async function verificarLicencia() {
  return await validarClave(localStorage.getItem("bcv_license"));
}

function estadoPruebaGratis() {
  let inicio = parseInt(localStorage.getItem("bcv_trial_start") || "0", 10);
  if (!inicio) { inicio = Date.now(); localStorage.setItem("bcv_trial_start", String(inicio)); }
  const transcurridos = Math.floor((Date.now() - inicio) / 86400000);
  const restantes = Math.max(0, TRIAL_DIAS - transcurridos);
  return { activa: restantes > 0, diasRestantes: restantes };
}

function abrirModalActivacion() {
  document.getElementById("btnVolverPrueba").classList.remove("hidden");
  document.getElementById("lockScreen").classList.remove("hidden");
}
function cerrarModalActivacion() { document.getElementById("lockScreen").classList.add("hidden"); }
function pedirActivacionWhatsApp() {
  const msg = `Hola, quiero activar mi licencia de *RindeCompras AR*.\nMi código único es: *${obtenerDeviceId()}*`;
  window.open("https:" + "//wa." + "me/" + WA_VENTAS + "?text=" + encodeURIComponent(msg), "_blank");
}
async function pegarClave() {
  try { document.getElementById("licenseInput").value = await navigator.clipboard.readText(); }
  catch (e) { alert("Mantén presionado el cuadro y selecciona Pegar."); }
}
async function activarLicencia() {
  const val = document.getElementById("licenseInput").value.trim().toUpperCase();
  if (await validarClave(val)) {
    localStorage.setItem("bcv_license", val);
    document.getElementById("lockScreen").classList.add("hidden");
    document.getElementById("trialBanner").classList.add("hidden");
    alert("✅ ¡RindeCompras AR activada con éxito!");
  } else {
    alert("❌ Clave inválida o vencida para " + obtenerDeviceId());
  }
}

function agregarPresu() {
  const nombre = document.getElementById("pNombre").value.trim() || "Ítem";
  const precio = parseFloat(document.getElementById("pPrecio").value);
  const cant = parseInt(document.getElementById("pCant").value || "1", 10);
  if (isNaN(precio) || precio <= 0) return alert("Ingresa un precio válido.");
  presu.push({ nombre, precio, cant });
  localStorage.setItem("rc_presu", JSON.stringify(presu));
  document.getElementById("pNombre").value = "";
  document.getElementById("pPrecio").value = "";
  document.getElementById("pCant").value = "1";
  renderPresu();
}
function quitarPresu(idx) {
  presu.splice(idx, 1);
  localStorage.setItem("rc_presu", JSON.stringify(presu));
  renderPresu();
}
function limpiarPresu() {
  if (!presu.length) return;
  if (confirm("¿Limpiar todos los ítems del presupuesto?")) {
    presu = []; localStorage.setItem("rc_presu", "[]"); renderPresu();
  }
}
function calcularDatosPresu() {
  const totalLista = presu.reduce((a, b) => a + b.precio * b.cant, 0);
  const dto = parseFloat(document.getElementById("dtoContado").value || "0");
  const rec = parseFloat(document.getElementById("recargoCuotas").value || "0");
  const contado = totalLista * (1 - dto / 100);
  const financiado = totalLista * (1 + rec / 100);
  return { totalLista, dto, rec, contado, financiado, c3: financiado / 3, c6: financiado / 6, c12: financiado / 12, usdBlue: contado / tasas.blue };
}
function renderPresu() {
  const cont = document.getElementById("listaPresu");
  cont.innerHTML = presu.length ? "" : '<p style="color:#64748b;font-size:0.85rem;text-align:center;">Sin productos aún.</p>';
  presu.forEach((p, i) => {
    cont.innerHTML += `<div class="item"><div><strong>${p.nombre}</strong><br><small style="color:#94a3b8;">${p.cant} x ${fmtARS(p.precio)}</small></div><div><strong>${fmtARS(p.precio * p.cant)}</strong> <button class="btn-sm" style="background:#7f1d1d;margin-left:6px;" onclick="quitarPresu(${i})">✕</button></div></div>`;
  });
  const d = calcularDatosPresu();
  document.getElementById("resumenPresu").innerHTML = `
    <div style="font-size:0.82rem;color:#94a3b8;">Precio Lista: <strong>${fmtARS(d.totalLista)}</strong></div>
    <div class="big-num">Contado (-${d.dto}%): ${fmtARS(d.contado)}</div>
    <div style="font-size:0.85rem;color:#7dd3fc;">Equivalente Dólar Blue: <strong>US$ ${d.usdBlue.toFixed(2)}</strong></div>
    <hr style="border:0;border-top:1px solid #334155;margin:8px 0;">
    <div style="font-size:0.84rem;color:#cbd5e1;">
      • <strong>3 cuotas</strong> de ${fmtARS(d.c3)}<br>
      • <strong>6 cuotas</strong> de ${fmtARS(d.c6)}<br>
      • <strong>12 cuotas</strong> de ${fmtARS(d.c12)} <small style="color:#94a3b8;">(Total ${fmtARS(d.financiado)})</small>
    </div>`;
}
function enviarPresuWhatsApp() {
  if (!presu.length) return alert("Agrega productos primero.");
  const d = calcularDatosPresu();
  let txt = `🇦🇷 *PRESUPUESTO - RindeCompras AR*\n📅 ${new Date().toLocaleDateString("es-AR")}\n\n`;
  presu.forEach(p => { txt += `• ${p.nombre} (${p.cant} x ${fmtARS(p.precio)}) = ${fmtARS(p.precio * p.cant)}\n`; });
  txt += `\n🏷️ Precio Lista: ${fmtARS(d.totalLista)}\n💵 *CONTADO / TRANSF (-${d.dto}%): ${fmtARS(d.contado)}* (US$ ${d.usdBlue.toFixed(2)} Blue)\n💳 *Opciones Financiadas:*\n  - 3 cuotas de ${fmtARS(d.c3)}\n  - 6 cuotas de ${fmtARS(d.c6)}\n  - 12 cuotas de ${fmtARS(d.c12)}`;
  navigator.clipboard?.writeText(txt);
  if (confirm(txt + "\n\n✅ ¡Copiado! ¿Abrir WhatsApp para enviarlo?")) {
    window.open("https:" + "//wa." + "me/?text=" + encodeURIComponent(txt), "_blank");
  }
}

function agregarSuper() {
  const nombre = document.getElementById("sNombre").value.trim() || "Artículo";
  const precio = parseFloat(document.getElementById("sPrecio").value);
  if (isNaN(precio) || precio <= 0) return alert("Ingresa el precio del artículo.");
  superLista.push({ nombre, precio });
  localStorage.setItem("rc_super", JSON.stringify(superLista));
  document.getElementById("sNombre").value = "";
  document.getElementById("sPrecio").value = "";
  renderSuper();
}
function quitarSuper(idx) {
  superLista.splice(idx, 1);
  localStorage.setItem("rc_super", JSON.stringify(superLista));
  renderSuper();
}
function limpiarSuper() {
  superLista = []; localStorage.setItem("rc_super", "[]"); renderSuper();
}
function renderSuper() {
  const cont = document.getElementById("listaSuper");
  cont.innerHTML = superLista.length ? "" : '<p style="color:#64748b;font-size:0.85rem;text-align:center;">Changuito vacío.</p>';
  superLista.forEach((p, i) => {
    cont.innerHTML += `<div class="item"><span>${p.nombre}</span><div><strong>${fmtARS(p.precio)}</strong> <button class="btn-sm" style="background:#7f1d1d;margin-left:6px;" onclick="quitarSuper(${i})">✕</button></div></div>`;
  });
  const total = superLista.reduce((a, b) => a + b.precio, 0);
  const pct = parseFloat(document.getElementById("promoPct").value || "0");
  const tope = parseFloat(document.getElementById("promoTope").value || "0");
  const descuentoBruto = total * (pct / 100);
  const ahorroReal = tope > 0 ? Math.min(descuentoBruto, tope) : descuentoBruto;
  const compraOptima = pct > 0 && tope > 0 ? (tope / (pct / 100)) : 0;
  document.getElementById("resumenSuper").innerHTML = `
    <div style="font-size:0.84rem;color:#94a3b8;">Total en Góndola: <strong>${fmtARS(total)}</strong></div>
    <div style="font-size:0.95rem;color:#4ade80;font-weight:700;">Reintegro real aplicado: -${fmtARS(ahorroReal)}</div>
    <div class="big-num">Pagás Final: ${fmtARS(total - ahorroReal)}</div>
    ${compraOptima > 0 ? `<div style="font-size:0.78rem;color:#fde047;margin-top:4px;">💡 Tope óptimo de compra para esta promo: <strong>${fmtARS(compraOptima)}</strong></div>` : ""}`;
}

async function actualizarCotizaciones(avisar) {
  try {
    const res = await fetch("https:" + "//dolarapi." + "com/v1/dolares", { cache: "no-store" });
    const lista = await res.json();
    lista.forEach(d => {
      if (d.casa === "blue") tasas.blue = d.venta;
      if (d.casa === "oficial") tasas.oficial = d.venta;
      if (d.casa === "bolsa") tasas.mep = d.venta;
      if (d.casa === "tarjeta") tasas.tarjeta = d.venta;
      if (d.casa === "cripto") tasas.cripto = d.venta;
    });
    fechaTasas = "DolarApi en vivo (" + new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }) + ")";
    localStorage.setItem("rc_tasas", JSON.stringify(tasas));
    localStorage.setItem("rc_fecha_tasas", fechaTasas);
    renderPresu(); renderConversor();
    if (avisar) alert("✅ Cotizaciones de Argentina actualizadas.");
  } catch (e) {
    if (avisar) alert("⚠️ Sin conexión. Usando últimas tasas guardadas.");
  }
}

function renderConversor() {
  const monto = parseFloat(document.getElementById("montoConv").value || "0");
  const modo = document.getElementById("tipoConv").value;
  const pares = [
    ["Dólar Blue", tasas.blue],
    ["Dólar Oficial (BNA)", tasas.oficial],
    ["Dólar MEP / Bolsa", tasas.mep],
    ["Dólar Tarjeta", tasas.tarjeta],
    ["Dólar Cripto (USDT)", tasas.cripto],
    ["Real Brasileño (BRL)", tasas.brl],
  ];
  const grid = document.getElementById("gridTasas");
  grid.innerHTML = "";
  pares.forEach(([nombre, val]) => {
    const res = modo === "USD_ARS" ? fmtARS(monto * val) : "US$ " + (val ? (monto / val).toFixed(2) : "0.00");
    grid.innerHTML += `<div class="rate-card"><div style="font-size:0.75rem;color:#94a3b8;">${nombre} ($${val})</div><div style="font-size:1.05rem;font-weight:800;color:#38bdf8;margin-top:4px;">${res}</div></div>`;
  });
  document.getElementById("fechaTasas").textContent = "Fuente: " + fechaTasas;
}

(async () => {
  document.getElementById("deviceIdDisplay").textContent = obtenerDeviceId();
  if (await verificarLicencia()) {
    document.getElementById("lockScreen").classList.add("hidden");
  } else {
    const est = estadoPruebaGratis();
    if (est.activa) {
      document.getElementById("trialBanner").classList.remove("hidden");
      document.getElementById("trialText").textContent = `🎁 Prueba gratis: ${est.diasRestantes} ${est.diasRestantes === 1 ? "día restante" : "días restantes"}`;
    } else {
      document.getElementById("lockTitle").textContent = "🔒 Prueba de 3 días finalizada";
      document.getElementById("lockScreen").classList.remove("hidden");
    }
  }
  renderPresu(); renderSuper(); renderConversor();
  actualizarCotizaciones(false);
})();
