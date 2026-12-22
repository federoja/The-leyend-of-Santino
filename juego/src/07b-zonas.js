// ---------- carga por zonas ----------
// Al arrancar se baja solo lo que se ve cerca. Lo demás (edificios, chicos, monstruos) deja su lugar
// reservado y llega cuando Santino, la cámara o el próximo objetivo quedan a menos de "r" metros.
//   PORLUGAR.agregar({ nombre, lugares: () => [[x, z]…], r: metros o función, si: condición opcional, cargar: async () => … })
const PORLUGAR = (() => {
  const cola = [], A_LA_VEZ = 3;
  let activos = 0, proximo = 0;
  const lejosEst = (x, z) => Number.isFinite(x) && Number.isFinite(z);
  // desde dónde se mide: Santino, la cámara, a dónde va y lo que muestran las próximas escenas
  function puntos() {
    const l = [[J.x, J.z], [camera.position.x, camera.position.z]];
    if (!jugando && P.descanso) l.push([P.descanso.x, P.descanso.z]);
    const vuelo = window.__AVION?.vuelo; if (vuelo) l.push([vuelo.b.x, vuelo.b.z]); // la isla de llegada, apenas despega
    if (P.enTorre || P.torre) l.push(TORRE);
    if (P.vocales.length >= 4 || P.lapiz && !P.regla) l.push(MESETA);
    if (P.jefeMontana && !P.jefeValle) l.push(PATIO);
    try { const d = jugando && destino(); if (d) l.push(d); } catch (e) { /* todavía no hay objetivo */ }
    return l.filter(([x, z]) => lejosEst(x, z));
  }
  function distancia(e, ps) {
    if (e.pedido || e.si && !e.si() || performance.now() < (e.desde || 0)) return Infinity;
    let d = Infinity;
    for (const [x, z] of e.lugares()) for (const [a, b] of ps) d = Math.min(d, Math.hypot(x - a, z - b));
    return d;
  }
  function traer(e) {
    if (e.pedido) return e.prom;
    e.pedido = true; activos++;
    e.cargar().then(() => { e.listo = true; cola.splice(cola.indexOf(e), 1); e.avisar(); }, (error) => {
      // sin señal: se vuelve a intentar cada vez más espaciado; mientras tanto el juego sigue
      e.fallas = (e.fallas || 0) + 1; e.pedido = false; e.desde = performance.now() + Math.min(30, 2 ** e.fallas) * 1000;
      if (e.fallas < 3) console.warn("No llegó", e.nombre, error);
    }).finally(() => activos--);
    return e.prom;
  }
  function agregar(e) { e.prom = new Promise((r) => (e.avisar = r)); cola.push(e); return e.prom; }
  // se mira dos veces por segundo y se trae primero lo más cercano
  function tick(ahora) {
    if (ahora < proximo || !cola.length) return;
    proximo = ahora + 450;
    const ps = puntos(), l = [];
    for (const e of cola) { const d = distancia(e, ps); if (d <= (typeof e.r === "function" ? e.r() : e.r)) l.push([d, e]); }
    l.sort((a, b) => a[0] - b[0]);
    for (const [, e] of l) { if (activos >= A_LA_VEZ) break; traer(e); }
  }
  // espera lo que esté a menos de "r" metros de esos puntos, pero nunca más de "max" ms
  function cerca(ps, r, max = 15000) {
    const l = cola.filter((e) => e.pedido || distancia(e, ps) <= Math.min(r, typeof e.r === "function" ? e.r() : e.r));
    return Promise.race([Promise.all(l.map(traer)), new Promise((s) => setTimeout(s, max))]);
  }
  const todo = () => Promise.race([Promise.all([...cola].map(traer)), new Promise((s) => setTimeout(s, 60000))]);
  // si lo que falta tarda, se muestra la misma pantalla de carga del comienzo
  async function tapar(prom) {
    let el; const reloj = setTimeout(() => {
      el = document.createElement("div"); el.id = "carga"; el.innerHTML = "<div>Cargando la aventura<b>.</b><b>.</b><b>.</b></div>"; document.body.append(el);
    }, 180);
    await Promise.all([prom, api.preparado]); clearTimeout(reloj);
    if (el) { el.classList.add("sale"); setTimeout(() => el.remove(), 700); }
  }
  // la salita se usa en el comienzo y en el final
  const usaSala = () => !P.intro || P.llaveGrande || P.torre || cine.lugar === "sala";
  const sala = () => Promise.race([Promise.all(cola.filter((e) => e.sala).map(traer)), new Promise((s) => setTimeout(s, 15000))]);
  const api = { agregar, tick, cerca, todo, tapar, sala, usaSala, puntos, cola, preparado: null, get activos() { return activos; } };
  return api;
})();
const lugarDe = (o) => { o.updateWorldMatrix(true, false); return [o.matrixWorld.elements[12], o.matrixWorld.elements[14]]; };

// Edificios de una zona: devuelve geometrías vacías que se completan solas cuando llega el archivo.
function piezasDe(url, x, z, r, si) {
  const huecos = new Map(), arreglos = new Map(), avisos = [];
  const llegada = PORLUGAR.agregar({ nombre: url, lugares: () => [[x, z]], r, si, cargar: async () => {
    const g = (await loader.loadAsync(url)).scene, mias = new Set(huecos.values());
    for (const [id, { geometry: geo }] of huecos) {
      const real = g.getObjectByName(id)?.geometry;
      if (!real) { console.warn("Falta la pieza", id, "en", url); continue; }
      for (const a in real.attributes) geo.setAttribute(a, real.attributes[a]);
      geo.setIndex(real.index);
      arreglos.get(id)?.(geo);
      geo.boundingBox = null; geo.boundingSphere = null; geo.computeBoundingSphere();
    }
    const geos = new Set([...mias].map((h) => h.geometry));
    const medir = (raiz) => raiz.traverse((o) => { if (o.isInstancedMesh && geos.has(o.geometry)) o.boundingSphere = null; });
    medir(scene); for (const fn of avisos) fn(medir);
  } });
  return {
    llegada, alLlegar: (fn) => avisos.push(fn), ajustar: (id, fn) => arreglos.set(id, fn),
    getObjectByName(id) {
      if (!huecos.has(id)) {
        const geometry = new THREE.BufferGeometry();
        geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), -Infinity); // vacía: no se dibuja
        huecos.set(id, { geometry });
      }
      return huecos.get(id);
    },
  };
}
