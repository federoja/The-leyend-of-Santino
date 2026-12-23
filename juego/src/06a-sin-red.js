// ---------- jugar sin internet ----------
// juego/sw.js guarda lo que se va usando. Con el botón de Opciones se baja todo: primero el juego y al final los videos.
// Cuando sale una versión nueva, quien ya lo tenía guardado baja solo lo que cambió, sin tocar nada.
const SINRED = (() => {
  const VERSION = document.querySelector('meta[name="version"]')?.content || "", PESO = (document.querySelector('meta[name="peso"]')?.content || "").split(" ")[window.__LIVIANO ? 0 : 1];
  const enCasa = /^(localhost|127\.)/.test(location.hostname) && !/[?&]sinred/.test(location.search); // al desarrollar no se guarda nada
  const puede = "serviceWorker" in navigator && "caches" in window && window.isSecureContext && !PRUEBA && !PASEO && !VISITA && !enCasa;
  const CAJA = "santino-sin-red", RAIZ = new URL("../", location.href.split(/[?#]/)[0]).href;
  const est = { fase: "no", hecho: 0, total: 0 }; // no · baja · listo · falla · lleno · vieja
  if (puede && OP.sinred === VERSION) est.fase = "listo";
  let cambio = () => {}, traba = null;
  const fase = (f) => { est.fase = f; cambio(); };
  const decirle = (tipo) => new Promise(async (listo) => {
    const r = await navigator.serviceWorker.ready, c = new MessageChannel(); c.port1.onmessage = (e) => listo(e.data); setTimeout(listo, 20000, false);
    r.active.postMessage({ tipo, v: VERSION }, [c.port2]);
  });
  const despierta = async () => { try { if (est.fase === "baja" && !document.hidden) traba = await navigator.wakeLock?.request("screen"); } catch {} }; // si se apaga la pantalla, el iPhone corta la bajada
  document.addEventListener("visibilitychange", despierta);

  async function guardar(callado = false) {
    if (!puede || est.fase === "baja") return;
    est.hecho = est.total = 0; fase("baja"); despierta();
    try {
      if (!callado) navigator.storage?.persist?.().catch(() => {});
      const l = await (await fetch("archivos.json?t=" + Date.now(), { cache: "no-store" })).json();
      if (l.v !== VERSION || !await decirle("hola")) return fase("vieja");
      const c = await caches.open(CAJA), ya = new Set((await c.keys()).map((k) => k.url)), todos = l.archivos.filter((a) => a[3] === "" || a[3] === "v" || a[3] === (window.__LIVIANO ? "l" : "n"));
      const faltan = []; for (const [ruta, h, bytes] of todos) { const u = RAIZ + encodeURI(ruta) + "?h=" + h; est.total += bytes; if (ya.has(u)) est.hecho += bytes; else faltan.push([u, bytes]); }
      let i = 0, error = null, pintado = 0;
      const bajar = async () => {
        while (i < faltan.length && !error) {
          const [u, bytes] = faltan[i++];
          for (let intento = 0; ; intento++) {
            try { const r = await fetch(u); if (!r.ok) throw new Error(r.status); await c.put(u, r); break; }
            catch (e) { if (e.name === "QuotaExceededError" || intento >= 3) { error = e; return; } await esperar(1500 * (intento + 1)); }
          }
          est.hecho += bytes; if (performance.now() - pintado > 250) { pintado = performance.now(); cambio(); }
        }
      };
      await Promise.all([bajar(), bajar(), bajar()]);
      if (error) return fase(error.name === "QuotaExceededError" ? "lleno" : "falla");
      if (!await decirle("completa")) return fase("falla");
      OP.sinred = VERSION; guardarOP(); fase("listo");
    } catch { fase("falla"); } finally { traba?.release?.().catch(() => {}); traba = null; }
  }
  async function arrancar() {
    if (!puede) return;
    try {
      await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }); await decirle("hola");
      if (OP.sinred && OP.sinred !== VERSION && navigator.onLine) guardar(true);
    } catch (e) { console.warn("No se puede guardar para jugar sin internet", e); }
  }
  const cartel = () => {
    const p = est.total ? Math.min(99, Math.floor(est.hecho / est.total * 100)) : 0;
    return { no: ["SIN INTERNET", `GUARDAR · ${PESO} MB`], baja: [`GUARDANDO ${p}%`, "NO CIERRES EL JUEGO"], listo: ["SIN INTERNET: SÍ", "YA ESTÁ GUARDADO"],
      falla: ["SE CORTÓ", "TOCÁ PARA SEGUIR"], lleno: ["NO HAY LUGAR", "LIBERÁ ESPACIO Y PROBÁ"], vieja: ["HAY UNA NUEVA", "CERRÁ Y VOLVÉ A ABRIR"] }[est.fase];
  };
  // los videos se ven desde lo guardado solo si está todo: los demás van directo a internet
  const video = (u) => (puede && est.fase === "listo" && navigator.serviceWorker.controller ? u + "?guardado=1" : u);
  return { puede, est, guardar, arrancar, cartel, video, VERSION, alCambiar: (f) => (cambio = f) };
})();
