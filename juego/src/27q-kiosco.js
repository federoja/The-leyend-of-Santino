// ---------- el kiosco por dentro: mostrador, estantes y lo elegido girando sobre el pedestal ----------
// Es una escena aparte: mientras está abierto el mundo queda quieto y no se dibuja (como en las casas).
// La lista, los precios y las compras están en 14-capitulo1-familia-kiosco.js.
const KIOSCO = (() => {
  const sala = new THREE.Scene(), vista = new THREE.PerspectiveCamera(40, 2, .05, 40); sala.background = new THREE.Color(0xe9a65a);
  const luz = new THREE.DirectionalLight(0xfff0d8, 1.75); luz.position.set(-2.5, 5, 6);
  sala.add(luz, new THREE.HemisphereLight(0xfffaf0, 0xffceaf, 1.5));
  const PODIO = new THREE.Vector3(-.05, 1.5, -.05), CENTRO_X = .35, LEJOS = 5.2;
  // cómo se para cada modelo: [x, y, z] en radianes
  const GIRO = { Zapas: [.3, .75, 0], Botas: [.15, .7, 0], Panuelo: [-1.05, 0, 0], Collar: [-1.05, 0, 0], Alfajor: [.45, 0, 0], Flores: [.35, 0, 0], Hueso: [0, 0, 0] };
  const sombra = ([x, z, y], r) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: 0x422443, transparent: true, opacity: .3, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + .012, z); m.visible = false; sala.add(m); return m; };
  const LUGAR = { santi: [-1.78, .95, .4], kira: [-2.0, .04, .88], lola: [-1.42, .08, .88] }, piso = { santi: sombra(LUGAR.santi, .27), kira: sombra(LUGAR.kira, .24), lola: sombra(LUGAR.lola, .2) };

  // --- cartelitos: precio o tilde
  const carteles = new Map();
  function cartelito(clave) {
    if (carteles.has(clave)) return carteles.get(clave);
    const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d");
    if (clave === "si") { x.fillStyle = "#3f9d49"; x.beginPath(); x.arc(64, 32, 27, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 5; x.stroke(); x.lineWidth = 9; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(51, 33); x.lineTo(61, 43); x.lineTo(78, 22); x.stroke(); }
    else {
      const [n, alcanza] = clave.split("|");
      x.fillStyle = alcanza === "1" ? "#fffbe8" : "#d9c9ae"; x.strokeStyle = "#7a4526"; x.lineWidth = 5; x.beginPath(); x.roundRect(5, 7, 118, 50, 16); x.fill(); x.stroke();
      const estr = n === "x10"; x.fillStyle = "#ffc02e"; x.strokeStyle = "#a8650f"; x.lineWidth = 4; x.beginPath();
      if (estr) for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 17, a = i * Math.PI / 5; x.lineTo(32 + Math.sin(a) * r, 33 - Math.cos(a) * r); } else x.arc(32, 32, 15, 0, 7);
      x.closePath(); x.fill(); x.stroke(); x.fillStyle = "#4a2a10"; x.font = "bold 38px 'Trebuchet MS', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(estr ? "10" : n, 83, 34);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }); carteles.set(clave, m); return m;
  }

  // --- los objetos: cada modelo se centra y se lleva a tamaño 1
  const hechos = new Map(); let armado = false, puestos = [];
  function objeto(m) {
    if (hechos.has(m)) return hechos.get(m);
    const g = new THREE.Group(), eje = new THREE.Group(), p = COSAS.pieza(m, .01); if (!p) return null;
    if (GIRO[m]) p.rotation.set(...GIRO[m]); if (m.startsWith("Esp")) p.rotation.z = -.62;
    p.updateMatrixWorld(true); const caja = new THREE.Box3().setFromObject(p, true), t = caja.getSize(new THREE.Vector3()), k = 1 / Math.max(t.x, t.y, t.z * .8);
    p.children[0].material = outlineMat(+(.011 / k).toPrecision(2));
    p.position.sub(caja.getCenter(new THREE.Vector3())).multiplyScalar(k); p.scale.setScalar(k); eje.add(p); g.add(eje);
    const o = { g, eje, alto: t.y * k, plano: Math.min(t.x, t.z) < .4 * Math.max(t.x, t.y) }; hechos.set(m, o); return o;
  }
  function armarLocal() {
    if (armado || !COSAS.lista) return; armado = true;
    const l = new THREE.Mesh(COSAS.piezas.get("Local").geometry, TRAJES.material); sala.add(l);
  }
  // reparte lo del estante en dos tablas
  function acomodar(saltar = false) {
    for (const q of puestos) { sala.remove(q.o.g, q.c); } puestos = [];
    if (!COSAS.lista) return;
    const l = listaTienda(), cols = Math.max(3, Math.ceil(l.length / 2)), paso = 3.3 / cols, tam = Math.min(.66, paso * .92);
    l.forEach((a, i) => {
      const o = objeto(a.m); if (!o) return; const fila = i < cols ? 0 : 1, enFila = fila ? l.length - cols : Math.min(cols, l.length);
      const x = 2.38 + ((fila ? i - cols : i) - (enFila - 1) / 2) * paso, y = [1.625, .725][fila], c = new THREE.Sprite(); c.scale.set(.36, .18, 1); c.renderOrder = 6; c.position.set(x, y + .02, -.93);
      const q = { a, o, c, i, x, y: y + .03 + o.alto * tam / 2, z: -1.36, tam, s: 0 }; o.g.position.set(q.x, q.y, q.z); o.g.scale.setScalar(saltar ? .01 : tam); sala.add(o.g, c); puestos.push(q);
    });
    marcar();
  }
  function marcar() { for (const q of puestos) q.c.material = cartelito(q.a.agotado() ? "si" : q.a.precio ? `${q.a.precio}|${P.monedas >= q.a.precio ? 1 : 0}` : `x10|${J.estrellas >= 10 ? 1 : 0}`); }

  // --- papelitos al comprar
  const NP = 46, papel = new THREE.InstancedMesh(new THREE.PlaneGeometry(.07, .045), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NP), pap = Array.from({ length: NP }, () => ({ v: 0 })); papel.frustumCulled = false; papel.visible = false; sala.add(papel);
  { const c = new THREE.Color(); for (let i = 0; i < NP; i++) papel.setColorAt(i, c.set([0xff5d86, 0xffd23a, 0x42a8f5, 0x55cc62, 0xffffff][i % 5])); }
  const O = new THREE.Object3D(); let salto = 0, festeja = 0, habla = 0;
  function festejar(conSanti = true) {
    salto = 1; papel.visible = true;
    for (const p of pap) { const a = Math.random() * 6.28, f = .8 + Math.random() * 1.5; Object.assign(p, { v: 1.5 + Math.random() * .6, x: PODIO.x, y: PODIO.y, z: PODIO.z + .2, vx: Math.cos(a) * f, vy: 1.6 + Math.random() * 1.8, vz: Math.sin(a) * f * .5, g: Math.random() * 6 }); }
    if (conSanti && acciones.festejo) { festeja = 1.3; aTiempo("festejo", 1.3); animar("festejo", true, .2); }
  }

  // --- quienes están en el local: se traen del mundo y al salir vuelven a donde estaban
  let vienen = [], camara = null;
  const traer = (g, [x, z, y], ang, esc) => { vienen.push({ g, padre: g.parent, pos: g.position.clone(), rot: g.rotation.clone(), esc: g.scale.clone(), ver: g.visible, va: () => { sala.add(g); g.position.set(x, y, z); g.rotation.set(0, ang, 0); if (esc) g.scale.setScalar(esc); } }); };
  let recien = false; // el kiosco se abre en medio de un cuadro y lo que queda de ese cuadro todavía acomoda a Santino en el mundo: se ubican en el siguiente
  function abrir() {
    COSAS.bajar(); HUESOS.restaurar(); vienen = []; camara = { yaw: cam.yaw, pitch: cam.pitch, libre: cam.libre };
    traer(santino, LUGAR.santi, .5, 1); traer(kira, LUGAR.kira, .45, 1.45); traer(lola, LUGAR.lola, .15, 1.5);
    if (!tienda.mias) traer(kiosquero, [-1.12, -.78, 0], .22);
    for (const v of vienen) v.va(); recien = true; animar("quieto"); armarLocal(); acomodar(true); festeja = salto = 0;
    document.getElementById("veloCasa")?.animate([{ opacity: .96 }, { opacity: 0 }], { duration: 340, easing: "ease-out" });
  }
  function cerrar() {
    for (const v of vienen) { v.padre.add(v.g); v.g.position.copy(v.pos); v.g.rotation.copy(v.rot); v.g.scale.copy(v.esc); v.g.visible = v.ver; } vienen = [];
    if (camara) Object.assign(cam, camara); camara = null; for (const p of pap) p.v = 0; papel.visible = false; animar("quieto");
    for (const q of puestos) sala.remove(q.o.g, q.c); puestos = [];
    document.getElementById("veloCasa")?.animate([{ opacity: .96 }, { opacity: 0 }], { duration: 340, easing: "ease-out" });
  }
  function voz01() { if (!HABLA.fuente || !HABLA.muestras || !audio) return 0; const i = Math.floor((audio.currentTime - HABLA.comienzo) * HABLA.fuente.buffer.sampleRate); let s = 0; for (let k = 0; k < 64; k++) s += Math.abs(HABLA.muestras[i + k * 13] || 0); return Math.min(1, Math.max(0, s * .205 - .035)); }
  const hacia = (de, a, k) => de + difAng(a, de) * k;
  function tick(real, t) {
    const dt = Math.min(.05, real); leerEntrada(dt); entradaTienda(); sinPulsos(); if (!tienda.abierta) return;
    if (recien) { recien = false; for (const v of vienen) v.va(); }
    if (COSAS.lista && !armado) { armarLocal(); acomodar(true); }
    const a = elegidoTienda(), k = 1 - Math.exp(-9 * dt), perras3 = a?.est === 2;
    // Santino se prueba la ropa; en el estante de las perras posan ellas
    santino.visible = piso.santi.visible = !perras3; kira.visible = lola.visible = piso.kira.visible = piso.lola.visible = perras3;
    COSAS.vestir(); COSAS.moverPerras(); TRAJES.tick(-1);
    const deEspalda = a?.ranura === "capa" && !festeja; santino.rotation.y = hacia(santino.rotation.y, deEspalda ? 2.75 + Math.sin(t * 1.1) * .35 : (a?.ranura === "espada" ? .95 : .4) + Math.sin(t * .7) * .12, 1 - Math.exp(-6 * dt));
    if (festeja > 0) { festeja -= dt; if (festeja <= 0) { festeja = 0; animar("quieto"); } }
    const cara = retratosVivos.get("santino"); cara?.antes?.(); mezclarPosturas(dt); mixer.update(dt); cara?.tick(t, dt, 0, festeja || a?.ranura ? "alegría" : ""); CAPA.tick(dt, t, deEspalda ? 1.2 : 0, 0); MORRAL.tick(dt, t, 0);
    CUERPO_PERRA.tick(PK, "kira", 0, dt, t, salto > 0 ? 1 : .45, false); CUERPO_PERRA.tick(PL, "lola", 0, dt, t, salto > 0 ? 1 : .45, false);
    kira.position.y = LUGAR.kira[2] + (salto > 0 && perras3 ? Math.abs(Math.sin(t * 9)) * .09 : 0); lola.position.y = LUGAR.lola[2] + (salto > 0 && perras3 ? Math.abs(Math.sin(t * 10 + 1)) * .09 : 0);
    // el kiosquero mueve la boca con su voz grabada
    const u = kiosquero.userData;
    if (!tienda.mias && u.mix) { u.cuerpo.visible = true; for (const b of u.bordes || []) b.visible = true; const est = salto > 0 && u.acc.festejo ? "festejo" : HABLA.fuente && u.acc.charla ? "charla" : "quieto";
      if (est !== u.accAhora && u.acc[est]) { u.acc[est].reset().setEffectiveWeight(1).fadeIn(.22).play(); u.acc[u.accAhora]?.fadeOut(.22); u.accAhora = est; }
      u.rostro?.antes?.(); u.mix.update(dt); habla += (voz01() - habla) * .5; u.rostro?.tick?.(t, dt, habla, "alegría", 0, false, !!HABLA.fuente); }
    // el elegido viaja al pedestal y gira; el resto espera en su lugar
    salto = Math.max(0, salto - dt * .8);
    for (const q of puestos) {
      const sel = q.a === a, g = q.o.g, tm = sel ? .92 : q.tam; q.s += ((sel ? 1 : 0) - q.s) * k;
      g.position.x += ((sel ? PODIO.x : q.x) - g.position.x) * k; g.position.y += ((sel ? .99 + q.o.alto * .46 + .05 + Math.sin(t * 2) * .025 + Math.sin(Math.min(1, salto) * Math.PI) * .22 : q.y) - g.position.y) * k; g.position.z += ((sel ? PODIO.z : q.z) - g.position.z) * k; if (q.s > .03 && q.s < .97) g.position.z += Math.sin(q.s * Math.PI) * .02;
      g.scale.setScalar(g.scale.x + (tm - g.scale.x) * k); q.o.eje.rotation.y = sel ? (q.o.plano && !salto ? hacia(q.o.eje.rotation.y, Math.sin(t * 1.2) * .75, k) : q.o.eje.rotation.y + dt * (salto > 0 ? 6 : .9)) : hacia(q.o.eje.rotation.y, -.28 + Math.sin(t * .8 + q.i) * .1, k);
      q.c.visible = !sel;
    }
    if (papel.visible) { let vivos = 0; pap.forEach((p, i) => { if (p.v > 0) { p.v -= dt; p.vy -= 4.2 * dt; const f = Math.exp(-1.2 * dt); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; vivos++; } O.position.set(p.x, p.y, p.z); O.rotation.set(t * 5 + p.g, t * 4 + p.g * 2, 0); O.scale.setScalar(p.v > 0 ? 1 : 0); O.updateMatrix(); papel.setMatrixAt(i, O.matrix); }); papel.instanceMatrix.needsUpdate = true; papel.visible = vivos > 0; }
    // el ancho del local entra siempre; en pantallas más cuadradas se ve más alto
    vista.aspect = camera.aspect; vista.fov = THREE.MathUtils.clamp(2 * Math.atan(.7 / vista.aspect) * 180 / Math.PI, 33, 62); vista.updateProjectionMatrix();
    vista.position.set(CENTRO_X, 1.75, LEJOS); vista.lookAt(CENTRO_X, 1.4, 0);
    renderer.render(sala, vista);
  }
  // qué objeto hay debajo del dedo (el más cercano, con margen para dedos chicos)
  const V = new THREE.Vector3();
  function tocado(px, py) {
    let mejor = -1, cerca = 1; const W = innerWidth, H = innerHeight;
    for (const q of puestos) { V.set(q.x, q.y, q.z).project(vista); const x = (V.x + 1) / 2 * W, y = (1 - V.y) / 2 * H; V.set(q.x + .3, q.y, q.z).project(vista); const r = Math.max(26, Math.abs((V.x + 1) / 2 * W - x) * 1.15), d = Math.hypot(px - x, py - y) / r; if (d < cerca) { cerca = d; mejor = q.i; } }
    return mejor;
  }
  return { abrir, cerrar, tick, acomodar, marcar, festejar, tocado, sala, vista, get puestos() { return puestos; }, get armado() { return armado; } };
})();
