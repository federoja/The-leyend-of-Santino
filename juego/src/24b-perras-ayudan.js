// ---------- las perras ayudan solas: Lola huele secretos y deja huellitas; Kira ladra cuando viene un borrón ----------
const PERRAS_AYUDAN = (() => {
  // --- huellitas doradas en el piso (una sola malla para todas)
  const tex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.beginPath(); x.ellipse(32, 40, 13, 11, 0, 0, 7); x.fill();
    for (const [a, b] of [[17, 22], [27, 15], [37, 15], [47, 22]]) { x.beginPath(); x.ellipse(a, b, 5.5, 7, 0, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const MAX = 36, geo = new THREE.PlaneGeometry(0.5, 0.5); geo.rotateX(-Math.PI / 2);
  const huellas = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: 0xffe866, transparent: true, depthWrite: false, depthTest: false, fog: false }), MAX); // se ven por encima del pasto
  huellas.frustumCulled = false; huellas.renderOrder = 4; huellas.count = 0; scene.add(huellas);
  const marcas = []; // { x, y, z, giro, nace, vida }
  const d = new THREE.Object3D();
  function rastro(x0, z0, x1, z1) {
    marcas.length = 0;
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.min(MAX, Math.floor(L / 0.7)), giro = Math.atan2(x1 - x0, z1 - z0);
    const lx = Math.cos(giro), lz = -Math.sin(giro);
    for (let i = 1; i <= n; i++) {
      const u = i / (n + 1), lado = i % 2 ? 0.16 : -0.16, x = x0 + (x1 - x0) * u + lx * lado, z = z0 + (z1 - z0) * u + lz * lado;
      marcas.push({ x, z, y: suelo(x, z) + 0.04, giro, nace: i * 0.07, vida: 14 + i * 0.07 });
    }
  }
  let ola = 0;
  function pintarHuellas(dt) {
    let n = 0, i = 0; ola += dt;
    for (const m of marcas) {
      m.nace -= dt; m.vida -= dt;
      if (m.nace > 0 || m.vida <= 0) continue;
      const s = Math.min(1, -m.nace * 6) * Math.min(1, m.vida / 1.5) * (1 + 0.3 * Math.max(0, Math.sin(ola * 5 - i++ * 0.55))); // una onda que va hacia el secreto
      d.position.set(m.x, m.y + 0.06, m.z); d.rotation.set(0, m.giro, 0); d.scale.setScalar(Math.max(0.001, s)); d.updateMatrix();
      huellas.setMatrixAt(n++, d.matrix);
    }
    huellas.count = n; huellas.instanceMatrix.needsUpdate = true;
  }
  // --- carteles redondos arriba de las perras
  const icoLola = icono("👃", 0.42), icoKira = icono("❗", 0.42);
  for (const s of [icoLola, icoKira]) { s.visible = false; s.material.depthTest = false; s.renderOrder = 5; scene.add(s); }
  const muestra = { lola: 0, kira: 0 };
  function cartel(s, k, alto, tiempo, t) {
    if (tiempo <= 0) { s.visible = false; return; }
    s.visible = true; s.position.set(k.x, suelo(k.x, k.z) + alto + Math.sin(t * 8) * 0.04, k.z);
    s.scale.setScalar(0.42 * Math.min(1, (1.6 - Math.max(0, tiempo - 0.2)) * 6));
  }
  // --- lo que Lola puede oler: cuevas secretas sin abrir y figuritas que se están buscando
  const olido = new Map(); // id -> momento en que se puede volver a oler
  function blancos() {
    const l = [];
    for (const s of SECRETOS) if (!s.hecho && !P.secretos.includes(s.id)) l.push({ id: "s_" + s.id, x: s.x, z: s.z });
    if (P.figuMision) for (const f of MAS.sueltas) if (!P.figus.includes(f.k)) l.push({ id: "f_" + f.k, x: f.x, z: f.z });
    for (const s of MUNDO.ocultos()) l.push(s); // tesoros escondidos (27d-mundo.js)
    return l;
  }
  let reloj = 0, avisoKira = 0, vecesLola = 0, vecesKira = 0;
  const avisados = new WeakMap();
  function tranquilo() { return jugando && !cine.activa && !dlg.abierto && !enCueva && !DUN.dentro && !JEFE.activo && !window.__AVION?.volando; }
  function tick(dt, t) {
    pintarHuellas(dt);
    muestra.lola -= dt; muestra.kira -= dt; PL.huele = Math.max(0, (PL.huele || 0) - dt);
    cartel(icoLola, PL, 0.62, muestra.lola, t); cartel(icoKira, PK, 0.78, muestra.kira, t);
    if ((reloj -= dt) > 0 || !tranquilo()) return;
    reloj = 0.35;
    // Kira: un borrón despierto se acerca y todavía no te vio
    if (P.espada && t > avisoKira) {
      for (const b of borrones) {
        if (b.dormido || b.muere !== 0 || b.alerta || b.tipo === "ladron" || !b.g.visible) continue;
        const dist = Math.hypot(b.x - J.x, b.z - J.z);
        if (dist > 14 || dist < 5 || (avisados.get(b) || 0) > t) continue;
        avisados.set(b, t + 40); avisoKira = t + 20;
        sonido.guau(); PK.gesto = 0.6; PK.rumbo = Math.atan2(b.x - PK.x, b.z - PK.z); muestra.kira = 1.6;
        if (vecesKira++ < 2) decir("¡Guau! Kira avisa: ¡viene un borrón!");
        break;
      }
    }
    // Lola: huele algo escondido cerca, se para a olfatear y deja el rastro
    if (!PL.tarea && muestra.lola <= 0) {
      for (const b of blancos()) {
        const dist = Math.hypot(b.x - J.x, b.z - J.z);
        if (dist > 24 || dist < 5 || (olido.get(b.id) || 0) > t) continue;
        if (borrones.some((o) => !o.dormido && o.muere === 0 && o.alerta && Math.hypot(o.x - J.x, o.z - J.z) < 10)) break;
        olido.set(b.id, t + 50);
        const px = J.x + (b.x - J.x) / dist * 1.6, pz = J.z + (b.z - J.z) / dist * 1.6;
        mandar(PL, [[px, pz]], () => { PL.tarea.espera = 1.3; PL.tarea.sinCavar = true; PL.huele = 1.3; PL.rumbo = Math.atan2(b.x - px, b.z - pz); muestra.lola = 1.8;
          for (let i = 0; i < 3; i++) bip(1250 + i * 60, 0.04, "triangle", 0.045, i * 0.16); },
        () => { rastro(PL.x, PL.z, b.x, b.z); sonido.guau(); PL.gesto = 0.5;
          decir(vecesLola++ ? "¡Lola encontró otro rastro! Seguí las huellitas." : "¡Lola olió algo escondido! Seguí las huellitas doradas."); });
        break;
      }
    }
  }
  return { tick, rastro, huellas, tranquilo };
})();
