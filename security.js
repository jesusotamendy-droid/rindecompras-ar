const SECRET_KEY = "COTIZABCV_SECRET_2026";

export function obtenerDeviceId() {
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

export async function firmarHmac(texto) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(SECRET_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(texto));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 12).toUpperCase();
}

export async function validarClave(clave) {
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

export async function verificarLicencia() {
  return await validarClave(localStorage.getItem("bcv_license"));
}

export function estadoPruebaGratis(trialDias) {
  let inicio = parseInt(localStorage.getItem("bcv_trial_start") || "0", 10);
  if (!inicio) { inicio = Date.now(); localStorage.setItem("bcv_trial_start", String(inicio)); }
  const transcurridos = Math.floor((Date.now() - inicio) / 86400000);
  const restantes = Math.max(0, trialDias - transcurridos);
  return { activa: restantes > 0, diasRestantes: restantes };
}
