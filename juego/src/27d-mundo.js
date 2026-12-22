// ---------- etapa 5: el mundo con mas cosas ----------
// vasijas que se rompen, pasto alto que se corta, antorchas y cristales en la torre,
// lugares para orientarse (crayon gigante, arbol viejo, globo y faro) y seis tesoros escondidos.
// Lo repetido va en pocas llamadas de dibujo (InstancedMesh); lo quieto se funde con fundir().
const MUNDO = (() => {
  const D = new THREE.Object3D(), M4 = new THREE.Matrix4(), C = new THREE.Color(), V = new THREE.Vector3();
  const Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P0 = new THREE.Vector3();
  const az = mulberry32(5005), listo = { ya: false };
  const tiene = (id) => (P.tesoros || []).includes(id);
  const sopl = (...a) => SENTIR.soplo(...a), ton = (...a) => SENTIR.tono(...a);

  // ---- donde se puede poner algo: tierra firme, lejos de los choques, del camino y de lo importante
  let imp = [];
  function importantes() {
    const l = [...Object.values(LUG)];
    for (const b of borrones) l.push([b.cx ?? b.x, b.cz ?? b.z]);
    for (const a of arbustos) l.push([a.x, a.z]);
    for (const m of manzanos) l.push([m.x, m.z]);
    for (const s of SECRETOS) l.push([s.x, s.z], [s.fx ?? s.x, s.fz ?? s.z]);
    for (const f of MAS.sueltas || []) l.push([f.x, f.z]);
    for (const n of Object.values(NPC)) if (n && n.p) l.push([n.p.position.x, n.p.position.z]);
    return l;
  }
  function libre(x, z, r, conImp = true) {
    if (suelo(x, z) < -6.4 || hT(x, z) < -6.6 || aguaEn(x, z)) return false;
    if (enCamino(x, z, 1.3 + r)) return false;
    if (Math.hypot(x - 62, z + 128) < 22 || Math.hypot(x + 150, z + 237) < 18) return false; // el patio del Valle y el claro del Garabato
    for (const c of colisiones) if (Math.hypot(x - c.x, z - c.z) < c.r + r + 0.3) return false;
    if (conImp) for (const [px, pz] of imp) if (Math.hypot(x - px, z - pz) < r + 2.2) return false;
    return true;
  }
  function buscar(x, z, r, conImp = true) {
    if (libre(x, z, r, conImp)) return [x, z];
    for (let d = 1.5; d < 30; d += 1.5) for (let k = 0; k < 14; k++) {
      const a = k / 14 * Math.PI * 2 + d, nx = x + Math.cos(a) * d, nz = z + Math.sin(a) * d;
      if (libre(nx, nz, r, conImp)) return [nx, nz];
    }
    return null;
  }

  // ---- trozos que saltan: pedazos de vasija y hojitas de pasto, todos en un solo dibujo
  const NT = 96, trozos = [];
  const mTrozo = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshToonMaterial({ gradientMap }), NT);
  mTrozo.frustumCulled = false; mTrozo.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  for (let i = 0; i < NT; i++) { trozos.push({ vida: 0 }); mTrozo.setMatrixAt(i, M4.makeScale(0, 0, 0)); mTrozo.setColorAt(i, C.set(0xffffff)); }
  scene.add(mTrozo);
  let it = 0, huboTrozos = false;
  function trozo(x, y, z, vx, vy, vz, color, sx, sy, sz, vida = 1.6) {
    Object.assign(trozos[it], { x, y, z, vx, vy, vz, sx, sy, sz, vida, piso: suelo(x, z), rx: az() * 6, ry: az() * 6, wx: (az() - 0.5) * 18, wy: (az() - 0.5) * 18, quieto: false });
    mTrozo.setColorAt(it, C.set(color)); mTrozo.instanceColor.needsUpdate = true; it = (it + 1) % NT;
  }
  function tickTrozos(dt) {
    let algo = false;
    for (let i = 0; i < NT; i++) {
      const p = trozos[i]; if (p.vida <= 0) continue;
      algo = true; p.vida -= dt;
      if (p.vida <= 0) { mTrozo.setMatrixAt(i, M4.makeScale(0, 0, 0)); continue; }
      if (!p.quieto) {
        p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.wx * dt; p.ry += p.wy * dt;
        if (p.y < p.piso + p.sy * 0.5) {
          p.y = p.piso + p.sy * 0.5;
          if (Math.abs(p.vy) < 1.4) { p.quieto = true; p.rx = Math.round(p.rx / Math.PI) * Math.PI; } else { p.vy *= -0.35; p.vx *= 0.5; p.vz *= 0.5; p.wx *= 0.5; p.wy *= 0.5; }
        }
      }
      const k = Math.min(1, p.vida / 0.35);
      E.set(p.rx, p.ry, 0); Q.setFromEuler(E); S.set(p.sx * k, p.sy * k, p.sz * k); P0.set(p.x, p.y, p.z);
      mTrozo.setMatrixAt(i, M4.compose(P0, Q, S));
    }
    if (algo || huboTrozos) mTrozo.instanceMatrix.needsUpdate = true;
    huboTrozos = algo;
  }

  // ---- cofres de los tesoros
  function cofre(padre, x, y, z, giro, oro) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = giro; padre.add(g);
    part(g, new THREE.BoxGeometry(1.0, 0.6, 0.7), oro ? 0xd9a21a : 0x9a6a3a, [0, 0.3, 0]);
    const tapa = new THREE.Group(); tapa.position.set(0, 0.6, -0.35); g.add(tapa);
    part(tapa, new THREE.CylinderGeometry(0.35, 0.35, 1.0, 16, 1, false, 0, Math.PI), oro ? 0xe8b62a : 0xa8773f, [0, 0, 0.35], { r: [0, 0, Math.PI / 2] });
    part(g, new THREE.BoxGeometry(1.04, 0.1, 0.74), 0xffd24a, [0, 0.58, 0], { outline: false });
    part(g, new THREE.BoxGeometry(0.16, 0.2, 0.06), 0xffd24a, [0, 0.5, 0.37], { outline: false });
    return { g, tapa, x, y, z, abierto: false, oro };
  }
  const cofres = [];
  function nuevoCofre(id, padre, x, y, z, giro, oro, escondido) {
    const c = cofre(padre, x, y, z, giro, oro); c.id = id; c.piso = null;
    if (tiene(id)) { c.abierto = true; c.tapa.rotation.x = -1.9; }
    else if (escondido) c.g.visible = false;
    cofres.push(c); return c;
  }
  async function subirCofre(c, texto) {
    if (c.g.visible || c.abierto) return;
    c.g.visible = true; sonido.magia(); FX.sacudir(0.12, c.x, c.z);
    puf(c.x, c.y + 0.3, c.z, 0xb98450, 12, 1.2); FX.anillo(c.x, c.y + 0.1, c.z, 0xffe14a, 2.2, 0.5);
    await tw(0.9, (k) => (c.g.position.y = c.y - 1.1 * (1 - suave(k))));
    if (texto) decir(texto);
  }
  async function abrirCofre(c) {
    c.abierto = true; pausa = true; SENTIR.cofre(c.x, c.y + 0.5, c.z, c.oro); await manosAlCofre(c.x, c.z);
    await tw(0.5, (k) => (c.tapa.rotation.x = -1.9 * suave(k)));
    for (let i = 0; i < 6; i++) setTimeout(() => FX.brillo(c.x, c.y + 1.2, c.z, [0xffe14a, 0xffffff, 0x7fd8ff][i % 3]), i * 110);
    pausa = false; tesoro(c.id);
  }
  const TESOROS = ["cima", "kira", "pasto", "vasija", "antorchas", "cristales"];
  function tesoro(id) {
    if (tiene(id)) return;
    P.tesoros = [...(P.tesoros || []), id]; guardar();
    ganarMoneda(25); gesticular("festejo", 1.4);
    const n = P.tesoros.length;
    if (n >= TESOROS.length) { setTimeout(() => ganarMoneda(100), 900); decir("¡Encontraste los seis tesoros escondidos! ¡Cien monedas más!"); }
    else decir(`💭 ¡Un tesoro escondido! 25 monedas. Ya van ${n} de ${TESOROS.length}.`);
    pintarEstrellas();
  }

  // ================= VASIJAS =================
  const perfil = [[0.001, 0], [0.17, 0], [0.27, 0.06], [0.33, 0.2], [0.335, 0.33], [0.28, 0.46], [0.18, 0.56], [0.14, 0.6], [0.16, 0.64], [0.19, 0.68], [0.17, 0.71], [0.12, 0.69], [0.1, 0.62]];
  const geoV = new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r, y)), 18);
  const geoBanda = new THREE.TorusGeometry(0.336, 0.028, 6, 28); geoBanda.rotateX(Math.PI / 2); geoBanda.translate(0, 0.3, 0);
  const geoBoca = new THREE.CircleGeometry(0.11, 14); geoBoca.rotateX(-Math.PI / 2); geoBoca.translate(0, 0.63, 0);
  const COLV = [[0xc9683a, 0xfff1d6], [0xd88a4a, 0x7a3a1a], [0x4f86c6, 0xffd24a], [0xe6cf9a, 0xd9483b]];
  const MAXV = 90, vasijas = [];
  const mV = new THREE.InstancedMesh(geoV, new THREE.MeshToonMaterial({ gradientMap }), MAXV);
  const bV = new THREE.InstancedMesh(geoV, bordeInst(0.022), MAXV);
  const mBanda = new THREE.InstancedMesh(geoBanda, new THREE.MeshToonMaterial({ gradientMap }), MAXV);
  const mBoca = new THREE.InstancedMesh(geoBoca, new THREE.MeshBasicMaterial({ color: 0x1a1008 }), MAXV);
  for (const m of [mV, bV, mBanda, mBoca]) { m.frustumCulled = false; m.count = 0; scene.add(m); }
  mV.castShadow = true;
  function ponerV(v) {
    const ve = !v.rota && (v.piso == null ? !DUN.dentro : DUN.dentro && !DUN.subida && DUN.piso === v.piso);
    v.vis = ve;
    D.position.set(v.x, v.y, v.z); D.rotation.set(v.ladeo, v.giro, 0); D.scale.setScalar(ve ? v.s * (v.rebote || 1) : 0); D.updateMatrix();
    for (const m of [mV, bV, mBanda, mBoca]) m.setMatrixAt(v.i, D.matrix);
    for (const m of [mV, bV, mBanda, mBoca]) m.instanceMatrix.needsUpdate = true;
  }
  function nuevaV(x, z, y, piso = null, oro = false) {
    if (vasijas.length >= MAXV) return null;
    const [c, b] = oro ? [0xffc93a, 0xffffff] : COLV[Math.floor(az() * COLV.length)];
    const v = { i: vasijas.length, x, z, y: y ?? suelo(x, z), s: 0.95 + az() * 0.35, giro: az() * 6.3, ladeo: (az() - 0.5) * 0.08, color: c, banda: b, oro: oro && !tiene("vasija"), piso, rota: false, vuelve: 0 };
    if (oro && !v.oro) v.color = COLV[0][0];
    mV.setColorAt(v.i, C.set(v.oro ? 0xffc93a : v.color)); mBanda.setColorAt(v.i, C.set(v.banda));
    vasijas.push(v); mV.count = bV.count = mBanda.count = mBoca.count = vasijas.length;
    mV.instanceColor.needsUpdate = mBanda.instanceColor.needsUpdate = true;
    ponerV(v); return v;
  }
  function grupoV(cx, cz, n, oro = false) {
    const c = buscar(cx, cz, 1.8); if (!c) return;
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + az(), d = n === 1 ? 0 : 0.75 + az() * 0.4;
      const x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d;
      if (libre(x, z, 0.4, false)) nuevaV(x, z, undefined, null, oro && k === 0);
    }
  }
  function sonidoVasija() {
    if (tocarSon("vasija")) return;
    sopl(2300, 1.1, 0.09, 0.13); sopl(700, 0.8, 0.14, 0.09, 0, "lowpass");
    for (let k = 0; k < 4; k++) ton(1800 + az() * 1800, 0, 0.05, "triangle", 0.035, 0.03 + k * 0.045 + az() * 0.03);
  }
  function romper(v) {
    if (v.rota) return;
    v.rota = true; v.vuelve = 55 + az() * 20; ponerV(v);
    const y = v.y + 0.35 * v.s;
    for (let k = 0; k < 10; k++) {
      const a = az() * 6.28, f = 1.4 + az() * 2.4;
      trozo(v.x + Math.cos(a) * 0.2, y + az() * 0.3, v.z + Math.sin(a) * 0.2, Math.cos(a) * f, 2.4 + az() * 3.2, Math.sin(a) * f, k % 4 ? (v.oro ? 0xffc93a : v.color) : v.banda, 0.17 * v.s, 0.05 * v.s, 0.13 * v.s);
    }
    FX.polvo(v.x, v.y + 0.2, v.z, 5, 0xd8c4a0); FX.frenar(0.02); FX.sacudir(0.04, v.x, v.z);
    enLugar(v.x, y, v.z, sonidoVasija, 30);
    if (v.oro) {
      v.oro = false; mV.setColorAt(v.i, C.set(COLV[0][0])); mV.instanceColor.needsUpdate = true;
      LUZ.saltar(v.x, y, v.z, 16, 0xffe14a, 1.2); for (let k = 0; k < 6; k++) tirar("moneda", v.x, v.z);
      tesoro("vasija"); return;
    }
    const r = az();
    if (r < 0.48) tirar("moneda", v.x, v.z);
    else if (r < 0.62 && J.vidas < J.maxVidas) tirar("corazon", v.x, v.z);
    else if (r < 0.68) for (let k = 0; k < 3; k++) tirar("moneda", v.x, v.z);
  }

  // ================= PASTO ALTO =================
  const pastoMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      time: grassMat.uniforms.time, luz: grassMat.uniforms.luz, fogColor: grassMat.uniforms.fogColor, fogNear: grassMat.uniforms.fogNear, fogFar: grassMat.uniforms.fogFar,
      base: { value: new THREE.Color(0x174f22) }, tip: { value: new THREE.Color(0x9ad85a) }, jug: { value: new THREE.Vector3(0, -99, 0) },
    },
    vertexShader: `uniform float time; uniform vec3 jug; varying float vT; varying float vR; varying float vDepth; varying vec2 vW;
    void main(){
      vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vec3 base = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
      float h = max(0.0, wp.y - base.y); vT = clamp(position.y / 1.3, 0.0, 1.0); float k = h * h;
      float w = sin(time * 1.6 + base.x * 0.35 + base.z * 0.3) * 0.5 + sin(time * 2.9 + base.x * 0.9 + position.x * 3.0) * 0.18;
      wp.x += w * k * 0.2; wp.z += w * k * 0.11;
      vec2 d = wp.xz - jug.xz; float dl = length(d);
      float emp = smoothstep(1.4, 0.25, length(base.xz - jug.xz)) * step(abs(jug.y - base.y), 1.6);
      wp.xz += d / max(dl, 0.001) * emp * k * 0.7; wp.y -= emp * k * 0.28;
      vR = fract(base.x * 0.731 + base.z * 0.317);
      vW = wp.xz; vec4 mv = viewMatrix * wp; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 base; uniform vec3 tip; uniform vec3 luz; uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
    varying float vT; varying float vR; varying float vDepth; varying vec2 vW;
    void main(){ vec3 c = mix(base, tip, smoothstep(0.1, 0.95, vT));
      c *= (0.85 + 0.25 * vR) * luz * (0.82 + 0.18 * smoothstep(0.0, 0.12, vT));
      c = mix(c, fogColor, smoothstep(fogNear, fogFar, vDepth));
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
  });
  const geoMata = (() => {
    const l = [];
    for (let k = 0; k < 11; k++) {
      const h = 0.9 + az() * 0.45, w = 0.16 + az() * 0.08, g = new THREE.PlaneGeometry(w, h, 1, 4);
      g.translate(0, h / 2, 0);
      const p = g.attributes.position, incl = 0.12 + az() * 0.3;
      for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h; p.setX(i, p.getX(i) * (1 - t * 0.92)); p.setZ(i, p.getZ(i) + t * t * incl); }
      const ang = k / 11 * Math.PI * 2 + az() * 0.6; g.rotateY(ang); g.translate(Math.sin(ang) * 0.09, 0, Math.cos(ang) * 0.09);
      g.deleteAttribute("normal"); g.deleteAttribute("uv"); l.push(g);
    }
    return mergeGeometries(l);
  })();
  const MAXM = 420, matas = [], celdas = new Map();
  const mMata = new THREE.InstancedMesh(geoMata, pastoMat, MAXM);
  mMata.frustumCulled = false; mMata.count = 0; mMata.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mMata);
  const celda = (x, z) => Math.floor(x / 3) * 10007 + Math.floor(z / 3);
  const creciendo = new Set();
  function ponerM(m) {
    D.position.set(m.x, m.y, m.z); D.rotation.set(0, m.giro, 0); D.scale.set(m.s, m.s * m.k, m.s); D.updateMatrix();
    mMata.setMatrixAt(m.i, D.matrix); mMata.instanceMatrix.needsUpdate = true;
  }
  const parches = [];
  function parche(cx, cz, r, n, escala = 1) {
    const c = buscar(cx, cz, Math.min(r, 3), false); if (!c) return null;
    const pa = { x: c[0], z: c[1], r, matas: [] };
    for (let k = 0, tries = 0; k < n && tries < n * 8 && matas.length < MAXM; tries++) {
      const a = az() * Math.PI * 2, d = Math.sqrt(az()) * r, x = c[0] + Math.cos(a) * d, z = c[1] + Math.sin(a) * d;
      if (!libre(x, z, 0.25, false) || pa.matas.some((o) => Math.hypot(o.x - x, o.z - z) < 0.55)) continue;
      const m = { i: matas.length, x, z, y: suelo(x, z) - 0.04, giro: az() * 6.3, s: (0.85 + az() * 0.4) * escala, k: 1, cortada: false, vuelve: 0, pa };
      matas.push(m); pa.matas.push(m); ponerM(m); k++;
      const key = celda(x, z); if (!celdas.has(key)) celdas.set(key, []); celdas.get(key).push(m);
    }
    mMata.count = matas.length; parches.push(pa); return pa;
  }
  function matasCerca(x, z, r, fn) {
    for (let i = Math.floor((x - r) / 3); i <= Math.floor((x + r) / 3); i++) for (let j = Math.floor((z - r) / 3); j <= Math.floor((z + r) / 3); j++) {
      const l = celdas.get(i * 10007 + j); if (l) for (const m of l) fn(m);
    }
  }
  function cortarMata(m) {
    m.cortada = true; m.k = 0.16; m.vuelve = 40 + az() * 25; creciendo.delete(m); ponerM(m);
    const y = m.y + 0.4;
    for (let k = 0; k < 3; k++) { const a = az() * 6.28, f = 0.8 + az() * 1.6; trozo(m.x, y + az() * 0.3, m.z, Math.cos(a) * f, 2 + az() * 2.5, Math.sin(a) * f, k % 2 ? 0x8fd04a : 0x3f9a2e, 0.05, 0.22, 0.02, 1.1); }
    const r = az();
    if (r < 0.06) tirar("moneda", m.x, m.z); else if (r < 0.11 && J.vidas < J.maxVidas) tirar("corazon", m.x, m.z);
    if (m.pa.cofre && !m.pa.cofre.g.visible && !m.pa.cofre.abierto && m.pa.matas.filter((o) => o.cortada).length >= m.pa.matas.length * 0.6)
      subirCofre(m.pa.cofre, "💭 ¡Había un cofre escondido en el pasto!");
  }
  function cortar(prueba, x, z, r) {
    let n = 0;
    matasCerca(x, z, r, (m) => { if (!m.cortada && prueba(m.x, m.z)) { cortarMata(m); n++; } });
    if (n) { sopl(2600, 0.7, 0.16, 0.08, 0, "bandpass", 6500); sopl(5200, 1.2, 0.08, 0.04, 0.03); }
  }

  // ================= FUEGO: braseros de la torre y la espada que se prende =================
  const lienzo = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const texResplandor = lienzo(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,170,60,1)"); g.addColorStop(0.45, "rgba(255,120,30,.45)"); g.addColorStop(1, "rgba(255,90,20,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  // la llama: un dibujo con tres lenguas (naranja, amarilla y blanca, con borde oscuro) en tres cuadros que se alternan
  function dibujarLlama(x, f) {
    const az2 = mulberry32(31 + f * 7), j = () => (az2() - 0.5) * 14;
    const forma = [[0, 0], [-40, -14], [-50, -58], [-36 + j(), -118 + j()], [-16, -84], [j(), -176 + j()], [18, -92], [34 + j(), -134 + j()], [50, -62], [40, -14]];
    const capa = (k, col, borde) => {
      const p = forma.map(([a, b]) => [64 + a * k, 188 + b * k - (1 - k) * 18]);
      x.beginPath(); x.moveTo((p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2);
      for (let i = 1; i <= p.length; i++) { const a = p[i % p.length], b = p[(i + 1) % p.length]; x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
      x.closePath(); if (borde) { x.lineJoin = "round"; x.lineWidth = 9; x.strokeStyle = "#4a1a06"; x.stroke(); } x.fillStyle = col; x.fill();
    };
    capa(1, "#ff6a1a", true); capa(0.7, "#ffb42a"); capa(0.4, "#fff4b8");
  }
  const matLlama = [0, 1, 2].map((f) => new THREE.SpriteMaterial({ map: lienzo(128, 192, (x) => dibujarLlama(x, f)), alphaTest: 0.5 }));
  matLlama.forEach((m) => BRILLA.push([m, 2.3]));
  const geoResp = new THREE.PlaneGeometry(1, 1); geoResp.rotateX(-Math.PI / 2);
  const braseros = [];
  // una llama de dibujo animado: tres capas (naranja, amarilla, blanca) y dos lenguas chicas a los costados
  function llama() {
    const g = new THREE.Group(), s = new THREE.Sprite(matLlama[0]);
    s.center.set(0.5, 0.02); s.scale.set(0.95, 1.42, 1); g.add(s); g.userData.s = s;
    return g;
  }
  function animarLlama(g, f) {
    const s = g.userData.s; s.material = matLlama[Math.floor(f * 11) % 3];
    s.scale.set(0.95 * (1 + Math.sin(f * 9) * 0.05), 1.42 * (1 + Math.sin(f * 13) * 0.09 + Math.sin(f * 7.3) * 0.05), 1);
  }
  function brasero(padre, x, y, z, prendido, piso = null) {
    const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g);
    part(g, new THREE.CylinderGeometry(0.3, 0.42, 1.0, 12), 0x8a8f9a, [0, 0.5, 0]);
    part(g, new THREE.CylinderGeometry(0.58, 0.3, 0.36, 14), 0x3a3440, [0, 1.15, 0]);
    part(g, new THREE.CylinderGeometry(0.46, 0.46, 0.06, 14), 0x1a1014, [0, 1.32, 0], { outline: false });
    const ll = llama(); ll.position.y = 1.22; g.add(ll);
    const resp = new THREE.Mesh(geoResp, new THREE.MeshBasicMaterial({ map: texResplandor, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    resp.position.y = 0.04; resp.scale.setScalar(4.2); g.add(resp);
    const b = { g, llama: ll, resp, x, y, z, piso, prendido, fase: az() * 6, chispa: 0 };
    ll.visible = resp.visible = prendido; braseros.push(b); return b;
  }
  function prender(b, sin) {
    if (b.prendido) return;
    b.prendido = true; b.llama.visible = b.resp.visible = true; b.llama.scale.setScalar(0.01);
    LUZ.saltar(b.x, b.y + 1.5, b.z, 14, 0xffa040, 0.8);
    if (!sin) enLugar(b.x, b.y + 1.4, b.z, () => { sopl(300, 0.8, 0.45, 0.16, 0, "lowpass", 1600, 0.05); ton(90, 60, 0.35, "sine", 0.08); }, 30);
  }
  let fuego = 0, hojaAntes = null, crepita = 0;
  const matHojaFuego = new THREE.MeshBasicMaterial({ color: 0xff9a3a }); BRILLA.push([matHojaFuego, 2.4]);
  function prenderEspada() {
    if (!P.espada) return;
    if (fuego <= 0) { hojaAntes = hoja.material; hoja.material = matHojaFuego; }
    fuego = 12; sopl(500, 0.7, 0.5, 0.14, 0, "lowpass", 2400, 0.04);
    decirUnaVez("¡Tu espada tiene fuego! Pegale rápido a las antorchas apagadas.");
  }
  function apagarEspada() { fuego = 0; if (hojaAntes) hoja.material = hojaAntes; hojaAntes = null; sopl(1800, 0.6, 0.3, 0.06, 0, "highpass"); }

  // ================= CRISTALES =================
  const geoCristal = new THREE.OctahedronGeometry(0.36, 0); geoCristal.scale(1, 1.55, 1);
  const matCristal = [new THREE.MeshToonMaterial({ color: 0x5ab8ff, emissive: 0x1f5fb0, emissiveIntensity: 0.55, gradientMap }), new THREE.MeshToonMaterial({ color: 0xffe04a, emissive: 0xffa000, emissiveIntensity: 0.9, gradientMap })];
  BRILLA.push([matCristal[0], 1.5], [matCristal[1], 2.2]);
  const cristales = [];
  function cristal(padre, x, y, z, piso, tipo) {
    const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g);
    part(g, new THREE.CylinderGeometry(0.34, 0.46, 0.75, 8), 0x9aa0b0, [0, 0.37, 0]);
    part(g, new THREE.CylinderGeometry(0.42, 0.34, 0.12, 8), 0x6a7080, [0, 0.8, 0]);
    const cr = part(g, geoCristal, matCristal[0], [0, 1.55, 0]);
    const c = { g, cr, x, y, z, piso, tipo, on: false, fase: az() * 6, golpe: 0 };
    cristales.push(c); return c;
  }
  function ponerCristal(c, on) { c.on = on; c.cr.material = matCristal[on ? 1 : 0]; }
  const reto = { t: 0, activo: false, tic: 0 };

  // ================= LUGARES PARA ORIENTARSE =================
  const lugares = {};
  function hacerCrayon(x, z) {
    const y0 = suelo(x, z), H = 12, g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
    const rojo = 0xe8453a, oscuro = 0xa82c24;
    part(g, new THREE.CylinderGeometry(1.25, 1.25, H - 0.6, 26), rojo, [0, (H - 0.6) / 2 + 0.3, 0]);
    part(g, new THREE.CylinderGeometry(1.25, 0.25, 1.8, 26), rojo, [0, -0.5, 0]);
    part(g, new THREE.CylinderGeometry(1.31, 1.31, 6.2, 26), oscuro, [0, 5.2, 0]);
    // la etiqueta da toda la vuelta (8,4 m por 2,3 m): el lienzo tiene esa proporcion para que las letras no se estiren
    const etiqueta = lienzo(1024, 280, (c) => {
      c.fillStyle = "#fff3d8"; c.fillRect(0, 0, 1024, 280); c.fillStyle = "#3a2a14"; c.fillRect(0, 0, 1024, 16); c.fillRect(0, 264, 1024, 16);
      c.font = "900 120px 'Trebuchet MS', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#c8322a";
      c.fillText("SANTINO", 256, 146); c.fillText("CRAYÓN", 768, 146); c.fillStyle = "#3a2a14"; c.font = "900 70px sans-serif"; c.fillText("★", 512, 146); c.fillText("★", 1012, 146); c.fillText("★", 12, 146);
    });
    part(g, new THREE.CylinderGeometry(1.34, 1.34, 2.3, 26, 1, true), new THREE.MeshToonMaterial({ map: etiqueta, gradientMap }), [0, 5.2, 0], { outline: false });
    for (const yy of [2.05, 8.35]) part(g, new THREE.TorusGeometry(1.32, 0.07, 6, 30), 0x3a2a14, [0, yy, 0], { r: [Math.PI / 2, 0, 0], outline: false });
    part(g, new THREE.CylinderGeometry(1.0, 1.0, 0.08, 24), 0xf06a5a, [0, H - 0.28, 0], { outline: false });
    part(g, sph(1), 0x8a6a45, [0, -0.1, 0], { s: [2.6, 0.55, 2.6] });
    // la tapa de arriba se pisa; el cuerpo no deja pasar, salvo por arriba (tope)
    const top = y0 + H - 0.26;
    PISOS.push({ x, z, r: 1.3, y: top, activo: () => true });
    colisiones.push({ x, z, r: 1.32, tope: top, tipo: "roca" });
    fundir([g], x, z);
    // escalones flotantes: crayones cortitos de colores que suben en espiral. Una sola vuelta: el piso es un mapa de alturas,
    // asi que un escalon no puede quedar encima de otro (pisoEn devuelve el mas alto)
    const CUAN = 12, cols = [0x4a9fe0, 0xffd84a, 0x58b85c, 0xb06fd8, 0xf08a3c, 0xff7fb0];
    const geoE = new THREE.CylinderGeometry(0.95, 0.95, 0.42, 20), mE = new THREE.InstancedMesh(geoE, new THREE.MeshToonMaterial({ gradientMap }), CUAN), oE = new THREE.InstancedMesh(geoE, bordeInst(0.03), CUAN);
    const escalones = [];
    for (let k = 0; k < CUAN; k++) {
      // el ultimo escalon queda mas cerca del crayon, para saltar arriba sin un hueco grande
      const a = k * 0.52 + 2.2, rr = k === CUAN - 1 ? 2.75 : 4.2, ex = x + Math.cos(a) * rr, ez = z + Math.sin(a) * rr, ey = y0 + 0.95 * (k + 1);
      D.position.set(ex, ey - 0.21, ez); D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix();
      mE.setMatrixAt(k, D.matrix); oE.setMatrixAt(k, D.matrix); mE.setColorAt(k, C.set(cols[k % cols.length]));
      // Un escalón alto no existe para quien camina por el pasto: si no, sus costados llegan al piso y encierran.
      // Al que pasó por abajo no lo sube de golpe si salta; recién lo sostiene cuando ya está más arriba.
      let abajo = false;
      const activo = () => {
        const pie = santino.position.y;
        if (pie >= ey - 0.05) return !(abajo = false);
        if (pie < ey - 1.6) abajo = Math.hypot(J.x - ex, J.z - ez) < 1;
        else if (abajo) abajo = Math.hypot(J.x - ex, J.z - ez) < 1;
        return !abajo && pie >= ey - 1.6;
      };
      PISOS.push({ x: ex, z: ez, r: 0.95, y: ey, salto: true, activo }); escalones.push([ex, ez, ey]);
    }
    mE.castShadow = true; scene.add(mE, oE); lejano(mE, x, z); lejano(oE, x, z);
    lugares.crayon = { x, z, y0, top, escalones };
    nuevoCofre("cima", scene, x, top, z, 0.4, true, false);
    grupoV(x + 5.5, z + 5, 3);
  }
  function hacerArbol(x, z) {
    const y0 = suelo(x, z), g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
    const cafe = 0x7a5232;
    part(g, new THREE.CylinderGeometry(0.95, 1.45, 6.4, 16), cafe, [0, 3.0, 0]);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + 0.3; part(g, new THREE.CylinderGeometry(0.22, 0.42, 2.2, 8), cafe, [Math.cos(a) * 1.25, 0.25, Math.sin(a) * 1.25], { r: [Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15] }); }
    // la rama de la hamaca, hacia el camino
    const ang = Math.atan2(pathX(z) - x, 0), rama = new THREE.Group(); rama.position.set(0, 5.0, 0); rama.rotation.y = ang; g.add(rama);
    part(rama, new THREE.CylinderGeometry(0.22, 0.38, 3.6, 10), cafe, [0, 0.35, 1.7], { r: [1.35, 0, 0] });
    fundir([g], x, z);
    const copa = new THREE.Group(); copa.position.set(x, y0, z); scene.add(copa); lejano(copa, x, z);
    [[0, 8.2, 0, 4.4, 11], [2.6, 7.0, 1.4, 3.2, 12], [-2.4, 7.3, -1.2, 3.4, 13], [0.6, 7.0, -2.6, 3.0, 14], [-1.2, 6.8, 2.5, 2.9, 15]].forEach(([cx, cy, cz, s, sem]) => {
      const geo = bulto(sem * 7 + 3, { abajo: 0x2a7a2e, arriba: 0x8ad85a, lobulos: 10 }), m = new THREE.Mesh(geo, matPintado);
      m.position.set(cx, cy, cz); m.scale.setScalar(s); m.castShadow = true; m.add(new THREE.Mesh(geo, outlineMat(0.012))); copa.add(m);
    });
    // la hamaca
    const ham = new THREE.Group(), hx = x + Math.sin(ang) * 2.7, hz = z + Math.cos(ang) * 2.7; ham.position.set(hx, y0 + 5.0 + 0.35 + 0.2, hz); ham.rotation.y = ang + Math.PI / 2; scene.add(ham); lejano(ham, x, z);
    for (const s of [-0.38, 0.38]) part(ham, new THREE.CylinderGeometry(0.025, 0.025, 4.2, 5), 0xe6d6b0, [s, -2.1, 0], { outline: false });
    part(ham, new THREE.BoxGeometry(0.95, 0.08, 0.42), 0xd9483b, [0, -4.2, 0]);
    colisiones.push({ x, z, r: 1.55, tipo: "arbol", s: 2.6 });
    lugares.arbol = { x, z, y0, ham, copa };
  }
  function hacerGlobo() {
    const g = new THREE.Group(); scene.add(g);
    const pts = [[0.05, 0], [0.9, 0.3], [2.2, 1.4], [3.0, 3.0], [3.15, 4.4], [2.8, 5.8], [1.9, 6.9], [0.8, 7.4], [0.01, 7.5]].map(([r, y]) => new THREE.Vector2(r, y));
    // gajos de colores: cada triangulo toma el color de su gajo (sin degradado entre gajos)
    const geo = new THREE.LatheGeometry(pts, 24).toNonIndexed(), uv = geo.attributes.uv, col = new Float32Array(uv.count * 3), cols = [0xe8453a, 0xffd84a, 0x4a9fe0, 0xffffff].map((c) => new THREE.Color(c));
    for (let i = 0; i < uv.count; i += 3) { const u = (uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3, c = cols[Math.floor(u * 24) % 4]; for (let j = i; j < i + 3; j++) { col[j * 3] = c.r; col[j * 3 + 1] = c.g; col[j * 3 + 2] = c.b; } }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.translate(0, 2.2, 0);
    const env = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap })); env.add(new THREE.Mesh(geo, outlineMat(0.05))); g.add(env);
    part(g, new THREE.CylinderGeometry(0.75, 0.62, 0.85, 12), 0x8a5a2b, [0, -0.2, 0]);
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.78; part(g, new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4), 0x5a3a1a, [Math.cos(a) * 0.62, 1.1, Math.sin(a) * 0.62], { outline: false, r: [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12] }); }
    const ll = llama(); ll.scale.setScalar(0.55); ll.position.y = 0.2; g.add(ll);
    lugares.globo = { g, ll, c: [62, -128] };
  }
  function hacerFaro(x, z) {
    const y0 = suelo(x, z), g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
    // franjas rojas y blancas: cada triangulo toma el color de su franja
    const geo = new THREE.CylinderGeometry(1.0, 1.55, 9, 20, 6).toNonIndexed(), p = geo.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color(0xe8453a), b = new THREE.Color(0xfff4e6);
    for (let i = 0; i < p.count; i += 3) { const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, c = Math.floor((y + 4.5) / 1.5) % 2 ? a : b; for (let j = i; j < i + 3; j++) { col[j * 3] = c.r; col[j * 3 + 1] = c.g; col[j * 3 + 2] = c.b; } }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const torre = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap })); torre.position.y = 4.5; torre.castShadow = true; torre.add(new THREE.Mesh(geo, outlineMat(0.03))); g.add(torre);
    part(g, new THREE.CylinderGeometry(1.75, 1.75, 0.3, 20), 0x3a3440, [0, 9.1, 0]);
    const vidrio = new THREE.MeshBasicMaterial({ color: 0xfff0a0 }); BRILLA.push([vidrio, 2.0]);
    part(g, new THREE.CylinderGeometry(0.85, 0.85, 1.3, 12), vidrio, [0, 9.9, 0]);
    part(g, new THREE.ConeGeometry(1.15, 1.2, 12), 0xc8322a, [0, 11.15, 0]);
    part(g, sph(1), 0x9aa0a8, [0, 0, 0], { s: [2.4, 0.7, 2.4] });
    const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 2.6, 16, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    haz.geometry.translate(0, 8, 0); haz.rotation.z = Math.PI / 2; const giro = new THREE.Group(); giro.position.y = 9.9; giro.add(haz); g.add(giro);
    colisiones.push({ x, z, r: 1.7, tipo: "roca" });
    lejano(g, x, z);
    lugares.faro = { x, z, giro, haz };
  }

  // ================= LA TORRE: braseros, vasijas, cristales =================
  function armarTorre() {
    const pisos = DUN.pisos, tx = pisos[0].portal.position.x, tz = pisos[0].portal.position.z + 7.6;
    const L = (i, x, z) => [tx + x, pisos[i].y, tz + z];
    // piso 1: dos braseros prendidos junto a la entrada y dos apagados junto al portal
    const p1 = tiene("antorchas");
    for (const [x, z, on] of [[-7, 6, true], [7, 6, true], [-7.2, -5.6, p1], [7.2, -5.6, p1]]) { const [wx, wy, wz] = L(0, x, z); brasero(pisos[0].g, wx, wy, wz, on, 0); }
    for (const [x, z] of [[-10.2, -1.6], [-10.4, 1.2], [10.2, -1.6], [10.4, 1.2], [-3.5, 10.6]]) { const [wx, wy, wz] = L(0, x, z); nuevaV(wx, wz, wy, 0); }
    { const [wx, wy, wz] = L(0, 0, 10.4); const c = nuevoCofre("antorchas", pisos[0].g, wx, wy, wz, Math.PI, false, true); c.piso = 0; }
    // piso 2: braseros de adorno y un cristal que lee la palabra en voz alta
    for (const [x, z] of [[-6.5, -6.2], [6.5, -6.2]]) { const [wx, wy, wz] = L(1, x, z); brasero(pisos[1].g, wx, wy, wz, true, 1); }
    { const [wx, wy, wz] = L(1, -3.2, 8.2); cristal(pisos[1].g, wx, wy, wz, 1, "lee"); }
    // piso 3: tres cristales que hay que prender antes de que se apaguen
    for (const [x, z] of [[-9, -3.5], [9, -3.5], [0, 10.6]]) { const [wx, wy, wz] = L(2, x, z); cristal(pisos[2].g, wx, wy, wz, 2, "reto"); }
    for (const [x, z] of [[-6.5, -6.2], [6.5, -6.2]]) { const [wx, wy, wz] = L(2, x, z); brasero(pisos[2].g, wx, wy, wz, true, 2); }
    { const [wx, wy, wz] = L(2, -8.4, 5.2); const c = nuevoCofre("cristales", pisos[2].g, wx, wy, wz, 2.2, true, true); c.piso = 2; }
    // afuera: dos braseros prendidos a los costados de la puerta
    const [px, pz] = DUN.PUERTA, [tx0, tz0] = TORRE, du = Math.hypot(px - tx0, pz - tz0), ux = (px - tx0) / du, uz = (pz - tz0) / du;
    for (const s of [-1, 1]) {
      const bx = px + ux * 1.2 - uz * s * 2.6, bz = pz + uz * 1.2 + ux * s * 2.6, by = Math.max(suelo(bx, bz), 2);
      const b = brasero(scene, bx, by, bz, true, null); lejano(b.g, bx, bz); colisiones.push({ x: bx, z: bz, r: 0.5, tipo: "roca" });
    }
  }

  // ================= ARMAR (cuando ya cargaron las piezas de KayKit, para no pisar casas) =================
  let X = null, matasX = null, cofreKira = null;
  async function armar() {
    for (let n = -1, vueltas = 0; n !== kkCache.size && vueltas < 20; vueltas++) { n = kkCache.size; await Promise.all(kkCache.values()); await new Promise((r) => setTimeout(r, 60)); }
    imp = importantes();
    try { const c = buscar(68, -52, 5.6); if (c) hacerCrayon(c[0], c[1]); } catch (e) { console.warn("crayon", e); }
    try { const c = buscar(-62, -48, 4.5); if (c) hacerArbol(c[0], c[1]); } catch (e) { console.warn("arbol", e); }
    try { hacerGlobo(); } catch (e) { console.warn("globo", e); }
    try { const c = buscar(252, -8, 2.6); if (c) hacerFaro(c[0], c[1]); } catch (e) { console.warn("faro", e); }
    try { armarTorre(); } catch (e) { console.warn("torre", e); }
    imp = importantes();
    // la X de flores bajo el arbol viejo: Kira cava y sale un cofre
    if (lugares.arbol) {
      const a = lugares.arbol, c = buscar(a.x + 4.8, a.z + 2.2, 1.0);
      if (c) {
        X = { x: c[0], z: c[1] }; const y = suelo(c[0], c[1]);
        const fl = new THREE.InstancedMesh(sph(0.13), new THREE.MeshToonMaterial({ gradientMap }), 9);
        // dos diagonales de cuatro flores y una en el medio
        const L9 = [[0, 0], ...[-0.9, -0.45, 0.45, 0.9].flatMap((d) => [[d, d], [d, -d]])];
        L9.forEach(([dx, dz], k) => { D.position.set(c[0] + dx, y + 0.1, c[1] + dz); D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix(); fl.setMatrixAt(k, D.matrix); fl.setColorAt(k, C.set([0xff5a7a, 0xffd84a, 0xffffff][k % 3])); });
        scene.add(fl); lejano(fl, c[0], c[1]); X.flores = fl;
        cofreKira = nuevoCofre("kira", scene, c[0], y, c[1], 0.6, false, true);
      }
    }
    // pasto alto: manchones en la pradera, el pueblo, la laguna y el bosque
    for (const [x, z, r, n] of [[-14, 2, 4, 14], [-50, -12, 6, 26], [28, -8, 5, 18], [-48, -100, 6, 24], [35, -112, 5, 16], [-62, -26, 5, 16],
      [-262, -20, 7, 26], [-185, -95, 6, 22], [-250, -90, 5, 16], [222, -10, 6, 22], [300, -20, 6, 22], [250, -100, 6, 22],
      [-180, -260, 6, 22], [-125, -250, 5, 18], [-190, -185, 5, 16]]) parche(x, z, r, n);
    // el manchon que esconde un cofre: mas alto y tupido
    matasX = parche(74, -88, 3.6, 34, 1.35);
    if (matasX) { const y = suelo(matasX.x, matasX.z); matasX.cofre = nuevoCofre("pasto", scene, matasX.x, y, matasX.z, 1.2, false, true); }
    // vasijas: junto a las casas de la familia, en el pueblo, en la laguna y en el bosque
    for (const [x, z, n] of [[-37, -28, 3], [12, -41, 3], [17, -47, 2], [-24, -82, 3], [22, -114, 3], [40, -93, 2], [-8, -6, 2],
      [-205, -30, 3], [-228, -58, 3], [-200, -62, 2], [-232, -32, 2], [-178, -40, 3], [-250, -50, 2],
      [228, -55, 3], [290, -88, 3], [240, -20, 2], [-140, -205, 3], [-175, -215, 2]]) grupoV(x, z, n);
    grupoV(-217, 7, 4, true); // detras de la escuela, una vasija dorada
    listo.ya = true;
  }
  armar().catch((e) => console.warn("MUNDO", e));

  // ================= cada cuadro =================
  let pegoAnt = false, giroAnt = 0, rumor = 0, cerca = 0, avisos = 0;
  function golpe(prueba, x, z, r) {
    // primero los braseros prendidos (la espada agarra fuego), despues los apagados
    for (const b of braseros) if (b.prendido && activo(b.piso) && prueba(b.x, b.z, 0.5)) { prenderEspada(); break; }
    if (fuego > 0) for (const b of braseros) if (!b.prendido && activo(b.piso) && prueba(b.x, b.z, 0.5)) prender(b);
    for (const v of vasijas) if (v.vis && prueba(v.x, v.z, 0.3)) romper(v);
    cortar((mx, mz) => prueba(mx, mz, 0), x, z, r);
    for (const c of cristales) if (activo(c.piso) && prueba(c.x, c.z, 0.4) && c.golpe <= 0) tocarCristal(c);
  }
  const activo = (piso) => (piso == null ? !DUN.dentro : DUN.dentro && !DUN.subida && DUN.piso === piso);
  function tocarCristal(c) {
    c.golpe = 0.35; FX.impacto(c.x, c.y + 1.5, c.z, 0x5ab8ff); LUZ.saltar(c.x, c.y + 1.5, c.z, 8, 0x9fdcff, 0.6);
    if (c.tipo === "lee") {
      const w = DUN.palabra;
      ton(1320, 0, 0.6, "sine", 0.08); ton(1980, 0, 0.5, "sine", 0.04, 0.02);
      ponerCristal(c, true); setTimeout(() => ponerCristal(c, false), 1800);
      if (w) decir(`La palabra es ${w}: ${[...w].join(", ")}.`, 1.6, true); else decir("¡Ya leíste todas las palabras de este piso!", 1.6, true);
      return;
    }
    if (tiene("cristales") || c.on) return;
    const lista = cristales.filter((o) => o.tipo === "reto");
    if (!reto.activo) { reto.activo = true; reto.t = [12, 9, 7][dificultad()]; decirUnaVez("¡Prendé los tres cristales antes de que se apaguen!"); }
    ponerCristal(c, true);
    const n = lista.filter((o) => o.on).length;
    ton([880, 1109, 1319][n - 1] || 880, 0, 0.6, "sine", 0.09); ton(([880, 1109, 1319][n - 1] || 880) * 1.5, 0, 0.5, "sine", 0.04, 0.02);
    if (n >= lista.length) {
      reto.activo = false; sonido.magia(); FX.sacudir(0.12);
      const cf = cofres.find((o) => o.id === "cristales"); if (cf) subirCofre(cf, "¡Los tres cristales! ¡Apareció un cofre!");
    }
  }
  function tick(real, dt, t) {
    // lo que se mueve siempre: llamas, hamaca, globo, faro, cristales
    for (const b of braseros) {
      if (!b.prendido || !b.g.visible || (b.piso != null && !activo(b.piso))) continue;
      const s0 = Math.min(1, b.llama.scale.y + real * 3), f = b.fase + t;
      animarLlama(b.llama, f);
      b.llama.scale.setScalar(s0); b.resp.material.opacity = 0.55 + Math.sin(f * 11) * 0.12 + Math.sin(f * 17) * 0.08;
      if ((b.chispa -= real) <= 0 && Math.hypot(camera.position.x - b.x, camera.position.z - b.z) < 40) { b.chispa = 0.12 + az() * 0.2; FX.gota(b.x + (az() - 0.5) * 0.3, b.y + 1.9, b.z + (az() - 0.5) * 0.3, (az() - 0.5) * 0.6, 1.2 + az(), (az() - 0.5) * 0.6, az() < 0.5 ? 0xffb02a : 0xff6a1a, 0.035, 0.7, -1.5); }
    }
    if (lugares.arbol) lugares.arbol.ham.rotation.x = Math.sin(t * 1.5) * 0.28;
    if (lugares.globo) { const gl = lugares.globo, [cx, cz] = gl.c; gl.g.position.set(cx + Math.cos(t * 0.04) * 11, 34 + Math.sin(t * 0.5) * 0.9, cz + Math.sin(t * 0.04) * 11); gl.g.rotation.y = t * 0.06; animarLlama(gl.ll, t); }
    if (lugares.faro) lugares.faro.giro.rotation.y = t * 0.7;
    for (const c of cristales) {
      if (!activo(c.piso)) continue;
      c.golpe -= real; c.cr.position.y = 1.55 + Math.sin(t * 2 + c.fase) * 0.1; c.cr.rotation.y = t * (c.on ? 2.4 : 0.8);
      const k = c.golpe > 0 ? 1 + c.golpe * 0.8 : 1; c.cr.scale.setScalar(k);
    }
    // la espada con fuego
    if (fuego > 0) {
      fuego -= dt;
      if (fuego <= 0 || !P.espada || enCueva) apagarEspada();
      else if (espada.visible !== false) {
        for (let k = 0; k < 2; k++) { espada.localToWorld(V.set(0, 0.2 + az() * 0.42, 0)); FX.gota(V.x, V.y, V.z, (az() - 0.5) * 0.4, 0.8 + az() * 0.8, (az() - 0.5) * 0.4, az() < 0.5 ? 0xffb02a : 0xff6a1a, 0.045, 0.32, -2); }
        if ((crepita -= dt) <= 0) { crepita = 0.08 + az() * 0.16; sopl(1500 + az() * 2500, 4, 0.03, 0.025); }
        if (fuego < 2.5 && Math.floor(fuego * 6) % 2 === 0) hoja.material = hojaAntes || hoja.material; else hoja.material = matHojaFuego;
      }
    }
    tickTrozos(real);
    // pasto que vuelve a crecer
    for (const m of creciendo) { m.k = Math.min(1, m.k + real * 0.8); ponerM(m); if (m.k >= 1) { creciendo.delete(m); m.cortada = false; } }
    pastoMat.uniforms.jug.value.set(J.x, suelo(J.x, J.z) + J.alto, J.z);
    if (!listo.ya || !jugando || PAUSA.abierta || cine.activa) { pegoAnt = J.pego; giroAnt = J.giro; return; }

    // --- golpes de la espada, giro cargado y rodar
    const pie = suelo(J.x, J.z) + J.alto;
    if (J.pego && !pegoAnt && J.ataque > 0) {
      const alc = (P.crayon ? 3.0 : 2.3) + (J.combo === 2 ? 0.5 : 0);
      golpe((x, z, extra) => alFrente(x, z, alc + extra), J.x, J.z, alc + 1);
    }
    pegoAnt = J.pego;
    if (J.giro > 0 && giroAnt <= 0) golpe((x, z, extra) => Math.hypot(x - J.x, z - J.z) < 3.4 + extra, J.x, J.z, 4);
    giroAnt = J.giro;
    // vasijas: chocan, se rompen rodando y se acomodan; las perras no las atraviesan
    for (const v of vasijas) {
      if (v.rota) {
        if ((v.vuelve -= dt) <= 0 && (!activo(v.piso) || Math.hypot(v.x - J.x, v.z - J.z) > 28)) { v.rota = false; ponerV(v); }
        continue;
      }
      if (v.vis !== activo(v.piso)) ponerV(v);
      if (!v.vis) continue;
      const dx = J.x - v.x, dz = J.z - v.z, d = Math.hypot(dx, dz), min = 0.32 * v.s + 0.35;
      if (d < min + 0.3 && J.rueda > 0 && Math.abs(pie - v.y) < 0.9) { romper(v); continue; }
      if (d < min && d > 0.001 && pie < v.y + 0.6 * v.s) { J.x = v.x + dx / d * min; J.z = v.z + dz / d * min; }
      for (const k of [PK, PL]) { const ex = k.x - v.x, ez = k.z - v.z, de = Math.hypot(ex, ez), mn = 0.32 * v.s + 0.28; if (de < mn && de > 0.001) { k.x = v.x + ex / de * mn; k.z = v.z + ez / de * mn; } }
    }
    // pasto: al pasar suena, al rato vuelve a crecer
    rumor -= dt; let dentro = false;
    matasCerca(J.x, J.z, 0.8, (m) => { if (!m.cortada && Math.hypot(m.x - J.x, m.z - J.z) < 0.75) dentro = true; });
    if (dentro && J.vel > 1 && rumor <= 0 && J.alto < 0.3) { rumor = J.corre ? 0.2 : 0.32; sopl(2200 + az() * 1200, 0.6, 0.18, 0.045, 0, "bandpass", 4200); }
    if ((cerca -= dt) <= 0) {
      cerca = 0.5;
      for (const m of matas) if (m.cortada && !creciendo.has(m) && (m.vuelve -= 0.5) <= 0 && Math.hypot(m.x - J.x, m.z - J.z) > 10) creciendo.add(m);
      // pistas la primera vez que se acerca
      if (!DUN.dentro) {
        if (lugares.crayon && !tiene("cima") && Math.hypot(J.x - lugares.crayon.x, J.z - lugares.crayon.z) < 9) decirUnaVez("💭 ¡Un crayón gigante! Los crayones chiquitos flotan... ¿Podré subir saltando?");
        if (X && !tiene("kira") && Math.hypot(J.x - X.x, J.z - X.z) < 6) { decirUnaVez("💭 Una X de flores... ¿Habrá algo enterrado? Kira es buena cavando."); if (avisos++ % 12 === 0) PK.gesto = 0.5; }
        if (matasX && !tiene("pasto") && Math.hypot(J.x - matasX.x, J.z - matasX.z) < 7) decirUnaVez("💭 ¡Qué pasto tan alto! Algo brilla adentro... ¿Y si lo corto con la espada?");
        const oro = vasijas.find((v) => v.oro && v.vis && Math.hypot(J.x - v.x, J.z - v.z) < 10);
        if (oro) { decirUnaVez("💭 ¡Una vasija dorada! ¿Qué tendrá adentro?"); FX.estrellita(oro.x + (az() - 0.5) * 0.6, oro.y + 0.8, oro.z + (az() - 0.5) * 0.6, 0, 0.8, 0, 0xffe14a, 0.25, 0.8); }
      } else {
        for (const b of braseros) if (!b.prendido && activo(b.piso) && Math.hypot(J.x - b.x, J.z - b.z) < 4) decirUnaVez("Esta antorcha está apagada. Pegale con la espada a una prendida: ¡tu espada agarra fuego!");
        for (const c of cristales) if (activo(c.piso) && Math.hypot(J.x - c.x, J.z - c.z) < 3.5) decirUnaVez(c.tipo === "lee" ? "Un cristal que habla. Pegale y te dice la palabra." : "¡Un cristal! Pegale con la espada.");
      }
    }
    // los dos braseros apagados del piso 1 prendidos: aparece el cofre
    if (DUN.dentro && DUN.piso === 0 && !tiene("antorchas")) {
      const ap = braseros.filter((b) => b.piso === 0);
      if (ap.every((b) => b.prendido)) { const cf = cofres.find((o) => o.id === "antorchas"); if (cf && !cf.g.visible) { sonido.magia(); subirCofre(cf, "¡Las cuatro antorchas prendidas! ¡Apareció un cofre atrás tuyo!"); } }
    }
    // reto de los cristales: se apagan si no llegás a tiempo
    if (reto.activo) {
      reto.t -= dt; reto.tic -= dt;
      if (reto.tic <= 0) { reto.tic = reto.t < 3 ? 0.25 : 0.5; ton(reto.t < 3 ? 2100 : 1700, 0, 0.04, "square", 0.025); }
      if (reto.t <= 0 || !(DUN.dentro && DUN.piso === 2)) {
        reto.activo = false; cristales.filter((o) => o.tipo === "reto").forEach((o) => ponerCristal(o, false));
        if (DUN.dentro) { ton(400, 200, 0.4, "triangle", 0.07); decir("¡Casi! Se apagaron. Prendé los tres más rápido."); }
      }
    }
    // abrir cofres al llegar
    if (!pausa) for (const c of cofres) {
      if (c.abierto || !c.g.visible || (c.piso != null ? !activo(c.piso) : DUN.dentro)) continue;
      // solo parado: si se abre en el aire, la pausa lo deja caer (pasaba arriba del crayon)
      if (Math.hypot(J.x - c.x, J.z - c.z) < 1.7 && J.alto < 0.05 && Math.abs(pie - c.y) < 0.5) { abrirCofre(c); break; }
    }
  }
  // Kira cava en la X de flores
  function kira() {
    if (!X || !cofreKira || tiene("kira") || cofreKira.g.visible || PK.tarea || DUN.dentro) return false;
    if (Math.hypot(J.x - X.x, J.z - X.z) > 10) return false;
    sonido.guau(); PK.gesto = 0.6; decir("¡Kira huele algo debajo de la X de flores!");
    mandar(PK, [[X.x, X.z]], () => { if (PK.tarea) PK.tarea.espera = 2.2; }, () => subirCofre(cofreKira, "💭 ¡Kira encontró un cofre enterrado! ¡Bien ahí, Kira!"));
    return true;
  }
  // lo que Lola puede oler (24b-perras-ayudan.js)
  function ocultos() {
    const l = [];
    if (X && !tiene("kira")) l.push({ id: "t_kira", x: X.x, z: X.z });
    if (matasX && !tiene("pasto")) l.push({ id: "t_pasto", x: matasX.x, z: matasX.z });
    for (const v of vasijas) if (v.oro && v.vis) l.push({ id: "t_vasija", x: v.x, z: v.z });
    return l;
  }
  return { tick, kira, ocultos, vasijas, matas, parches, braseros, cristales, cofres, lugares, romper, prenderEspada, tesoro, TESOROS, reto, get listo() { return listo.ya; }, get fuego() { return fuego; }, get X() { return X; }, matasX: () => matasX };
})();
