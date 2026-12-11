// --- paso 4b: la Torre del Timbre como mazmorra. Tres pisos con acertijos antes de la Nube:
// piso 1 pelea y llave chica, piso 2 palabras con letras (SOL y LUNA), piso 3 dos botones con Kira y la llave grande
const DUN = (() => {
  const [tx0, tz0] = TORRE, tx = -150, tz = 150, R = 13, YS = [40, 52, 64]; // los pisos flotan lejos, en un cielo libre
  const est = { dentro: false, piso: 0, sobre: null, palabra: 0, letra: 0, kiraAviso: 0, entrando: false };
  const hecho = (i) => (P.torrePiso || 0) > i;
  const muro = colisiones.find((c) => c.x === tx0 && c.z === tz0 && c.r === 14); // la pared de la torre: adentro no empuja
  // la puerta de la torre, mirando al puente
  const A = [-46, -184], du = Math.hypot(A[0] - tx0, A[1] - tz0), u = [(A[0] - tx0) / du, (A[1] - tz0) / du];
  const PUERTA = [tx0 + u[0] * 14.3, tz0 + u[1] * 14.3], candados = [];
  {
    const g = new THREE.Group(); g.position.set(PUERTA[0], 2, PUERTA[1]); g.rotation.y = Math.atan2(u[0], u[1]); scene.add(g);
    part(g, new THREE.BoxGeometry(3.2, 4.2, 0.6), 0x6b4a2a, [0, 2.1, 0]);
    part(g, new THREE.CylinderGeometry(1.6, 1.6, 0.6, 20, 1, false, 0, Math.PI), 0x6b4a2a, [0, 4.2, 0], { r: [Math.PI / 2, 0, Math.PI / 2] });
    part(g, new THREE.BoxGeometry(2.4, 3.6, 0.2), 0x2a1a10, [0, 1.8, 0.25], { outline: false });
    part(g, sph(0.16), 0xffd24a, [0.7, 1.8, 0.4], { outline: false });
    for (const [sx, col] of [[-0.55, 0x4a9fe0], [0.55, 0xff7fb0]]) {
      const c = new THREE.Group(); c.position.set(sx, 1.5, 0.48); g.add(c); candados.push(c);
      part(c, new THREE.BoxGeometry(0.55, 0.48, 0.2), col, [0, 0, 0]); part(c, new THREE.TorusGeometry(0.17, 0.055, 6, 14, Math.PI), 0xb8b8c8, [0, 0.24, 0]);
      part(c, sph(0.06), 0x2a1a10, [0, -0.02, 0.11], { outline: false });
      c.visible = !(P.torre || P.final || (P.torrePiso || 0) > 0);
    }
  }
  // los pisos: terrazas redondas con almenas, flotando arriba de la torre (solo se ve el piso donde estas)
  const pisos = YS.map((y, i) => {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    part(g, new THREE.CylinderGeometry(R, R - 1.2, 2.4, 48), [0xd9c7a2, 0xc9d7ef, 0xe6cfe8][i], [tx, y - 1.2, tz], { outline: false });
    part(g, new THREE.TorusGeometry(R - 0.6, 0.22, 6, 64), [0xd9483b, 0x4a9fe0, 0xb06fd8][i], [tx, y + 0.05, tz], { r: [Math.PI / 2, 0, 0], outline: false });
    for (let k = 0; k < 30; k++) { const a = k / 30 * Math.PI * 2; part(g, new THREE.BoxGeometry(1.8, k % 2 ? 0.5 : 0.85, 0.8), 0xf0e2c6, [tx + Math.cos(a) * R, y + (k % 2 ? 0.25 : 0.42), tz + Math.sin(a) * R], { r: [0, -a - Math.PI / 2, 0] }); }
    // bandera en el medio de cada almena alta, para que se vea a lo lejos
    PISOS.push({ x: tx, z: tz, r: R, y, activo: () => est.dentro && est.piso === i });
    // portal al piso de arriba, con su reja
    const portal = new THREE.Group(); portal.position.set(tx, y, tz - 7.6); g.add(portal);
    part(portal, new THREE.TorusGeometry(1.3, 0.2, 8, 32), i === 2 ? 0xffd24a : 0xf0e2c6, [0, 1.5, 0]);
    const luz = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({ color: 0x3a2a5a, transparent: true, opacity: 0.9 }));
    luz.position.y = 1.5; portal.add(luz);
    const reja = new THREE.Group(); reja.position.set(0, 0, 1.0); portal.add(reja);
    for (let b = -2; b <= 2; b++) part(reja, new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), i === 2 ? 0xffd24a : 0x7a7f8f, [b * 0.55, 1.6, 0]);
    part(reja, new THREE.BoxGeometry(2.8, 0.16, 0.16), i === 2 ? 0xffd24a : 0x7a7f8f, [0, 2.6, 0]);
    part(reja, new THREE.BoxGeometry(0.5, 0.6, 0.25), i === 2 ? 0xd9483b : 0xc9a040, [0, 1.4, 0.1]); // el candado
    return { g, y, portal, luz, reja, abierta: false };
  });
  const L = (i, x, z) => [tx + x, z + tz, pisos[i].y];
  // --- llaves y cofres
  const llave = (grande) => {
    const g = new THREE.Group(), c = grande ? 0xffc21a : 0xffe07a;
    part(g, new THREE.TorusGeometry(0.22, 0.07, 8, 20), c, [0, 0.35, 0]); part(g, new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), c, [0, -0.15, 0]);
    part(g, new THREE.BoxGeometry(0.2, 0.08, 0.06), c, [0.1, -0.42, 0]); part(g, new THREE.BoxGeometry(0.14, 0.08, 0.06), c, [0.08, -0.25, 0]);
    if (grande) { part(g, sph(0.1), 0xe8553f, [0, 0.35, 0.05], { outline: false }); g.scale.setScalar(1.5); }
    g.visible = false; scene.add(g); return g;
  };
  const llaves = [llave(false), llave(true)];
  function cofre(i, x, z, grande) {
    const g = new THREE.Group(), s = grande ? 1.45 : 1, [wx, wz, y] = L(i, x, z); g.position.set(wx, y, wz); g.scale.setScalar(s); pisos[i].g.add(g);
    part(g, new THREE.BoxGeometry(1.0, 0.6, 0.7), grande ? 0x5a3a8a : 0x9a6a3a, [0, 0.3, 0]);
    const tapa = new THREE.Group(); tapa.position.set(0, 0.6, -0.35); g.add(tapa);
    part(tapa, new THREE.CylinderGeometry(0.35, 0.35, 1.0, 16, 1, false, 0, Math.PI), grande ? 0x6a4a9a : 0xa8773f, [0, 0, 0.35], { r: [0, 0, Math.PI / 2] });
    part(g, new THREE.BoxGeometry(1.04, 0.1, 0.74), 0xffd24a, [0, 0.58, 0], { outline: false });
    part(g, new THREE.BoxGeometry(0.16, 0.2, 0.06), 0xffd24a, [0, 0.5, 0.37], { outline: false });
    return { g, tapa, x: wx, z: wz, abierto: false, grande };
  }
  // --- piso 1: borrones dormidos que despiertan al entrar
  const malos = [[-5, -1, "comun"], [5, -1, "tinta"], [0, -4, "saltarin"], [-3.5, -5.5, "coraza"]].map(([x, z, clase]) => {
    borron(tx + x, tz + z, 1.0); const b = borrones[borrones.length - 1]; prepararBorron(b, clase); b.final = true; b.dormido = true; b.g.visible = false; b.torre = true; return b;
  });
  const cofre1 = cofre(0, 0, -1, false); cofre1.g.visible = false;
  // --- piso 2: baldosas con letras en ronda y la palabra a leer arriba del portal
  const PALABRAS = ["SOL", "LUNA"], LETRAS = ["S", "U", "O", "N", "L", "A", "M", "P"];
  const baldosas = LETRAS.map((l, k) => {
    const a = k / LETRAS.length * Math.PI * 2 + 0.4, x = Math.sin(a) * 4.6, z = Math.cos(a) * 4.6 + 0.4, [wx, wz, y] = L(1, x, z);
    const c = document.createElement("canvas"); c.width = c.height = 128; const cx = c.getContext("2d");
    cx.fillStyle = "#fff6dc"; cx.beginPath(); cx.arc(64, 64, 60, 0, 7); cx.fill(); cx.strokeStyle = "#4a9fe0"; cx.lineWidth = 8; cx.stroke();
    cx.fillStyle = "#2a3a8a"; cx.font = "900 78px 'Trebuchet MS', sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(l, 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ map: t, color: 0xffffff }));
    m.rotation.x = -Math.PI / 2; m.position.set(wx, y + 0.04, wz); pisos[1].g.add(m); return { l, x: wx, z: wz, m };
  });
  const cartelC = document.createElement("canvas"); cartelC.width = 512; cartelC.height = 160; const cartelT = new THREE.CanvasTexture(cartelC); cartelT.colorSpace = THREE.SRGBColorSpace;
  const cartel3d = new THREE.Sprite(new THREE.SpriteMaterial({ map: cartelT, depthTest: false })); cartel3d.scale.set(4.2, 1.3, 1); cartel3d.renderOrder = 4;
  { const [wx, wz, y] = L(1, 0, -7.6); cartel3d.position.set(wx, y + 3.25, wz); pisos[1].g.add(cartel3d); }
  function pintarPalabra() {
    const x = cartelC.getContext("2d"), w = PALABRAS[Math.min(est.palabra, PALABRAS.length - 1)];
    x.clearRect(0, 0, 512, 160); x.fillStyle = "rgba(60,30,10,.85)"; x.beginPath(); x.roundRect(6, 6, 500, 148, 30); x.fill(); x.strokeStyle = "#ffd24a"; x.lineWidth = 6; x.stroke();
    x.font = "900 96px 'Trebuchet MS', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    const paso = 500 / (w.length + 1);
    [...w].forEach((l, k) => { x.fillStyle = hecho(1) || est.palabra > PALABRAS.indexOf(w) || k < est.letra ? "#8dff7a" : "#fff6dc"; x.fillText(l, 6 + paso * (k + 1), 86); });
    cartelT.needsUpdate = true;
  }
  // --- piso 3: dos botones en el piso, la jaula con el cofre grande en el medio
  const botones = [-5.2, 5.2].map((x) => { const [wx, wz, y] = L(2, x, 1.5); const m = part(pisos[2].g, new THREE.CylinderGeometry(0.95, 1.05, 0.22, 28), 0xe8553f, [wx, y + 0.11, wz]); return { x: wx, z: wz, y, m, apretado: false }; });
  const cofre3 = cofre(2, 0, -2, true);
  const jaula = new THREE.Group(); { const [wx, wz, y] = L(2, 0, -2); jaula.position.set(wx, y, wz); pisos[2].g.add(jaula);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; part(jaula, new THREE.CylinderGeometry(0.07, 0.07, 2.4, 6), 0x7a7f8f, [Math.cos(a) * 1.5, 1.2, Math.sin(a) * 1.5], { outline: false }); }
    part(jaula, new THREE.TorusGeometry(1.5, 0.1, 6, 32), 0x7a7f8f, [0, 2.4, 0], { r: [Math.PI / 2, 0, 0] }); }

  // --- entrar, cambiar de piso, salir
  async function entrar(i) {
    if (est.entrando) return; est.entrando = true; pausa = true; fundido.style.opacity = 1; sonido.magia();
    await esperar(700);
    est.dentro = true; est.piso = i; if (muro) muro.r = 0; pisos.forEach((p, k) => (p.g.visible = k === i)); prepararPiso(i);
    const y = pisos[i].y; J.x = tx; J.z = tz + 8; J.alto = 0; J.vy = 0; J.rumbo = Math.PI; J.ex = J.ez = 0;
    PK.x = tx + 1.2; PK.z = tz + 9; PL.x = tx - 1.2; PL.z = tz + 9; PK.tarea = PL.tarea = null;
    cam.yaw = J.rumbo + Math.PI; cam.libre = 0; camera.position.set(J.x, y + 3.5, J.z + 6);
    await esperar(200); fundido.style.opacity = 0; pausa = false; est.entrando = false;
    rotulo(["Torre del Timbre · Piso 1", "Torre del Timbre · Piso 2", "Torre del Timbre · Piso 3"][i]); setTimeout(() => rotulo(""), 2600);
    decir(["¡Unos borrones cuidan la torre! Limpialos y buscá la llave.", "Pisá las letras para formar la palabra del cartel. ¡Primero SOL!", "Hay dos botones rojos. Parate en uno y tocá el botón de Kira: ella pisa el otro."][i]);
    if (i === 2 && !hecho(2)) elKira.classList.add("titila");
    pintarEstrellas();
  }
  function prepararPiso(i) {
    const p = pisos[i], abierta = hecho(i); p.abierta = abierta; p.reja.position.y = abierta ? -3.4 : 0; p.luz.material.color.setHex(abierta ? 0x9be3ff : 0x3a2a5a);
    if (i === 0) {
      if (!hecho(0) && !(P.torreCofres || []).includes(0)) for (const b of malos) { despertar(b); b.alerta = false; }
      cofre1.g.visible = (P.torreCofres || []).includes(0) || malos.every((b) => b.muere === -1); cofre1.tapa.rotation.x = (P.torreCofres || []).includes(0) ? -1.9 : 0; cofre1.abierto = (P.torreCofres || []).includes(0);
    }
    if (i === 1) { est.palabra = hecho(1) ? 2 : 0; est.letra = 0; est.sobre = null; baldosas.forEach((b) => b.m.material.color.setHex(0xffffff)); pintarPalabra(); }
    if (i === 2) {
      const ab = (P.torreCofres || []).includes(2); jaula.position.y = hecho(2) || ab || est.jaulaArriba ? pisos[2].y + 3 : pisos[2].y; cofre3.abierto = ab; cofre3.tapa.rotation.x = ab ? -1.9 : 0;
    }
  }
  async function salir() {
    est.entrando = true; pausa = true; fundido.style.opacity = 1; sonido.timbre();
    await esperar(800);
    est.dentro = false; if (muro) muro.r = 14; pisos.forEach((p) => (p.g.visible = false)); elKira.classList.remove("titila");
    P.torre = true; guardar();
    J.x = PUERTA[0] + u[0] * 3; J.z = PUERTA[1] + u[1] * 3; J.alto = 0; J.rumbo = Math.atan2(-u[0], -u[1]); PK.x = J.x + 1; PK.z = J.z + 1; PL.x = J.x - 1; PL.z = J.z + 1;
    cam.yaw = J.rumbo + Math.PI; camera.position.set(J.x + u[0] * 6, 6, J.z + u[1] * 6);
    await esperar(200); fundido.style.opacity = 0; pausa = false; est.entrando = false;
    decir("¡Abriste todas las puertas de la torre! Arriba suena algo...");
  }
  // agarrar un objeto, como en las aventuras clasicas: Santino lo levanta arriba de la cabeza
  async function levantar(m, texto) {
    pausa = true; m.visible = true; gesticular("festejo", 1.8); sonido.fiesta(); decir(texto);
    const t0 = performance.now(); await tw(1.8, () => { m.position.set(J.x, suelo(J.x, J.z) + 2.4, J.z); m.rotation.y = (performance.now() - t0) / 300; });
    FX.brillo(J.x, suelo(J.x, J.z) + 2.4, J.z); m.visible = false; pausa = false;
  }
  async function abrirCofre(c, i) {
    c.abierto = true; P.torreCofres = [...(P.torreCofres || []), i]; guardar(); sonido.estrella(); SENTIR.cofre(c.x, suelo(J.x, J.z) + 0.5, c.z, c.grande);
    await tw(0.5, (k) => (c.tapa.rotation.x = -1.9 * suave(k)));
    if (c.grande) { P.llaveGrande = true; guardar(); await levantar(llaves[1], "💭 ¡La LLAVE GRANDE! Esta abre la puerta dorada."); }
    else { P.llaveChica = true; guardar(); await levantar(llaves[0], "💭 ¡Una llave! Seguro abre la reja del portal."); }
  }
  async function abrirReja(i) {
    const p = pisos[i]; p.abierta = true; sonido.magia(); FX.sacudir(0.15);
    if (i === 0) P.llaveChica = false; if (i === 2) P.llaveGrande = false;
    P.torrePiso = Math.max(P.torrePiso || 0, i + 1); guardar(); pintarEstrellas();
    await tw(1.0, (k) => (p.reja.position.y = -3.4 * suave(k))); p.luz.material.color.setHex(0x9be3ff);
    decir(i === 2 ? "¡Se abrió la puerta dorada! Entrá al portal." : "¡Se abrió la reja! Entrá al portal para subir.");
  }
  // Kira pisa el boton que esta libre
  function kira() {
    if (!est.dentro || est.piso !== 2 || hecho(2) || est.jaulaArriba) return false;
    const libre = botones.reduce((m, b) => (Math.hypot(b.x - J.x, b.z - J.z) > Math.hypot(m.x - J.x, m.z - J.z) ? b : m));
    sonido.guau(); PK.gesto = 0.6; mandar(PK, [[libre.x, libre.z]], () => { if (PK.tarea) { PK.tarea.espera = 9; PK.tarea.sinCavar = true; } });
    decir("💭 ¡Dale, Kira! ¡Pisá el botón!"); elKira.classList.remove("titila"); return true;
  }
  const objetivo = () => {
    if (!est.dentro) return P.campana && !P.torre && !P.final ? "🏰 Entrá a la Torre del Timbre" : null;
    const i = est.piso;
    if (i === 0) return hecho(0) ? "🏰 Entrá al portal" : P.llaveChica ? "🔑 Abrí la reja con la llave" : malos.every((b) => b.muere === -1) ? "📦 Abrí el cofre" : "⚔️ Limpiá los borrones del piso";
    if (i === 1) return hecho(1) ? "🏰 Entrá al portal" : `🔤 Pisá las letras: ${PALABRAS[est.palabra]}`;
    return hecho(2) ? "🏰 Entrá al portal dorado" : P.llaveGrande ? "🗝️ Abrí la puerta dorada" : est.jaulaArriba ? "📦 Abrí el cofre grande" : "🐕 Pisá un botón y mandá a Kira al otro";
  };
  // --- cada frame
  function tick(dt, t) {
    if (!est.dentro || est.entrando) return;
    const i = est.piso, p = pisos[i], y = p.y;
    // no se sale del piso (ni Santino, ni las perras, ni los borrones)
    const encerrar = (o, r) => { const dx = o.x - tx, dz = o.z - tz, d = Math.hypot(dx, dz); if (d > r) { o.x = tx + dx / d * r; o.z = tz + dz / d * r; } };
    encerrar(J, R - 1.4); encerrar(PK, R - 1.4); encerrar(PL, R - 1.4); if (i === 0) for (const b of malos) if (b.muere !== -1) encerrar(b, R - 1.8);
    // la reja cerrada no deja pasar al portal
    if (!p.abierta && J.z - tz < -5.9 && Math.abs(J.x - tx) < 2.2) J.z = tz - 5.9;
    p.luz.material.opacity = p.abierta ? 0.6 + Math.sin(t * 4) * 0.25 : 0.9;
    if (p.abierta && Math.hypot(J.x - tx, J.z - (tz - 7.6)) < 1.4 && !pausa) { if (i < 2) entrar(i + 1); else salir(); return; }
    if (pausa) return;
    if (i === 0) {
      if (!cofre1.g.visible && malos.every((b) => b.muere === -1)) { cofre1.g.visible = true; sonido.estrella(); FX.brillo(cofre1.x, y + 1, cofre1.z); FX.anillo(cofre1.x, y + 0.1, cofre1.z, 0xffe14a, 2.4, 0.5); decir("💭 ¡Apareció un cofre!"); pintarEstrellas(); }
      if (cofre1.g.visible && !cofre1.abierto && Math.hypot(J.x - cofre1.x, J.z - cofre1.z) < 1.6) { abrirCofre(cofre1, 0); return; }
      if (!p.abierta && P.llaveChica && Math.hypot(J.x - tx, J.z - (tz - 6.6)) < 2.4) abrirReja(0);
    }
    if (i === 1 && !hecho(1)) {
      const b = baldosas.find((q) => Math.hypot(J.x - q.x, J.z - q.z) < 0.85);
      if (b && b !== est.sobre) {
        const w = PALABRAS[est.palabra], falta = w[est.letra];
        if (b.l === falta) {
          b.m.material.color.setHex(0x8dff7a); voz(b.l, 1.1, 1.2); sonido.estrella(); FX.anillo(b.x, y + 0.1, b.z, 0x8dff7a, 1.2, 0.3); est.letra++;
          if (est.letra >= w.length) {
            voz(w, 1.1, 0.9); FX.brillo(J.x, y + 1.5, J.z); sonido.fiesta(); est.palabra++; est.letra = 0;
            setTimeout(() => baldosas.forEach((q) => q.m.material.color.setHex(0xffffff)), 900);
            if (est.palabra >= PALABRAS.length) { decir("¡SOL y LUNA! ¡Ya leés palabras!"); abrirReja(1); }
            else decir(`¡Leíste ${w}! Ahora: ${PALABRAS[est.palabra]}.`);
            pintarEstrellas();
          }
          pintarPalabra();
        } else { bip(260, 0.15, "square", 0.07); decir(`Esa es la ${b.l}. Buscá la ${falta}.`); }
      }
      est.sobre = b || null;
    }
    if (i === 2) {
      const pisa = (q) => [J, PK, PL].some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 1.05);
      botones.forEach((q) => { const ap = pisa(q); if (ap !== q.apretado) { q.apretado = ap; if (ap) bip(700, 0.08, "square", 0.06); } q.m.position.y = q.y + (ap ? 0.03 : 0.11); q.m.material.color.setHex(ap ? 0x8dff7a : 0xe8553f); });
      if (!est.jaulaArriba && !hecho(2) && !(P.torreCofres || []).includes(2) && botones.every((q) => q.apretado)) {
        est.jaulaArriba = true; sonido.magia(); FX.sacudir(0.15); tw(1.2, (k) => (jaula.position.y = y + 3 * suave(k)));
        decir("💭 ¡Los dos botones! ¡Se levantó la jaula!"); pintarEstrellas();
      }
      if (!botones.every((q) => q.apretado) && botones.some((q) => q.apretado) && !PK.tarea && t > est.kiraAviso && !est.jaulaArriba) { est.kiraAviso = t + 8; decir("¡Ahora tocá el botón de Kira para que pise el otro!"); elKira.classList.add("titila"); }
      if ((est.jaulaArriba || (P.torreCofres || []).includes(2)) && !cofre3.abierto && Math.hypot(J.x - cofre3.x, J.z - cofre3.z) < 2.0) { abrirCofre(cofre3, 2); return; }
      if (!p.abierta && P.llaveGrande && Math.hypot(J.x - tx, J.z - (tz - 6.6)) < 2.4) abrirReja(2);
    }
  }
  const cercaPuerta = () => Math.hypot(J.x - PUERTA[0], J.z - PUERTA[1]) < 2.6;
  const api = { tick, entrar, salir, kira, objetivo, cercaPuerta, pisos, malos, baldosas, botones, PUERTA, candados, get dentro() { return est.dentro; }, get piso() { return est.piso; },
    get palabra() { return hecho(1) ? "" : PALABRAS[Math.min(est.palabra, PALABRAS.length - 1)]; } };
  window.__DUN = api; return api;
})();

