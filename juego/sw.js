// Jugar sin internet. Este archivo no sabe nada del juego: sirve lo guardado según la lista archivos.json
// (la arma herramientas/sinred.py), donde cada archivo tiene la huella de su contenido.
// - Con internet: la página siempre es la última publicada, con su lista. Lo que no cambió sale de lo guardado.
// - Sin internet: se abre la última versión que quedó completa; si no hay, la última que se usó.
const CAJA = "santino-sin-red", AQUI = self.registration.scope, RAIZ = new URL("../", AQUI).href, BASE = decodeURI(new URL(RAIZ).pathname);
let lista = null, abriendo = null;
const clave = (n) => AQUI + "__guardado/" + n, dirigir = (ruta, h) => RAIZ + encodeURI(ruta) + "?h=" + h;
const poner = async (n, t) => (await caches.open(CAJA)).put(clave(n), new Response(t));
const leer = async (n) => { const r = await (await caches.open(CAJA)).match(clave(n)); return r ? r.text() : null; };

async function activar(v) {
  const t = await leer("lista-" + v); if (!t) return false;
  const l = JSON.parse(t); lista = { v, mapa: new Map(l.archivos.map((a) => [a[0], a[1]])) }; return true;
}
// el navegador apaga y prende este archivo cuando quiere: al volver se recupera la versión que se estaba usando
const asegurar = () => lista ? null : abriendo ||= leer("activa").then((v) => v && activar(v)).finally(() => (abriendo = null));

async function ultima() {
  const t = "?t=" + Date.now(), [a, p] = await Promise.all([fetch(AQUI + "archivos.json" + t, { cache: "no-store" }), fetch(AQUI + t, { cache: "no-store" })]);
  if (!a.ok || !p.ok) throw new Error("sin respuesta");
  const [archivos, pagina] = await Promise.all([a.text(), p.text()]), v = JSON.parse(archivos).v;
  if (!pagina.includes(`name="version" content="${v}"`)) throw new Error("se está publicando"); // página y lista de versiones distintas
  return { v, archivos, pagina };
}
async function usar({ v, archivos, pagina }) { await poner("lista-" + v, archivos); await poner("pagina-" + v, pagina); await poner("activa", v); await activar(v); }

// borra lo que ya no usa ni la versión de ahora ni la última completa
async function limpiar() {
  const c = await caches.open(CAJA), sirven = new Set([await leer("activa"), await leer("completa")]), quedan = new Set([clave("activa"), clave("completa")]);
  for (const v of sirven) { const t = v && await leer("lista-" + v); if (!t) continue; quedan.add(clave("lista-" + v)).add(clave("pagina-" + v)); for (const a of JSON.parse(t).archivos) quedan.add(dirigir(a[0], a[1])); }
  for (const k of await c.keys()) if (!quedan.has(k.url)) await c.delete(k);
}

const html = (t) => new Response(t, { headers: { "Content-Type": "text/html; charset=utf-8" } });
async function abrir(e) {
  const nueva = navigator.onLine === false ? null : await Promise.race([ultima().catch(() => null), new Promise((r) => setTimeout(r, 4000, null))]);
  if (nueva) { try { await usar(nueva); e.waitUntil(limpiar()); } catch { lista = null; } return html(nueva.pagina); } // sin lugar para guardar, igual se juega
  for (const v of [await leer("completa"), await leer("activa")]) if (v) {
    const p = await leer("pagina-" + v); if (p && await activar(v)) { await poner("activa", v); return html(p); }
  }
  return fetch(e.request);
}
async function dar(e, ruta) {
  await asegurar(); const h = lista?.mapa.get(ruta); if (!h) return fetch(e.request);
  const c = await caches.open(CAJA), u = dirigir(ruta, h), ya = await c.match(u); if (ya) return ya;
  try {
    const r = await fetch(u); if (r.ok) { const copia = r.clone(); e.waitUntil(c.put(u, copia).catch(() => {})); } return r;
  } catch (err) { const otra = await c.match(RAIZ + encodeURI(ruta), { ignoreSearch: true }); if (otra) return otra; throw err; }
}
// el reproductor pide los videos de a pedazos
async function video(e, ruta) {
  await asegurar(); const h = lista?.mapa.get(ruta), r = h && await (await caches.open(CAJA)).match(dirigir(ruta, h)); if (!r) return Response.error();
  const b = await r.blob(), total = b.size, m = /bytes=(\d*)-(\d*)/.exec(e.request.headers.get("range") || ""), tipo = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes" };
  if (!m) return new Response(b, { headers: { ...tipo, "Content-Length": total } });
  const de = m[1] ? +m[1] : Math.max(0, total - +m[2]), a = m[1] && m[2] ? Math.min(+m[2], total - 1) : total - 1;
  if (de > a) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
  return new Response(b.slice(de, a + 1, "video/mp4"), { status: 206, headers: { ...tipo, "Content-Range": `bytes ${de}-${a}/${total}`, "Content-Length": a - de + 1 } });
}

addEventListener("install", () => self.skipWaiting());
addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
addEventListener("fetch", (e) => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || !e.request.url.startsWith(RAIZ) || u.pathname.includes("/__guardado/") || u.searchParams.has("h") || u.searchParams.has("t")) return;
  const ruta = decodeURI(u.pathname).slice(BASE.length);
  if (e.request.mode === "navigate" && /^juego\/(index\.html)?$/.test(ruta)) { if (!/[?&](prueba|paseo|mision|cine)/.test(u.search)) e.respondWith(abrir(e)); return; }
  if (ruta.endsWith(".mp4")) { if (u.searchParams.has("guardado")) e.respondWith(video(e, ruta)); return; } // los demás van directo a internet
  e.respondWith(dar(e, ruta));
});
// la página avisa qué versión es (la primera vez todavía no pasó por acá) y cuándo quedó completa
addEventListener("message", (e) => {
  const { tipo, v } = e.data || {}, listo = (r) => e.ports[0]?.postMessage(r);
  e.waitUntil((async () => {
    if (tipo === "hola") { if (await leer("lista-" + v)) { if (lista?.v !== v) { await poner("activa", v); await activar(v); } return listo(true); } const n = await ultima(); if (n.v !== v) return listo(false); await usar(n); return listo(true); }
    if (tipo === "completa") { await poner("completa", v); await limpiar(); return listo(true); }
  })().catch(() => listo(false)));
});
