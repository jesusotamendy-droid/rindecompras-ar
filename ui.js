import { fmtARS } from './logic.js';

export function renderPresu(presu, tasas, dto, rec) {
  const cont = document.getElementById("listaPresu");
  if (!cont) return;
  cont.innerHTML = presu.length ? "" : '<p style="color:#64748b;font-size:0.85rem;text-align:center;">Sin productos aún.</p>';
  presu.forEach((p, i) => {
    cont.innerHTML += `<div class="item"><div><strong>${p.nombre}</strong><br><small style="color:#94a3b8;">${p.cant} x ${fmtARS(p.precio)}</small></div><div><strong>${fmtARS(p.precio * p.cant)}</strong> <button class="btn-sm" style="background:#7f1d1d;margin-left:6px;" onclick="quitarPresu(${i})">✕</button></div></div>`;
  });
}

export function renderSuper(superLista) {
  const cont = document.getElementById("listaSuper");
  if (!cont) return;
  cont.innerHTML = superLista.length ? "" : '<p style="color:#64748b;font-size:0.85rem;text-align:center;">Lista vacía.</p>';
  superLista.forEach((p, i) => {
    cont.innerHTML += `<div class="item"><span>${p.nombre}</span><div><strong>${fmtARS(p.precio)}</strong> <button class="btn-sm" style="background:#7f1d1d;margin-left:6px;" onclick="quitarSuper(${i})">✕</button></div></div>`;
  });
}

export function renderConversor(monto, modo, tasas, fecha) {
  const grid = document.getElementById("gridTasas");
  if (!grid) return;
  grid.innerHTML = "";
  const pares = [
    ["Dólar Blue", tasas.blue],
    ["Dólar Oficial (BNA)", tasas.oficial],
    ["Dólar MEP / Bolsa", tasas.mep],
    ["Dólar Tarjeta", tasas.tarjeta],
    ["Dólar Cripto (USDT)", tasas.cripto],
    ["Real Brasileño (BRL)", tasas.brl],
  ];
  pares.forEach(([nombre, val]) => {
    const res = modo === "USD_ARS" ? fmtARS(monto * val) : "US$ " + (val ? (monto / val).toFixed(2) : "0.00");
    grid.innerHTML += `<div class="rate-card"><div style="font-size:0.75rem;color:#94a3b8;">${nombre} ($${val})</div><div style="font-size:1.05rem;font-weight:800;color:#38bdf8;margin-top:4px;">${res}</div></div>`;
  });
  const fechaEl = document.getElementById("fechaTasas");
  if (fechaEl) fechaEl.textContent = "Fuente: " + fecha;
}
