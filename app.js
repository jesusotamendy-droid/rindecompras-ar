import * as Security from './security.js';
import * as Logic from './logic.js';
import * as UI from './ui.js';

const WA_VENTAS = "584148484882";
const TRIAL_DIAS = 3;

let presu = JSON.parse(localStorage.getItem("rc_presu") || "[]");
let superLista = JSON.parse(localStorage.getItem("rc_super") || "[]");
let tasas = JSON.parse(localStorage.getItem("rc_tasas") || '{"blue":1250,"oficial":1080,"mep":1220,"tarjeta":1404,"cripto":1245,"ccl":1235}');
let fechaTasas = localStorage.getItem("rc_fecha_tasas") || "Referencia local offline";

window.verTab = function(n) {
  [1, 2, 3].forEach(i => {
    document.getElementById("tab" + i).classList.toggle("hidden", i !== n);
    document.getElementById("tabBtn" + i).classList.toggle("active", i === n);
  });
};

window.abrirModalActivacion = () => {
  document.getElementById("btnVolverPrueba").classList.remove("hidden");
  document.getElementById("lockScreen").classList.remove("hidden");
};

window.cerrarModalActivacion = () => { document.getElementById("lockScreen").classList.add("hidden"); };

window.pedirActivacionWhatsApp = () => {
  const msg = `Hola, quiero activar mi licencia de *RindeCompras AR*.\nMi código único es: *${Security.obtenerDeviceId()}*`;
  window.open("https:" + "//wa." + "me/" + WA_VENTAS + "?text=" + encodeURIComponent(msg), "_blank");
};

window.pegarClave = async () => {
  try { document.getElementById("licenseInput").value = await navigator.clipboard.readText(); }
  catch (e) { alert("Mantén presionado el cuadro y selecciona Pegar."); }
};

window.activarLicencia = async () => {
  const val = document.getElementById("licenseInput").value.trim().toUpperCase();
  if (await Security.validarClave(val)) {
    localStorage.setItem("bcv_license", val);
    document.getElementById("lockScreen").classList.add("hidden");
    document.getElementById("trialBanner").classList.add("hidden");
    alert("✅ ¡RindeCompras AR activada con éxito!");
  } else {
    alert("❌ Clave inválida o vencida para " + Security.obtenerDeviceId());
  }
};

window.agregarPresu = () => {
  const nombre = document.getElementById("pNombre").value.trim() || "Ítem";
  const precio = parseFloat(document.getElementById("pPrecio").value);
  const cant = parseInt(document.getElementById("pCant").value || "1", 10);
  if (isNaN(precio) || precio <= 0) return alert("Ingresa un precio válido.");
  presu.push({ nombre, precio, cant });
  localStorage.setItem("rc_presu", JSON.stringify(presu));
  document.getElementById("pNombre").value = "";
  document.getElementById("pPrecio").value = "";
  document.getElementById("pCant").value = "1";
  renderizarPresupuesto();
};

window.quitarPresu = (idx) => {
  presu.splice(idx, 1);
  localStorage.setItem("rc_presu", JSON.stringify(presu));
  renderizarPresupuesto();
};

window.limpiarPresu = () => {
  if (!presu.length) return;
  if (confirm("¿Limpiar todos los ítems del presupuesto?")) {
    presu = []; localStorage.setItem("rc_presu", "[]"); renderizarPresupuesto();
  }
};

window.renderPresu = function renderizarPresupuesto() {
  UI.renderPresu(presu, tasas, parseFloat(document.getElementById("dtoContado").value || "0"), parseFloat(document.getElementById("recargoCuotas").value || "0"));
  const dto = parseFloat(document.getElementById("dtoContado").value || "0");
  const rec = parseFloat(document.getElementById("recargoCuotas").value || "0");
  const d = Logic.calcularDatosPresu(presu, tasas, dto, rec);
  document.getElementById("resumenPresu").innerHTML = `
    <div style="font-size:0.82rem;color:#94a3b8;">Precio Lista: <strong>${Logic.fmtARS(d.totalLista)}</strong></div>
    <div class="big-num">Contado (-${dto}%): ${Logic.fmtARS(d.contado)}</div>
    <div style="font-size:0.85rem;color:#7dd3fc;">Equivalente Dólar Blue: <strong>US$ ${d.usdBlue.toFixed(2)}</strong></div>
    <hr style="border:0;border-top:1px solid #334155;margin:8px 0;">
    <div style="font-size:0.84rem;color:#cbd5e1;">
      • <strong>3 cuotas</strong> de ${Logic.fmtARS(d.c3)}<br>
      • <strong>6 cuotas</strong> de ${Logic.fmtARS(d.c6)}<br>
      • <strong>12 cuotas</strong> de ${Logic.fmtARS(d.c12)} <small style="color:#94a3b8;">(Total ${Logic.fmtARS(d.financiado)})</small>
    </div>`;
}

window.enviarPresuWhatsApp = () => {
  if (!presu.length) return alert("Agrega productos primero.");
  const dto = parseFloat(document.getElementById("dtoContado").value || "0");
  const rec = parseFloat(document.getElementById("recargoCuotas").value || "0");
  const d = Logic.calcularDatosPresu(presu, tasas, dto, rec);
  let txt = `🇦🇷 *PRESUPUESTO - RindeCompras AR*\n📅 ${new Date().toLocaleDateString("es-AR")}\n\n`;
  presu.forEach(p => { txt += `• ${p.nombre} (${p.cant} x ${Logic.fmtARS(p.precio)}) = ${Logic.fmtARS(p.precio * p.cant)}\n`; });
  txt += `\n🏷️ Precio Lista: ${Logic.fmtARS(d.totalLista)}\n💵 *CONTADO / TRANSF (-${dto}%): ${Logic.fmtARS(d.contado)}* (US$ ${d.usdBlue.toFixed(2)} Blue)\n💳 *Opciones Financiadas:*\n  - 3 cuotas de ${Logic.fmtARS(d.c3)}\n  - 6 cuotas de ${Logic.fmtARS(d.c6)}\n  - 12 cuotas de ${Logic.fmtARS(d.c12)}`;
  navigator.clipboard?.writeText(txt);
  if (confirm(txt + "\n\n✅ ¡Copiado! ¿Abrir WhatsApp para enviarlo?")) {
    window.open("https:" + "//wa." + "me/?text=" + encodeURIComponent(txt), "_blank");
  }
};

window.agregarSuper = () => {
  const nombre = document.getElementById("sNombre").value.trim() || "Artículo";
  const precio = parseFloat(document.getElementById("sPrecio").value);
  if (isNaN(precio) || precio <= 0) return alert("Ingresa el precio del artículo.");
  superLista.push({ nombre, precio });
  localStorage.setItem("rc_super", JSON.stringify(superLista));
  document.getElementById("sNombre").value = "";
  document.getElementById("sPrecio").value = "";
  renderizarSuper();
};

window.quitarSuper = (idx) => {
  superLista.splice(idx, 1);
  localStorage.setItem("rc_super", JSON.stringify(superLista));
  renderizarSuper();
};

window.limpiarSuper = () => {
  superLista = []; localStorage.setItem("rc_super", "[]"); renderizarSuper();
};

function renderizarSuper() {
  UI.renderSuper(superLista);
  const pct = parseFloat(document.getElementById("promoPct").value || "0");
  const tope = parseFloat(document.getElementById("promoTope").value || "0");
  const d = Logic.calcularSuper(superLista, pct, tope);
  document.getElementById("resumenSuper").innerHTML = `
    <div style="font-size:0.84rem;color:#94a3b8;">Total en Góndola: <strong>${Logic.fmtARS(d.total)}</strong></div>
    <div style="font-size:0.95rem;color:#4ade80;font-weight:700;">Reintegro real aplicado: -${Logic.fmtARS(d.ahorroReal)}</div>
    <div class="big-num">Pagás Final: ${Logic.fmtARS(d.final)}</div>
    ${d.compraOptima > 0 ? `<div style="font-size:0.78rem;color:#fde047;margin-top:4px;">💡 Tope óptimo de compra para esta promo: <strong>${Logic.fmtARS(d.compraOptima)}</strong></div>` : ""}`;
}
window.renderSuper = renderizarSuper;

window.actualizarCotizaciones = async (avisar) => {
  try {
    const lista = await Logic.fetchTasas();
    lista.forEach(d => {
      if (d.casa === "blue") tasas.blue = d.venta;
      if (d.casa === "oficial") tasas.oficial = d.venta;
      if (d.casa === "bolsa") tasas.mep = d.venta;
      if (d.casa === "tarjeta") tasas.tarjeta = d.venta;
      if (d.casa === "cripto") tasas.cripto = d.venta;
      if (d.casa === "contadoconliqui") tasas.ccl = d.venta;
    });
    fechaTasas = "DolarApi en vivo (" + new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }) + ")";
    localStorage.setItem("rc_tasas", JSON.stringify(tasas));
    localStorage.setItem("rc_fecha_tasas", fechaTasas);
    renderizarPresupuesto();
    renderizarConversor();
    if (avisar) alert("✅ Cotizaciones de Argentina actualizadas.");
  } catch (e) {
    if (avisar) alert("⚠️ Sin conexión. Usando últimas tasas guardadas.");
  }
};

function renderizarConversor() {
  UI.renderConversor(parseFloat(document.getElementById("montoConv").value || "0"), document.getElementById("tipoConv").value, tasas, fechaTasas);
}
window.renderConversor = renderizarConversor;

(async () => {
  document.getElementById("deviceIdDisplay").textContent = Security.obtenerDeviceId();
  if (await Security.verificarLicencia()) {
    document.getElementById("lockScreen").classList.add("hidden");
  } else {
    const est = Security.estadoPruebaGratis(TRIAL_DIAS);
    if (est.activa) {
      document.getElementById("trialBanner").classList.remove("hidden");
      document.getElementById("trialText").textContent = `🎁 Prueba gratis: ${est.diasRestantes} ${est.diasRestantes === 1 ? "día restante" : "días restantes"}`;
    } else {
      document.getElementById("lockTitle").textContent = "🔒 Prueba de 3 días finalizada";
      document.getElementById("lockScreen").classList.remove("hidden");
    }
  }
  renderizarPresupuesto(); renderizarSuper(); renderizarConversor();
  window.actualizarCotizaciones(false);
})();
