// Los aviones de papel unen el Pueblo, la Laguna y, con las dos llaves, el pie de la Torre. No teletransportan: se vuela y se ve todo el mapa.
// La posición de J avanza en cada cuadro, así cada zona se dibuja sola al pasar por encima.
const AVION = (() => {
  const LUGARES = {
    pueblo: { nombre: "al Pueblo", c: TIERRAS[0].c, r: 62 },
    laguna: { nombre: "a la Laguna", c: TIERRAS[1].c, r: 62 },
    torre: { nombre: "a la Torre", c: [-46, -178], r: 40 },
  };
  // Hay un avión por destino. Cada uno baja en el que hace el viaje inverso.
  const paradas = [
    { id: "pueblo", en: "pueblo", va: "laguna", x: -162, z: -50, baja: 3.6 },
    { id: "laguna", en: "laguna", va: "pueblo", x: 224, z: -41, baja: -3.6 },
    { id: "pueblo-torre", en: "pueblo", va: "torre", x: -162, z: -59.5, baja: 3.6 },
    { id: "torre-pueblo", en: "torre", va: "pueblo", x: -54, z: -174, baja: -3.6 },
    { id: "laguna-torre", en: "laguna", va: "torre", x: 227, z: -54.5, baja: 3.6 },
    { id: "torre-laguna", en: "torre", va: "laguna", x: -45.5, z: -169.5, baja: -3.6 },
  ];
  for (const p of paradas) {
    p.otra = paradas.find((q) => q.en === p.va && q.va === p.en);
    p.largo = Math.hypot(p.otra.x - p.x, p.otra.z - p.z);
    p.dura = Math.max(8.5, p.largo * 0.0389); p.altura = Math.min(24, p.largo * 0.1);
  }
  const  COLORES = [0xe8553f, 0xf08a3c, 0xf4c430, 0x58b85c, 0x4a9fe0, 0xb06fd8];
  const breve = matchMedia("(prefers-reduced-motion:reduce)"), D = new THREE.Object3D();
  const abierto = () => P.campana && !PASEO && !VISITA;
  const sale = (p) => abierto() && (p.en !== "torre" && p.va !== "torre" || llavesTorre());

  // Hoja doblada: dos alas y la quilla, con los bordes repasados con crayón.
  function modelo() {
    const g = new THREE.Group(), n = [0, 0, 2.9], c = [0, 0, -1.7], q = [0, -0.75, -1.5];
    const geo = new THREE.BufferGeometry(), v = [];
    for (const s of [-1, 1]) v.push(...n, ...[s * 2.1, 0.32, -1.7], ...[s * 0.12, 0, -1.7], ...n, ...[s * 0.12, 0, -1.7], ...q);
    geo.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals();
    const hoja = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xfffdf4, side: THREE.DoubleSide, emissive: 0x4a4a55 }));
    hoja.castShadow = true; g.add(hoja);
    const raya = (a, b, color, r = 0.045) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = part(g, new THREE.CylinderGeometry(r, r, A.distanceTo(B), 6), color, A.clone().add(B).multiplyScalar(0.5).toArray(), { outline: false });
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
    };
    for (const s of [-1, 1]) {
      const p = [s * 2.1, 0.32, -1.7];
      raya(n, p, 0xe8553f); raya(p, [s * 0.12, 0, -1.7], 0x4a9fe0);
      raya([s * 0.55, 0.1, 0.35], [s * 1.15, 0.2, -1.5], 0xf4c430, 0.035); raya([s * 0.95, 0.17, -0.1], [s * 1.55, 0.26, -1.5], 0x58b85c, 0.035);
    }
    raya(n, q, 0xb06fd8); raya(c, q, 0xb06fd8);
    scene.add(g); return g;
  }
  for (const p of paradas) {
    p.y = suelo(p.x, p.z); p.g = modelo();
    const otra = p.otra; p.rumbo = Math.atan2(otra.x - p.x, otra.z - p.z);
    const base = p.base = new THREE.Group(); base.position.set(p.x, p.y + 0.05, p.z); scene.add(base);
    COLORES.forEach((col, k) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(2.1 + k * 0.13, 2.23 + k * 0.13, 40), new THREE.MeshBasicMaterial({ color: col }));
      m.rotation.x = -Math.PI / 2; base.add(m);
    });
    const c = etiqueta("Volar " + LUGARES[p.va].nombre, 512); c.scale.multiplyScalar(1.7); c.position.y = 2.2; base.add(c); p.cartel = c;
  }
  // Estrellas en el aire: van de lado a lado para que valga la pena mover la palanca.
  const TOTAL = 10, silueta = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 0.48 : 1; silueta[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); }
  silueta.closePath();
  const matE = new THREE.MeshBasicMaterial({ color: 0xffdb60, side: THREE.DoubleSide }); BRILLA.push([matE, 1.35]);
  const estrellasAire = new THREE.InstancedMesh(new THREE.ShapeGeometry(silueta), matE, TOTAL);
  estrellasAire.frustumCulled = false; estrellasAire.visible = false; scene.add(estrellasAire);

  // En el aire solo sirve la palanca: el resto de los controles y el mapa se esconden.
  document.head.insertAdjacentHTML("beforeend", `<style>body.volando :is(#mapa-aro,#mapa,#mapa *,#objetivo,#perras,#b-pausa,#b-ayuda,#hud .btn){visibility:hidden!important}</style>`);
  let v = null, espera = null; // el vuelo en curso y la parada de la que hay que alejarse para volver a subir
  const punto = (s, lado) => { const { a, b } = v; return [a.x + (b.x - a.x) * s + v.dz * lado, a.z + (b.z - a.z) * s - v.dx * lado]; };
  const alto = (s) => { const k = THREE.MathUtils.smoothstep(s, 0, 0.16) * (1 - THREE.MathUtils.smoothstep(s, 0.84, 1)); return (v.a.y + (v.b.y - v.a.y) * s) * (1 - k) + v.a.altura * k + 0.75; };
  function cerca() {
    if (!abierto() || v || J.alto > 0 || enCueva || DUN.dentro || JEFE.activo || KER.juego) return null;
    return paradas.find((p) => p !== espera && sale(p) && Math.hypot(p.x - J.x, p.z - J.z) < 2.9) ? "avion" : null;
  }
  // A qué parada mandar cuando lo que falta queda en el lugar de llegada de un avión.
  function parada(d) {
    if (!abierto() || !d) return null;
    const en = (l, x, z) => Math.hypot(x - LUGARES[l].c[0], z - LUGARES[l].c[1]) < LUGARES[l].r || l === "torre" && Math.hypot(x - TORRE[0], z - TORRE[1]) < 30;
    const p = paradas.find((q) => sale(q) && en(q.en, J.x, J.z) && !en(q.en, d[0], d[1]) && en(q.va, d[0], d[1]));
    return p ? [p.x, p.z] : null;
  }
  async function volar() {
    if (!cerca()) return;
    const a = paradas.find((p) => p !== espera && sale(p) && Math.hypot(p.x - J.x, p.z - J.z) < 2.9), b = a.otra, largo = a.largo;
    pausa = true; sinPulsos(); J.vel = J.ex = J.ez = J.rueda = J.ataque = 0;
    if (breve.matches) {
      fundido.style.opacity = 1; await esperar(500); await PORLUGAR.tapar(PORLUGAR.cerca([[b.x, b.z]], 60)); v = { a, b, breve: true }; llegar(); fundido.style.opacity = 0; return;
    }
    v = { a, b, t: 0, s: 0, lado: 0, vl: 0, mando: 0, juntas: 0, tomadas: new Set(), dx: (b.x - a.x) / largo, dz: (b.z - a.z) / largo, premio: !(P.vuelos || []).includes(a.id), desde: camera.position.clone(), k: 0 };
    v.estrellas = Array.from({ length: TOTAL }, (_, i) => { const s = 0.17 + 0.66 * i / (TOTAL - 1), lado = 5.2 * Math.sin(i * 1.05 + 0.6), [x, z] = punto(s, lado); return { s, lado, x, z, y: alto(s) + 0.7 }; });
    estrellasAire.visible = true; sonido.magia(); document.body.classList.add("volando");
    decir(v.premio ? "¡A volar! Mové la palanca y juntá las estrellas." : "¡A volar! Mové la palanca para los costados.");
  }
  function llegar() {
    const { a, b, premio, juntas, breve: corto } = v, r = b.rumbo + Math.PI;
    a.g.position.set(a.x, a.y + 0.9, a.z); v = null; espera = b; estrellasAire.visible = false; document.body.classList.remove("volando");
    // Se baja al costado, del lado del camino: detrás, el avión estacionado taparía la cámara.
    const [bx, bz] = fueraDeCol(b.x, b.z + b.baja, 0.4);
    Object.assign(J, { x: bx, z: bz, alto: 0, vy: 0, vel: 0, rumbo: r, doble: false, saltoPendiente: 0 });
    PK.x = J.x + 1; PK.z = J.z + 0.8; PL.x = J.x - 1; PL.z = J.z + 0.8; PASO2.seguro = [J.x, J.z];
    cam.yaw = r + Math.PI; cam.pitch = 0.26; cam.libre = 0; CAMS.ok = false; pausa = false; sinPulsos();
    if (corto && !(P.vuelos || []).includes(a.id)) (P.vuelos ??= []).push(a.id); // sin paseo, el viaje igual cuenta
    if (premio && juntas) { P.monedas += juntas * 2; (P.vuelos ??= []).push(a.id); decir(`¡${juntas} estrellas! Te ganaste ${juntas * 2} monedas.`); }
    FX.anillo(J.x, b.y + 0.2, J.z, 0xffe14a, 2.6, 0.6); sonido.estrella();
    actualizarDescanso(); guardar(); pintarEstrellas(); SENDEROS.mostrar();
  }
  let enParada = false, proxima = 0;
  // Va después de mover a Santino y a las perras: mientras vuelan, los lleva el avión.
  function tick(dt, t) {
    const aire = !enCueva && !DUN.dentro && cine.lugar !== "sala";
    for (const p of paradas) {
      const ver = aire && sale(p);
      const lejos = Math.hypot(camera.position.x - p.x, camera.position.z - p.z);
      p.base.visible = ver && lejos < 110; p.cartel.visible = lejos > 6.5; // de muy cerca taparía la pantalla
      p.g.visible = v?.t !== undefined ? p === v.a : ver && lejos < 110;
      if (!v || p !== v.a) { p.g.position.set(p.x, p.y + 0.95 + Math.sin(t * 1.8) * 0.09, p.z); p.g.rotation.set(0, p.rumbo, Math.sin(t * 1.3) * 0.04); }
    }
    // El cartel del objetivo cambia al entrar o salir de la isla.
    if (jugando && !v && t > proxima) { proxima = t + 0.6; const hay = !!parada(destino()); if (hay !== enParada) { enParada = hay; pintarEstrellas(); } }
    if (espera && Math.hypot(espera.x - J.x, espera.z - J.z) > 3.4) espera = null;
    if (!v || v.t === undefined) {
      if (aire && jugando && !pausa && !P.vuelos?.length) for (const p of paradas) if (sale(p) && Math.hypot(p.x - J.x, p.z - J.z) < 9) decirUnaVez(`¡Un avión de papel! Acercate y tocá el botón para volar ${LUGARES[p.va].nombre}.`);
      return;
    }
    v.t += dt;
    // Arranca y frena suave; en el medio va parejo.
    const u = Math.min(1, v.t / v.a.dura), r = 0.18, vm = 1 / (1 - r), antes = v.s;
    v.s = u < r ? vm * u * u / (2 * r) : u > 1 - r ? 1 - vm * (1 - u) * (1 - u) / (2 * r) : vm * (u - r / 2);
    const suelta = THREE.MathUtils.smoothstep(v.s, 0.04, 0.12) * (1 - THREE.MathUtils.smoothstep(v.s, 0.86, 0.96));
    v.vl += (v.mando * 9 * suelta - v.vl) * (1 - Math.exp(-4 * dt)); v.lado = Math.max(-7.5, Math.min(7.5, v.lado + v.vl * dt));
    if (v.s > 0.84) v.lado *= Math.exp(-3 * dt);
    const [x, z] = punto(v.s, -v.lado), y = alto(v.s), sube = (alto(Math.min(1, v.s + 0.01)) - y) / (v.a.largo * 0.01), rumbo = v.a.rumbo;
    v.y = y;
    J.x = x; J.z = z; J.vy = 0; J.rumbo = rumbo; J.alto = Math.max(0, y + 0.06 - suelo(x, z)); J.vel = 0; J.doble = false;
    santino.position.set(x, y + 0.06, z); santino.rotation.set(0, rumbo, 0);
    const g = v.a.g; g.position.set(x, y, z); g.rotation.set(-Math.atan(sube) * 0.7, rumbo, v.vl * 0.045, "YXZ");
    for (const [k, lado] of [[PK, 0.75], [PL, -0.75]]) {
      k.x = x - v.dx * 1 + v.dz * lado; k.z = z - v.dz * 1 - v.dx * lado; k.rumbo = rumbo; k.tarea = null;
      k.p.position.set(k.x, y + 0.14, k.z); k.p.rotation.y = rumbo;
    }
    v.estrellas.forEach((e, i) => {
      if (!v.tomadas.has(i) && antes < e.s && v.s >= e.s && Math.abs(-v.lado - e.lado) < 2.6) {
        v.tomadas.add(i); v.juntas++; FX.brillo(e.x, e.y, e.z); bip([523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760][Math.min(9, v.juntas - 1)], 0.25, "triangle", 0.12);
      }
      D.position.set(e.x, e.y + Math.sin(t * 2 + i) * 0.15, e.z); D.rotation.set(0, rumbo + Math.sin(t * 2 + i) * 0.5, 0); D.scale.setScalar(v.tomadas.has(i) ? 0 : 0.85);
      D.updateMatrix(); estrellasAire.setMatrixAt(i, D.matrix);
    });
    estrellasAire.instanceMatrix.needsUpdate = true;
    if (Math.random() < 0.5) FX.gota(x - v.dx * 2, y, z - v.dz * 2, 0, 0.2, 0, COLORES[Math.floor(Math.random() * 6)], 0.1, 0.2, 0);
    if (u >= 1) llegar();
  }
  function camara(dt) {
    if (!v || v.t === undefined || cine.activa) return false;
    v.k += (1 - v.k) * (1 - Math.exp(-2.2 * dt));
    const [cx, cz] = punto(v.s, -v.lado * 0.7), d = 8.2;
    D.position.set(cx - v.dx * d, v.y + 3.5, cz - v.dz * d);
    camera.position.lerpVectors(v.desde, D.position, v.k);
    camera.lookAt(J.x + v.dx * 7 * v.k, v.y + 1 - 0.8 * v.k, J.z + v.dz * 7 * v.k);
    sun.target.position.set(J.x, v.y, J.z); sun.position.copy(sun.target.position).add(solOff);
    CAMS.ok = false; fovCamara(58, dt); return true;
  }
  return { cerca, volar, parada, tick, camara, paradas, estrellasAire, set mando(m) { if (v) v.mando = m; }, get volando() { return v?.t !== undefined; }, get vuelo() { return v; } };
})();
// El cartel del objetivo se dibuja mientras carga la partida, antes de llegar a esta parte.
window.__AVION = AVION;
