// ---------- minimapa: el mundo de verdad, visto de arriba ----------
// Se pinta una sola vez, de a pocas filas por vuelta para no trabar el juego, con las mismas cuentas que el piso 3D.
// Después cada cuadro solo recorta el pedazo que rodea a Santino. El norte queda arriba.
const MINIMAPA = (() => {
  const X0 = -320, X1 = 362, Z0 = -346, Z1 = 62, PASO = 2.5, ESC = 2, VISTA = 60; // metros; VISTA: lo que se ve del centro al borde
  const NX = Math.ceil((X1 - X0) / PASO), NZ = Math.ceil((Z1 - Z0) / PASO);
  const crear = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const vista = crear(240, 240), ctx = vista.getContext("2d");
  vista.id = "mapa-mundo"; vista.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; vista.hidden = true;
  elMapa.prepend(vista);
  const meta = document.createElement("span"); meta.className = "meta"; meta.hidden = true; elMapa.append(meta);
  document.head.insertAdjacentHTML("beforeend", `<style>
    canvas[hidden]{display:none}
    #mapa span.yo{width:calc(var(--k)*16px);height:calc(var(--k)*20px);filter:drop-shadow(0 1px 1px rgba(0,0,0,.55));z-index:3;
      background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 38 46'%3E%3Cpath d='M19 4 34 40 19 32 4 40Z' fill='%23e8362f' stroke='%23fff' stroke-width='5' stroke-linejoin='round'/%3E%3C/svg%3E") center/contain no-repeat}
    #mapa span.lu{width:calc(var(--k)*19px);height:calc(var(--k)*19px);filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 1px 1px rgba(0,0,0,.5))}
    #mapa span.lu.lejos{width:calc(var(--k)*14px);height:calc(var(--k)*14px);opacity:1}
    #mapa span.meta{width:calc(var(--k)*21px);height:calc(var(--k)*21px);background:url(hud/estrella.webp) center/contain no-repeat;filter:drop-shadow(0 0 1.5px #5a2c00) drop-shadow(0 0 2px #fff);z-index:2;animation:meta-late .8s ease-in-out infinite alternate}
    #mapa span.meta[hidden]{display:none}
    @keyframes meta-late{to{scale:1.22}}
    @media (prefers-reduced-motion:reduce){#mapa span.meta{animation:none}}
  </style>`);

  let base = null, fila = 0, mundo = null, hecho = ""; // base: piso en baja; mundo: piso + árboles + caminos
  const px = (x) => (x - X0) * ESC, pz = (z) => (z - Z0) * ESC;
  function filas(n) {
    if (!base) base = crear(NX, NZ);
    const c = base.getContext("2d"), alto = Math.min(n, NZ - fila), im = c.createImageData(NX, alto), d = im.data;
    const k = new THREE.Color(), pasto = new THREE.Color(0x69b552), claro = new THREE.Color(0x9fd163), arena = new THREE.Color(0xf0dfa0), agua = new THREE.Color(0x3fb2dd), hondo = new THREE.Color(0x2b8fc9), orilla = new THREE.Color();
    for (let j = 0; j < alto; j++) for (let i = 0; i < NX; i++) {
      const x = X0 + (i + .5) * PASO, z = Z0 + (fila + j + .5) * PASO, h = hT(x, z);
      k.copy(pasto).lerp(claro, .5 + .5 * Math.sin(x * .05 + Math.sin(z * .04) * 2)); k.lerp(arena, 1 - smooth(-6.9, -6, h)); tintaSuelo(x, z, h, k);
      if (h < -6.6) k.lerp(orilla.copy(agua).lerp(hondo, 1 - smooth(-11, -7.6, h)), 1 - smooth(-7.25, -6.6, h)); // la costa se funde: si no, queda en escalones
      k.convertLinearToSRGB();
      const o = (j * NX + i) * 4; d[o] = k.r * 255; d[o + 1] = k.g * 255; d[o + 2] = k.b * 255; d[o + 3] = 255;
    }
    c.putImageData(im, 0, fila); fila += alto;
  }
  function terminar() {
    mundo = crear(Math.round((X1 - X0) * ESC), Math.round((Z1 - Z0) * ESC));
    const c = mundo.getContext("2d"); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
    c.drawImage(base, 0, 0, mundo.width, mundo.height); base.width = base.height = 0; base = null;
    const disco = (x, z, r, color, borde, w = 2) => { c.beginPath(); c.arc(px(x), pz(z), r * ESC, 0, 7); c.fillStyle = color; c.fill(); if (borde) { c.strokeStyle = borde; c.lineWidth = w; c.stroke(); } };
    disco(PATIO[0], PATIO[1], 20, "#e9b978", "#a8683a", 3); disco(MESETA[0], MESETA[1], 24, "#f1f7ff", "#a9bfdc", 3); disco(TORRE[0], TORRE[1], 22, "#d9d0e6", "#75679a", 3);
    // caminos: borde oscuro y arriba la tierra clara
    c.lineJoin = c.lineCap = "round";
    const trazos = [Array.from({ length: 138 }, (_, i) => [pathX(14 - i * 2), 14 - i * 2]), ...CAMINITOS.map((ps) => {
      const v = new THREE.CatmullRomCurve3(ps.map(([x, z]) => new THREE.Vector3(x, 0, z))); return v.getSpacedPoints(Math.ceil(v.getLength() / 3)).map((p) => [p.x, p.z]); })];
    for (const [ancho, color] of [[6, "#a8743c"], [4.2, "#ffe7ac"]]) {
      c.lineWidth = ancho * ESC; c.strokeStyle = color; c.beginPath();
      // sobre el agua no hay camino: ahí van los puentes
      for (const t of trazos) { let sigue = false; for (const [x, z] of t) { if (hT(x, z) < -6.93) { sigue = false; continue; } c[sigue ? "lineTo" : "moveTo"](px(x), pz(z)); sigue = true; } }
      c.stroke();
    }
    for (const q of colisiones) {
      if (hT(q.x, q.z) < -6.93 || q.montes) continue;
      if (q.tipo === "arbol") disco(q.x, q.z, 1.9, "#3f8f45", "#2c6b38", 1.5);
      else if (q.tipo !== "roca" && q.r >= 2.5 && q.r < 8) disco(q.x, q.z, q.r, "#d9704a", "#8a3b2a", 2);
    }
  }
  function puente(a, b, k, color) {
    ctx.lineCap = "butt"; for (const [w, col] of [[5.4, "#6b3f1e"], [3.4, color]]) { ctx.lineWidth = w * k; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  }
  // Devuelve los metros que se ven del centro al borde.
  function pintar(tapado) {
    if (!mundo) { filas(8); if (fila >= NZ) terminar(); }
    const listo = !!mundo && !tapado; if (vista.hidden === listo) vista.hidden = !listo;
    if (!listo) return VISTA;
    const clave = J.x.toFixed(1) + J.z.toFixed(1) + P.fin1 + PUENTES2.filter((p) => p.activo()).length;
    if (clave === hecho) return VISTA; hecho = clave;
    const k = 120 / VISTA; // puntos del dibujo por metro
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#2b8fc9"; ctx.fillRect(0, 0, 240, 240);
    ctx.setTransform(k / ESC, 0, 0, k / ESC, 120 - px(J.x) * k / ESC, 120 - pz(J.z) * k / ESC); ctx.drawImage(mundo, 0, 0);
    ctx.setTransform(k, 0, 0, k, 120 - J.x * k, 120 - J.z * k);
    if (P.fin1) puente(PUENTE.a, PUENTE.b, 1, "#ffcf4d");
    for (const p of PUENTES2) if (p.activo()) puente(p.a, p.b, 1, "#d69a55");
    return VISTA;
  }
  // La estrella marca adónde hay que ir; si queda lejos, espera en el borde de ese lado.
  function objetivo(d, V) {
    const p = d && (AVION.parada(d) || d); if (meta.hidden !== !p) meta.hidden = !p;
    if (!p) return;
    let x = (p[0] - J.x) / V, z = (p[1] - J.z) / V; const m = Math.hypot(x, z);
    if (m > .74) { x *= .74 / m; z *= .74 / m; }
    meta.style.left = 50 + x * 50 + "%"; meta.style.top = 50 + z * 50 + "%";
  }
  return { pintar, objetivo, vista, meta, VISTA, get mundo() { return mundo; } };
})();
