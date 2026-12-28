export function fmtARS(n) {
  return "$" + Number(n || 0).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function calcularDatosPresu(presu, tasas, dto, rec) {
  const totalLista = presu.reduce((a, b) => a + b.precio * b.cant, 0);
  const contado = totalLista * (1 - dto / 100);
  const financiado = totalLista * (1 + rec / 100);
  return {
    totalLista,
    contado,
    financiado,
    c3: financiado / 3,
    c6: financiado / 6,
    c12: financiado / 12,
    usdBlue: contado / tasas.blue
  };
}

export function calcularSuper(superLista, pct, tope) {
  const total = superLista.reduce((a, b) => a + b.precio, 0);
  const descuentoBruto = total * (pct / 100);
  const ahorroReal = tope > 0 ? Math.min(descuentoBruto, tope) : descuentoBruto;
  return { total, ahorroReal, final: total - ahorroReal, compraOptima: pct > 0 && tope > 0 ? (tope / (pct / 100)) : 0 };
}

export async function fetchTasas() {
  const res = await fetch("https:" + "//dolarapi." + "com/v1/dolares", { cache: "no-store" });
  return await res.json();
}
