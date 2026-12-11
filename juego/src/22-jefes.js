// --- paso 4: jefes de zona. El Garabato en un claro del Bosque y el Borrón Gigante en las Montañas
Object.assign(VOCES, { Trompo: [1.3, 1.25], Garabato: [0.7, 1.15], "Borrón Gigante": [0.4, 0.85], "Gólem Contador": [0.5, 0.85] });
Object.assign(PREMIOS, { jefeBosque: [["sig_medalla"], "¡Venciste al Garabato!"], jefeMontana: [["sig_medalla"], "¡Venciste al Borrón Gigante!"], jefeValle: [["sig_medalla"], "¡Paraste al Trompo Loco!"] });
// al ganarle al Garabato: el lapiz magico vuelve y dibuja el camino a las Montañas de los Numeros
async function premioLapiz() {
  await esperar(2600);
  P.lapiz = true; guardar(); aplicarActos2(); mostrarPremio("lapiz"); sonido.fiesta();
  pausa = true; cine.activa = true; cine.lugar = "mundo"; document.body.classList.add("cine"); cartel.style.opacity = 0;
  const py = suelo(J.x, J.z);
  toma(B0, [J.x + 2.2, py + 1.6, J.z + 3], [J.x, py + 1.2, J.z]);
  await hablar([["Santino", "¡El lápiz mágico de Martina!"], ["Chispa", "¡Mirá! ¡El lápiz está dibujando un camino!"]]);
  viajeAhora++; toma(B0, [140, 40, -110], [148, 0, -181]);
  await viaje(B0, [160, 22, -150], [148, 2, -181], 3);
  await hablar([["Chispa", "¡Es el camino a las Montañas de los Números! Alena te espera ahí."]]);
  cine.activa = false; cine.lugar = ""; document.body.classList.remove("cine"); pausa = false; pintarEstrellas();
}
const JEFE = (() => {
  document.head.insertAdjacentHTML("beforeend", `<style>
    #jefe { position: absolute; left: 50%; top: calc(var(--k) * 2px); width: calc(var(--k) * 250px); height: calc(var(--k) * 77px); transform: translateX(-50%); background: url(hud/jefe_barra.webp) center / 100% 100% no-repeat; display: none; pointer-events: none; }
    #jefe.ver { display: block; animation: jefeEntra .5s ease-out; }
    @keyframes jefeEntra { from { transform: translate(-50%, -30px); opacity: 0; } }
    #jefe .ret { position: absolute; left: 7.4%; top: 25%; width: 16%; height: 48%; border-radius: 50%; background: center / cover no-repeat; }
    #jefe .vida { position: absolute; left: 26.3%; top: 38.8%; width: 66%; height: 20%; border-radius: 99px; overflow: hidden; background: #3a1e0c; }
    #jefe .vida b { position: absolute; inset: 0 auto 0 0; width: 100%; background: linear-gradient(#ff8a6a, #d8382a 55%, #9e1d14); box-shadow: inset 0 2px 0 rgba(255,255,255,.4); transition: width .3s; }
    #jefe .nom { position: absolute; left: 27%; top: 64%; color: #fff6dc; font-weight: bold; font-size: calc(var(--k) * 13px); text-shadow: 0 1px 0 #3a1e08, 0 0 4px #3a1e08; white-space: nowrap; }
    #jefe.duele .vida b { filter: brightness(1.8); }
    body.cine #jefe { visibility: hidden; }
    body.conjefe #objetivo { visibility: hidden; }
  </style>`);
  document.getElementById("hud").insertAdjacentHTML("beforeend", `<div id="jefe"><div class="ret"></div><div class="vida"><b></b></div><div class="nom"></div></div>`);
  const elJ = document.getElementById("jefe"), elVida = elJ.querySelector(".vida b"), elNom = elJ.querySelector(".nom"), elRet = elJ.querySelector(".ret");
  // retratos dibujados para la barra
  const retrato = (fn) => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); fn(x); return c.toDataURL(); };
  const ojitos = (x, y) => { for (const s of [-1, 1]) { x.fillStyle = "#fff"; x.beginPath(); x.arc(64 + s * 20, y, 13, 0, 7); x.fill(); x.fillStyle = "#111"; x.beginPath(); x.arc(64 + s * 18, y + 2, 6, 0, 7); x.fill(); x.strokeStyle = "#140c26"; x.lineWidth = 6; x.beginPath(); x.moveTo(64 + s * 32, y - 20); x.lineTo(64 + s * 8, y - 12); x.stroke(); } };
  const RET = {
    garabato: retrato((x) => {
      x.fillStyle = "#3b2f6b"; x.beginPath(); x.arc(64, 70, 54, 0, 7); x.fill();
      ["#e8553f", "#f4c430", "#4a9fe0", "#58b85c", "#ff7fb0"].forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 5; x.beginPath(); for (let k = 0; k < 30; k++) { const a = k * 0.9 + i, r = 30 + Math.sin(k * 1.7 + i) * 22; x.lineTo(64 + Math.cos(a) * r, 74 + Math.sin(a) * r * 0.8); } x.stroke(); });
      ojitos(x, 58); x.fillStyle = "#140c26"; x.fillRect(42, 92, 44, 9);
    }),
    trompo: retrato((x) => {
      x.fillStyle = "#e8553f"; x.beginPath(); x.moveTo(14, 52); x.lineTo(114, 52); x.lineTo(64, 122); x.fill();
      ["#f4c430", "#4a9fe0", "#58b85c"].forEach((c, i) => { x.fillStyle = c; x.fillRect(22 + i * 8, 62 + i * 14, 84 - i * 16, 7); });
      x.fillStyle = "#c0392b"; x.beginPath(); x.ellipse(64, 50, 52, 16, 0, 0, 7); x.fill(); x.fillStyle = "#8a5a2a"; x.fillRect(58, 14, 12, 26);
      ojitos(x, 70);
    }),
    borron: retrato((x) => {
      x.fillStyle = "#4a3f6e"; x.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r = 50 + (k % 2 ? 6 : -2); x.lineTo(64 + Math.cos(a) * r, 70 + Math.sin(a) * r); } x.fill();
      ojitos(x, 56); x.fillStyle = "#ffe14a"; x.font = "900 30px 'Trebuchet MS', sans-serif"; x.textAlign = "center"; x.fillText("123", 64, 108);
    }),
  };

  // --- los modelos
  const geoEstre = sph(0.11), matEstre = new THREE.MeshBasicMaterial({ color: 0xffe14a });
  const mareo = (alto) => { const m = new THREE.Group(); for (let i = 0; i < 5; i++) { const e = new THREE.Mesh(geoEstre, matEstre); e.position.set(Math.cos(i * 1.257) * 0.8, 0, Math.sin(i * 1.257) * 0.8); m.add(e); } m.position.y = alto; m.visible = false; return m; };
  function armarGarabato() {
    const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
    part(cuerpo, sph(0.9), 0x3b2f6b, [0, 1.0, 0], { s: [1, 1.08, 0.92] });
    [0xe8553f, 0xf4c430, 0x4a9fe0, 0x58b85c, 0xff7fb0, 0xb06fd8].forEach((col, i) => {
      const pts = []; for (let k = 0; k < 10; k++) { const a = k * 1.25 + i * 1.05, r = 0.93 + Math.sin(k * 2.1 + i) * 0.1; pts.push(new THREE.Vector3(Math.cos(a) * r, 1.0 + Math.sin(k * 1.7 + i * 0.8) * 0.72, Math.sin(a) * r * 0.86)); }
      cuerpo.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 70, 0.055, 6, false), toon(col)));
    });
    for (const s of [-1, 1]) {
      part(cuerpo, sph(0.23), 0xffffff, [s * 0.32, 1.33, 0.7]); part(cuerpo, sph(0.11), 0x111111, [s * 0.29, 1.31, 0.9], { outline: false });
      part(cuerpo, new THREE.BoxGeometry(0.38, 0.09, 0.08), 0x140c26, [s * 0.33, 1.62, 0.78], { r: [0, 0, s * -0.4], outline: false });
      part(cuerpo, sph(0.24), 0x3b2f6b, [s * 0.45, 0.16, 0.12], { s: [1, 0.6, 1.3] });
    }
    part(cuerpo, new THREE.BoxGeometry(0.62, 0.15, 0.08), 0x140c26, [0, 0.84, 0.84], { outline: false });
    for (let i = 0; i < 4; i++) part(cuerpo, new THREE.ConeGeometry(0.06, 0.12, 4), 0xffffff, [-0.21 + i * 0.14, 0.86, 0.88], { r: [Math.PI, 0, 0], outline: false });
    const cray = new THREE.Group(); part(cray, new THREE.CylinderGeometry(0.13, 0.13, 1.1, 8), 0xe8553f, [0, 0, 0]); part(cray, new THREE.CylinderGeometry(0.14, 0.14, 0.5, 8), 0xfff4dc, [0, -0.1, 0], { outline: false }); part(cray, new THREE.ConeGeometry(0.13, 0.32, 8), 0xe8553f, [0, 0.71, 0]);
    cray.position.set(1.05, 1.05, 0.25); cray.rotation.z = -0.55; cuerpo.add(cray);
    const mr = mareo(2.35); g.add(mr); g.scale.setScalar(1.35); return { g, cuerpo, mareo: mr };
  }
  function armarTrompo() {
    const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
    part(cuerpo, new THREE.ConeGeometry(1.25, 1.9, 24), 0xe8553f, [0, 1.15, 0], { r: [Math.PI, 0, 0] });
    part(cuerpo, new THREE.CylinderGeometry(1.25, 1.25, 0.35, 24), 0xc0392b, [0, 2.27, 0]);
    [[0xf4c430, 1.98, 1.05], [0x4a9fe0, 1.62, 0.8], [0x58b85c, 1.26, 0.56]].forEach(([c, y, r]) => part(cuerpo, new THREE.TorusGeometry(r, 0.07, 6, 28), c, [0, y, 0], { r: [Math.PI / 2, 0, 0], outline: false }));
    part(cuerpo, new THREE.CylinderGeometry(0.16, 0.2, 0.6, 10), 0x8a5a2a, [0, 2.7, 0]);
    part(cuerpo, new THREE.ConeGeometry(0.1, 0.3, 8), 0x6a6a6a, [0, 0.08, 0], { r: [Math.PI, 0, 0], outline: false });
    for (const s of [-1, 1]) {
      part(cuerpo, sph(0.2), 0xffffff, [s * 0.32, 1.85, 0.86]); part(cuerpo, sph(0.1), 0x111111, [s * 0.3, 1.84, 1.03], { outline: false });
      part(cuerpo, new THREE.BoxGeometry(0.34, 0.08, 0.08), 0x3a1010, [s * 0.32, 2.1, 0.92], { r: [0, 0, s * -0.4], outline: false });
    }
    // la soga del trompo (para el juego de saltar la soga)
    const soga = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8), toon(0xfff4dc)); soga.add(new THREE.Mesh(soga.geometry, OUT));
    soga.rotation.z = Math.PI / 2; const brazo = new THREE.Group(); brazo.add(soga); brazo.visible = false; g.add(brazo);
    const mr = mareo(3.2); g.add(mr); return { g, cuerpo, mareo: mr, brazo, soga };
  }
  function armarBorron() {
    const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
    cuerpo.add(MOLDES.borron_grande.clone(true)); cuerpo.scale.setScalar(2.3);
    const escudo = new THREE.Mesh(sph(2.3), new THREE.MeshBasicMaterial({ color: 0x9be3ff, transparent: true, opacity: 0.22, depthWrite: false }));
    escudo.position.y = 1.7; g.add(escudo);
    const mr = mareo(3.6); g.add(mr); return { g, cuerpo, mareo: mr, escudo };
  }

  // --- los dos jefes. Cada uno repite su patron de ataques en orden, avisa antes de cada ataque
  // y tiene una forma de dejarlo mareado (al estilo de los jefes de aventura clasicos)
  const lista = [
    { id: "jefeBosque", nombre: "Garabato", ret: RET.garabato, c: [-150, -237], r: 13, vida0: 9, tipo: "garabato", vel: 2.0, ...armarGarabato(), disponible: () => P.garabatoVisto || P.lapiz,
      patron: [["tinta", "salto"], ["tinta", "carga", "tinta", "salto"]],
      intro: [["Garabato", "¡Jijiji! ¿Venís por el lápiz? ¡A ver si me agarrás!"]],
      ayuda: "¡Mirá bien lo que hace el Garabato! Cuando se marea, pegale con la espada.",
      enojo: "¡El Garabato se enojó! Ahora también embiste: correte del camino rojo y dejá que se choque.",
      fin: [["Garabato", "¡Ay, ay, ay! Me ganaste..."], ["Garabato", "Tomá, acá está el lápiz de Martina. ¡Desde ahora con mi crayón voy a dibujar florcitas!"]] },
    { id: "jefeMontana", nombre: "Borrón Gigante", ret: RET.borron, c: [141, -199], r: 11, vida0: 9, tipo: "numeros", vel: 1.2, ...armarBorron(), disponible: () => !!P.numRobados,
      patron: [["onda", "tinta"], ["onda", "lluvia", "tinta"], ["onda", "lluvia", "onda", "tinta"]],
      intro: [["Borrón Gigante", "¡Grrr! ¿Querés tus números? ¡Vení a buscarlos!"], ["Alena", "¡Pegale a los números en orden: uno, dos, tres! ¡Así se le rompe el escudo!"]],
      ayuda: "Pegale a los números en orden. ¡Empezá por el 1!",
      fin: [["Borrón Gigante", "¡Nooo! ¡Se me caen los números!"], ["Alena", "¡Bien, Santi! Juntalos y traémelos."]] },
    { id: "jefeValle", nombre: "Trompo Loco", ret: RET.trompo, c: [62, -128], r: 10.5, vida0: 9, tipo: "trompo", vel: 1.4, ...armarTrompo(), disponible: () => !!P.trompoVisto,
      patron: [["pelotas", "giro"], ["soga", "pelotas", "giro"]],
      intro: [["Trompo", "¡Zzzum! ¡Yo giro, giro y giro! ¡Nadie me para!"]], introVieja: [["Tobías", "Esquivalo hasta que se canse de girar. ¡Cuando se caiga, pegale!"]],
      ayuda: "Esquivá al trompo. ¡Cuando se caiga mareado, pegale con la espada!",
      enojo: "¡El trompo se enojó! Ahora juega a la soga: ¡saltala cuando pase!",
      fin: [["Trompo", "Uy... qué mareo... ¡Gracias por frenarme!"]] },
  ];
  for (const b of lista) {
    b.x = b.c[0]; b.z = b.c[1]; b.g.position.set(b.x, suelo(b.x, b.z), b.z); scene.add(b.g); lejano(b.g, b.x, b.z);
    b.faro = faro(b.x, b.z, 0.7, 20); b.faro.material = b.faro.material.clone(); b.faro.material.color = new THREE.Color(0xff6a5a);
  }
  let a = null; // jefe en pelea
  const cubos = [], balas = [], ondas = [], gotas = [];
  const mostrarVida = () => { elVida.style.width = Math.max(0, a.vida / a.vida0) * 100 + "%"; elJ.classList.add("duele"); setTimeout(() => elJ.classList.remove("duele"), 160); };
  const alPiso = (b) => suelo(b.x, b.z);
  const geoMarca = new THREE.RingGeometry(0.9, 1.15, 32);
  const sacarMarca = (m) => { if (!m) return; scene.remove(m); m.material.dispose(); };
  const sacarOnda = (m) => { scene.remove(m); m.geometry.dispose(); m.material.dispose(); };
  const sacarCubo = (m) => { scene.remove(m); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); };
  const plano = (col, op) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
  // la primera vez que hace cada ataque, una voz explica como esquivarlo
  const AYUDAS = {
    tinta: ["¡Devolvele la bola de tinta con la espada!", "¡Rodá para esquivar la tinta!"], salto: "¡Va a saltar! Salí del círculo rojo.",
    carga: "¡Va a embestir! Correte del camino rojo.", giro: "¡Va a girar! Esquivalo hasta que se canse.", pelotas: "¡Pelotazos! Salí de los círculos rojos.", soga: "¡Saltá la soga cuando pase!", onda: "¡Saltá cuando llegue la onda!", lluvia: "¡Salí de los círculos rojos!",
  };
  function ayuda(b, k) { if (b.avisos[k]) return; b.avisos[k] = true; const t = AYUDAS[k]; decir(Array.isArray(t) ? t[b.tipo === "garabato" ? 0 : 1] : t); }
  function marearse(b, t, msg) {
    t *= [1.35, 1, 0.8][dificultad()];
    b.est = "mareado"; b.t = t; b.mareo.visible = true; b.golpesMareo = 0; sonido.magia(); puf(b.x, alPiso(b) + 2, b.z, 0xffe14a, 10, 1.1);
    if (msg) decir(msg);
  }
  function limpiar() {
    for (const o of [...balas, ...gotas]) { scene.remove(o.m); sacarMarca(o.marca); }
    for (const o of ondas) sacarOnda(o.m);
    balas.length = gotas.length = ondas.length = 0; for (const q of cubos) sacarCubo(q.m); cubos.length = 0;
    if (a && a.linea) a.linea.visible = false; if (a && a.brazo) a.brazo.visible = false;
  }

  // --- bolas de tinta: las del Garabato se pueden devolver con la espada
  const geoBala = sph(0.32), matBala = toon(0x4a3a9a), matVuelta = new THREE.MeshBasicMaterial({ color: 0xfff27a });
  function bala(b, ang) {
    const dx = J.x - b.x, dz = J.z - b.z, d = Math.hypot(dx, dz) || 1, c = Math.cos(ang), s = Math.sin(ang), ux = (dx * c - dz * s) / d, uz = (dx * s + dz * c) / d;
    const m = new THREE.Mesh(geoBala, matBala); m.add(new THREE.Mesh(geoBala, OUT)); scene.add(m);
    const v = b.tipo === "garabato" ? 5.2 : 6.5;
    balas.push({ m, x: b.x + ux * 1.6, z: b.z + uz * 1.6, y: alPiso(b) + 1.0, vx: ux * v, vz: uz * v, vida: 4, vuelta: false });
    bip(420, 0.16, "sine", 0.09, 0, 200);
  }
  function tickBalas(dt, t) {
    for (let i = balas.length - 1; i >= 0; i--) {
      const o = balas[i]; o.vida -= dt;
      if (o.vuelta && a) { const dx = a.x - o.x, dz = a.z - o.z, d = Math.hypot(dx, dz) || 1; o.vx = dx / d * 11; o.vz = dz / d * 11; }
      o.x += o.vx * dt; o.z += o.vz * dt; o.y += ((o.vuelta && a ? alPiso(a) + 1.3 : suelo(o.x, o.z) + 1.0) - o.y) * Math.min(1, dt * 4);
      o.m.position.set(o.x, o.y, o.z); o.m.rotation.y += dt * 8; o.m.scale.setScalar(1 + Math.sin(t * 18) * 0.1);
      if (Math.random() < 0.5) FX.gota(o.x, o.y, o.z, 0, -0.4, 0, o.vuelta ? 0xffe14a : 0x4a3a9a, 0.1, 0.35, 0);
      let fuera = o.vida <= 0;
      const dJ = Math.hypot(o.x - J.x, o.z - J.z);
      if (!o.vuelta && !fuera) {
        const pega = (J.giro > 0 && dJ < 2.6) || (J.ataque > 0 && alFrente(o.x, o.z, 2.5));
        if (pega && a && a.tipo === "garabato") { o.vuelta = true; o.vida = 3; o.m.material = matVuelta; sonido.espada(); bip(1200, 0.12, "triangle", 0.1); FX.impacto(o.x, o.y, o.z); FX.frenar(0.06); }
        else if (pega) { fuera = true; puf(o.x, o.y, o.z, 0x4a3a9a, 7, 0.9); sonido.puf(); }
        else if (dJ < 0.75 && J.alto < 1.1 && herir(o.vx, o.vz, Math.hypot(o.vx, o.vz))) { fuera = true; puf(o.x, o.y, o.z, 0x4a3a9a, 6, 0.8); }
      } else if (o.vuelta && a && Math.hypot(o.x - a.x, o.z - a.z) < 1.8) {
        fuera = true; FX.estallido(o.x, o.y, o.z, 0.8); FX.sacudir(0.2);
        if (a.est !== "mareado" && a.est !== "muere") marearse(a, a.fase2 ? 3.2 : 4, "¡Se la devolviste! ¡Ahora pegale!");
      }
      if (fuera) { scene.remove(o.m); balas.splice(i, 1); }
    }
  }
  // --- onda del Borrón: un aro que se agranda por el piso. Se esquiva saltando
  function onda(b) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 6, 56), plano(0xff7a3a, 0.9)); m.rotation.x = Math.PI / 2; scene.add(m); ondas.push({ m, x: b.x, z: b.z, y: alPiso(b) + 0.25, r: 2.2, max: b.r + 5, pego: false }); FX.sacudir(0.3); sonido.golpe(); puf(b.x, alPiso(b) + 0.3, b.z, 0xb0a0d0, 14, 1.6); }
  function tickOndas(dt) {
    for (let i = ondas.length - 1; i >= 0; i--) {
      const o = ondas[i]; o.r += 5 * dt;
      o.m.geometry.dispose(); o.m.geometry = new THREE.TorusGeometry(o.r, 0.16, 6, 56); o.m.position.set(o.x, o.y, o.z); o.m.material.opacity = 0.9 * Math.min(1, (o.max - o.r) / 2);
      const dJ = Math.hypot(J.x - o.x, J.z - o.z);
      if (!o.pego && Math.abs(dJ - o.r) < 0.45 && J.alto < 0.35) { if (herir(J.x - o.x, J.z - o.z, dJ || 1)) o.pego = true; }
      if (o.r >= o.max) { sacarOnda(o.m); ondas.splice(i, 1); }
    }
  }
  // --- lluvia de tinta: circulos rojos en el piso y despues cae una gota grande
  function lluvia(b) {
    const n = b.fase2 ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * 6.3, r = i === 0 ? 0 : 1.6 + Math.random() * 3.2, x = J.x + Math.cos(ang) * r, z = J.z + Math.sin(ang) * r, y = suelo(x, z);
      const marca = new THREE.Mesh(geoMarca, plano(0xff4a3a, 0.8)); marca.rotation.x = -Math.PI / 2; marca.position.set(x, y + 0.06, z); scene.add(marca);
      const m = new THREE.Mesh(geoBala, matBala); m.add(new THREE.Mesh(geoBala, OUT)); m.scale.setScalar(1.8); m.position.set(x, y + 14, z); scene.add(m);
      gotas.push({ x, z, y, m, marca, t: 1.5 + i * 0.18 });
    }
  }
  function tickGotas(dt, t) {
    for (let i = gotas.length - 1; i >= 0; i--) {
      const o = gotas[i]; o.t -= dt; o.marca.material.opacity = 0.5 + Math.sin(t * 14) * 0.3; o.marca.scale.setScalar(1 + Math.max(0, o.t) * 0.3);
      if (o.de) { const k = 1 - Math.max(0, o.t) / o.t0; o.m.position.set(o.de[0] + (o.x - o.de[0]) * k, o.y + 0.5 + (o.de[2] - o.y) * (1 - k) + Math.sin(k * Math.PI) * 6, o.de[1] + (o.z - o.de[1]) * k); o.m.rotation.x += dt * 9; }
      else o.m.position.y = o.y + 0.5 + 14 * Math.max(0, Math.min(1, o.t / 0.6));
      if (o.t <= 0) {
        puf(o.x, o.y + 0.3, o.z, 0x4a3a9a, 10, 1.2); sonido.puf(); FX.anillo(o.x, o.y + 0.1, o.z, 0x4a3a9a, 1.4, 0.3);
        const dJ = Math.hypot(J.x - o.x, J.z - o.z); if (dJ < 1.2 && J.alto < 1) herir(J.x - o.x, J.z - o.z, dJ || 1);
        scene.remove(o.m); sacarMarca(o.marca); gotas.splice(i, 1);
      }
    }
  }
  const geoPelota = sph(0.42), matPelotas = [0xff7fb0, 0x4aa8ef, 0xf4c430, 0x58b85c].map((c) => toon(c));
  function pelotas(b) {
    const n = b.fase2 ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * 6.3, r = i === 0 ? 0 : 1.8 + Math.random() * 3, x = J.x + Math.cos(ang) * r, z = J.z + Math.sin(ang) * r, y = suelo(x, z);
      const marca = new THREE.Mesh(geoMarca, plano(0xff4a3a, 0.8)); marca.rotation.x = -Math.PI / 2; marca.position.set(x, y + 0.06, z); scene.add(marca);
      const m = new THREE.Mesh(geoPelota, matPelotas[i % 4]); m.add(new THREE.Mesh(geoPelota, OUT)); scene.add(m);
      const t0 = 1.4 + i * 0.3; gotas.push({ x, z, y, m, marca, t: t0, t0, de: [b.x, b.z, alPiso(b) + 2.6] });
    }
    sonido.salto(); bip(660, 0.12, "triangle", 0.08);
  }
  // --- numeros del escudo del Borrón (desde la tercera ronda dan vueltas)
  function rondaNumeros() {
    for (const q of cubos) sacarCubo(q.m); cubos.length = 0;
    const n = Math.min(5, 3 + a.ronda), cols = ["#e8553f", "#f08a3c", "#58b85c", "#4a9fe0", "#b06fd8"], a0 = Math.random() * 6;
    for (let i = 0; i < n; i++) {
      const ang = a0 + i * (Math.PI * 2 / n) + (Math.random() - 0.5) * 0.5, r = 6 + Math.random() * 2.5;
      const x = a.c[0] + Math.cos(ang) * r, z = a.c[1] + Math.sin(ang) * r, m = cuboCon(String(i + 1), cols[i], 1.0);
      m.position.set(x, suelo(x, z) + 1.2, z); cubos.push({ n: i + 1, x, z, m, y: suelo(x, z) + 1.2, ang, r });
    }
    a.sig = 1; a.escudo.visible = true;
  }
  // --- arranque, retirada y final
  async function empezar(b) {
    b.vidaBase = b.vidaBase || b.vida0; b.vida0 = Math.round(b.vidaBase * [0.67, 1, 1.34][dificultad()]);
    a = b; b.vida = b.vida0; b.est = "intro"; b.fase2 = false; b.avisos = {}; b.ronda = 0; b.dolor = 0; b.paso = 0; b.golpesMareo = 0; b.caido = false; b.giroV = 0; b.giroSoga = 0;
    cineOn(); const y = alPiso(b), dx = J.x - b.x, dz = J.z - b.z, d = Math.hypot(dx, dz) || 1;
    b.g.rotation.y = Math.atan2(dx, dz);
    toma(B0, [b.x + dx / d * 7 + 2, y + 3, b.z + dz / d * 7], [b.x, y + 1.8, b.z]); sonido.mal(); FX.sacudir(0.25);
    await hablar(b.intro); cineOff();
    elRet.style.backgroundImage = `url(${b.ret})`; elNom.textContent = b.nombre; elJ.classList.add("ver"); document.body.classList.add("conjefe"); mostrarVida();
    decir(b.ayuda); b.est = "camina"; b.t = 2.2;
    if (b.tipo === "numeros") rondaNumeros();
  }
  function retirada() {
    const b = a; limpiar(); a = null; elJ.classList.remove("ver"); document.body.classList.remove("conjefe");
    b.est = null; b.x = b.c[0]; b.z = b.c[1]; b.mareo.visible = false; if (b.escudo) b.escudo.visible = true; b.cuerpo.rotation.set(0, 0, 0);
    b.cuerpo.scale.setScalar(b.tipo === "numeros" ? 2.3 : 1); b.vel = b.vel0 || b.vel;
    decir(`El ${b.nombre} te espera. ¡Volvé cuando quieras!`);
  }
  async function morir(b) {
    b.est = "muere"; b.mareo.visible = false; limpiar();
    const y = alPiso(b); FX.sacudir(0.45); FX.frenar(0.15); sonido.puf(); FX.estallido(b.x, y + 1.2, b.z, 2.4); FX.brillo(b.x, y + 1.6, b.z);
    const s0 = b.cuerpo.scale.x; await tw(0.7, (k) => b.cuerpo.scale.setScalar(s0 * (1 - k)));
    ver(b.g, false); elJ.classList.remove("ver"); document.body.classList.remove("conjefe");
    for (let i = 0; i < 8; i++) tirar("moneda", b.x + Math.cos(i) * 1.5, b.z + Math.sin(i) * 1.5);
    if (b.tipo === "garabato") for (let i = 0; i < 6; i++) flor(b.x + Math.cos(i * 1.05) * 3, b.z + Math.sin(i * 1.05) * 3);
    P[b.id] = true; P.monedas += 40; guardar(); pintarEstrellas(); pintarVidas();
    await esperar(900); pausa = true; await hablar(b.fin); pausa = false;
    mostrarPremio(b.id); sonido.fiesta(); gesticular("festejo", 1.6); J.vidas = J.maxVidas; pintarVidas();
    decir(`¡Venciste al ${b.nombre}! 40 monedas, más las que se le cayeron.`); a = null; b.vel = b.vel0 || b.vel;
    if (b.id === "jefeBosque" && !P.lapiz) await premioLapiz();
    if (b.id === "jefeMontana" && !P.regla) await soltarNumeros(b);
    if (b.id === "jefeValle") await finValle();
  }
  function pegar(b, dano) {
    const tope = b.tipo === "numeros" ? 3 : 2; dano = Math.min(dano, tope - b.golpesMareo); if (dano <= 0) return;
    b.vida -= dano; b.dolor = 0.3; mostrarVida(); sonido.golpe(); FX.impacto(b.x, alPiso(b) + 1.3, b.z); FX.frenar(0.06);
    const d = Math.hypot(b.x - J.x, b.z - J.z) || 1; b.x += (b.x - J.x) / d * 0.6; b.z += (b.z - J.z) / d * 0.6;
    if (b.vida <= 0) return morir(b);
    b.golpesMareo += dano; if (b.golpesMareo >= tope) b.t = Math.min(b.t, 0.6); // cada mareo le saca hasta 2 o 3
    if (!b.fase2 && b.vida <= 5 && b.enojo) b.enojarse = true;
  }
  // un espadazo de Santino: lo llama el ataque normal y el giro cargado
  function espadazo(alcance, dano, fuerte, todo) {
    if (!a || !a.est || a.est === "intro" || a.est === "muere") return;
    for (const q of cubos) {
      if (!q.m.visible || !(todo ? Math.hypot(q.x - J.x, q.z - J.z) < alcance : alFrente(q.x, q.z, alcance + 0.5))) continue;
      if (q.n === a.sig) {
        q.m.visible = false; a.sig++; voz(String(q.n), 1.1, 1.3); sonido.estrella(); FX.brillo(q.x, q.y, q.z); FX.anillo(q.x, q.y - 1, q.z, 0x8dff7a, 1.6, 0.35);
        if (a.sig > cubos.length) { a.escudo.visible = false; limpiarAtaques(); puf(a.x, alPiso(a) + 1.8, a.z, 0x9be3ff, 14, 1.4); marearse(a, 5, "¡Contaste bien! Se le rompió el escudo. ¡Pegale!"); }
      } else if (performance.now() > (a.avisos.num || 0)) { a.avisos.num = performance.now() + 2500; bip(260, 0.15, "square", 0.07); decir(`Ese es el ${q.n}. Primero el ${a.sig}.`); }
      return;
    }
    const d = Math.hypot(a.x - J.x, a.z - J.z), cerca = todo ? d < alcance + 1.4 : alFrente(a.x, a.z, alcance + 1.3);
    if (!cerca) return;
    if (a.est === "mareado") return pegar(a, dano);
    bip(950, 0.07, "square", 0.09); bip(1400, 0.05, "square", 0.05, 0.03); FX.impacto(a.x, alPiso(a) + 1.3, a.z);
    J.ex = (J.x - a.x) / (d || 1) * 6; J.ez = (J.z - a.z) / (d || 1) * 6;
    if (performance.now() > (a.avisos.duro || 0)) { a.avisos.duro = performance.now() + 5000; decir(a.tipo === "numeros" ? "¡Tiene escudo! Pegale a los números en orden." : "¡Todavía no! Primero hay que marearlo."); }
  }
  function limpiarAtaques() { for (const o of gotas) { scene.remove(o.m); sacarMarca(o.marca); } gotas.length = 0; }
  // elige el siguiente ataque del patron (siempre en el mismo orden, para que se pueda aprender)
  function siguiente(b) {
    const fase = b.tipo === "numeros" ? Math.min(b.ronda, b.patron.length - 1) : b.fase2 ? 1 : 0, p = b.patron[fase], k = p[b.paso++ % p.length];
    ayuda(b, k);
    if (k === "tinta") { b.est = "tira"; b.n = b.tipo === "garabato" ? (b.fase2 ? 2 : 1) : (b.fase2 ? 5 : 3); b.t = 0.9; }
    else if (k === "salto") { b.est = "prepara"; b.t = 1.0; FX.aviso(b.x, alPiso(b) + 3.6, b.z); }
    else if (k === "carga") {
      b.est = "apunta"; b.t = 1.3; const dx = J.x - b.x, dz = J.z - b.z, d = Math.hypot(dx, dz) || 1; b.dir = [dx / d, dz / d];
      if (!b.linea) { b.linea = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), plano(0xff4a3a, 0.45)); scene.add(b.linea); }
      FX.aviso(b.x, alPiso(b) + 3.6, b.z);
    }
    else if (k === "onda") { b.est = "agacha"; b.t = 1.1; b.ondas = b.ronda >= 2 ? 2 : 1; FX.aviso(b.x, alPiso(b) + 5, b.z); }
    else if (k === "giro") { b.est = "acelera"; b.t = 1.2; b.rebotes = 0; FX.aviso(b.x, alPiso(b) + 3.6, b.z); }
    else if (k === "pelotas") { b.est = "lanza"; b.t = 0.8; }
    else if (k === "soga") { b.est = "soga"; b.t = 0; b.vueltas = 0; b.angSoga = Math.atan2(J.x - b.x, J.z - b.z) + Math.PI; b.brazo.visible = true; b.sogaPrev = null; }
    else if (k === "lluvia") { b.est = "ruge"; b.t = 0.9; bip(110, 0.5, "sawtooth", 0.12, 0, 70); FX.sacudir(0.2); }
  }
  function tick(dt, t) {
    for (const b of lista) {
      const listo = b.disponible() && !P[b.id] && b.est !== "muere";
      if (b.est !== "muere") ver(b.g, listo || (a === b));
      b.faro.visible = listo && a !== b && !cine.activa;
      if (!b.g.visible) continue;
      if (a !== b) { // espera en su lugar, moviendose un poquito
        b.g.position.set(b.x, alPiso(b) + (b.cae || 0) + Math.abs(Math.sin(t * 2.2)) * 0.15, b.z); b.cuerpo.rotation.y = b.cae ? t * 14 : Math.sin(t * 0.8) * 0.4;
        if (listo && !pausa && !cine.activa && !enCueva && !KER.juego && Math.hypot(J.x - b.c[0], J.z - b.c[1]) < b.r - 2) { b.vel0 = b.vel0 || b.vel; b.vel = b.vel0; empezar(b); }
      }
    }
    if (!a || !a.est || a.est === "intro" || a.est === "muere") return;
    const b = a, y0 = alPiso(b), dx = J.x - b.x, dz = J.z - b.z, d = Math.hypot(dx, dz) || 1;
    if (Math.hypot(J.x - b.c[0], J.z - b.c[1]) > b.r + 16) return retirada();
    b.dolor = Math.max(0, b.dolor - dt);
    for (const q of cubos) if (q.m.visible) {
      if (b.ronda >= 2 && !pausa) { q.ang += dt * 0.35; q.x = b.c[0] + Math.cos(q.ang) * q.r; q.z = b.c[1] + Math.sin(q.ang) * q.r; q.y = suelo(q.x, q.z) + 1.2; q.m.position.x = q.x; q.m.position.z = q.z; }
      q.m.position.y = q.y + Math.sin(t * 2 + q.n) * 0.2; q.m.rotation.y += dt * (q.n === b.sig ? 3 : 0.6); q.m.scale.setScalar(q.n === b.sig ? 1.15 + Math.sin(t * 6) * 0.08 : 1);
    }
    if (b.escudo) b.escudo.material.opacity = 0.18 + Math.sin(t * 3) * 0.06;
    if (pausa) return;
    tickBalas(dt, t); tickOndas(dt); tickGotas(dt, t);
    let hop = 0, sq = 1, inclina = 0;
    if (b.est === "camina") {
      b.t -= dt; b.g.rotation.y = Math.atan2(dx, dz);
      if (d > 2.2) { b.x += dx / d * b.vel * dt; b.z += dz / d * b.vel * dt; }
      hop = b.tipo === "trompo" ? 0 : Math.abs(Math.sin(t * 6)) * 0.25;
      if (b.t <= 0) siguiente(b);
    } else if (b.est === "tira") { // levanta el crayon / se infla y escupe la tinta
      b.t -= dt; b.g.rotation.y = Math.atan2(dx, dz); sq = 1 + Math.max(0, Math.min(0.9, b.t)) * 0.15; inclina = -Math.max(0, b.t) * 0.3;
      if (b.t <= 0) {
        if (b.n > 0) { b.n--; bala(b, b.tipo === "garabato" ? 0 : (b.n % 3 - 1) * 0.3); b.t = b.tipo === "garabato" ? 1.2 : 0.45; }
        else { b.est = "camina"; b.t = b.tipo === "garabato" ? 1.6 : 2.2; }
      }
    } else if (b.est === "prepara") { // salto: se agacha y aparece el circulo donde va a caer
      b.t -= dt; sq = 0.72 + b.t * 0.28; b.g.rotation.y = Math.atan2(dx, dz);
      if (b.t <= 0) {
        let tx = J.x, tz = J.z; const fc = Math.hypot(tx - b.c[0], tz - b.c[1]); if (fc > b.r - 1) { tx = b.c[0] + (tx - b.c[0]) / fc * (b.r - 1); tz = b.c[1] + (tz - b.c[1]) / fc * (b.r - 1); }
        b.de = [b.x, b.z]; b.a = [tx, tz]; b.k = 0; b.est = "vuela"; sonido.salto(); FX.anillo(tx, suelo(tx, tz) + 0.1, tz, 0xff5a4a, 3.6, 1.2);
      }
    } else if (b.est === "vuela") {
      b.k = Math.min(1, b.k + dt / 1.1); b.x = b.de[0] + (b.a[0] - b.de[0]) * b.k; b.z = b.de[1] + (b.a[1] - b.de[1]) * b.k; hop = Math.sin(b.k * Math.PI) * 4.5; sq = 1.15;
      if (b.k >= 1) {
        FX.sacudir(0.35); sonido.golpe(); FX.anillo(b.x, alPiso(b) + 0.15, b.z, 0x6b4fd8, 4.2, 0.5); FX.anillo(b.x, alPiso(b) + 0.2, b.z, 0xffffff, 3, 0.35); puf(b.x, alPiso(b) + 0.3, b.z, 0x8a7ab0, 12, 1.4);
        if (Math.hypot(J.x - b.x, J.z - b.z) < 3.6 && J.alto < 0.6) herir(J.x - b.x, J.z - b.z, Math.hypot(J.x - b.x, J.z - b.z) || 1);
        marearse(b, b.fase2 ? 3.2 : 4, b.avisos.clavado ? "" : "¡Se le clavó el crayón en el piso! ¡Pegale!"); b.avisos.clavado = true; b.clavado = true;
      }
    } else if (b.est === "apunta") { // embestida: rasca el piso y marca el camino en rojo
      b.t -= dt; b.g.rotation.y = Math.atan2(b.dir[0], b.dir[1]); inclina = 0.35; b.cuerpo.position.x = Math.sin(t * 50) * 0.05;
      if (Math.random() < 0.3) puf(b.x - b.dir[0], y0 + 0.2, b.z - b.dir[1], 0x8a6a40, 2, 0.6);
      // el camino llega hasta el borde del claro
      const L = (() => { const ox = b.x - b.c[0], oz = b.z - b.c[1], p = ox * b.dir[0] + oz * b.dir[1], q = ox * ox + oz * oz - b.r * b.r; return -p + Math.sqrt(Math.max(0, p * p - q)); })();
      b.linea.visible = true; b.linea.scale.set(1, L, 1); b.linea.rotation.set(-Math.PI / 2, 0, Math.atan2(b.dir[0], b.dir[1]) + Math.PI);
      b.linea.position.set(b.x + b.dir[0] * L / 2, y0 + 0.07, b.z + b.dir[1] * L / 2); b.linea.material.opacity = 0.35 + Math.sin(t * 12) * 0.15;
      if (b.t <= 0) { b.est = "carga"; b.cuerpo.position.x = 0; bip(180, 0.4, "sawtooth", 0.12, 0, 90); }
    } else if (b.est === "carga") {
      b.x += b.dir[0] * 11 * dt; b.z += b.dir[1] * 11 * dt; inclina = 0.45; hop = Math.abs(Math.sin(t * 14)) * 0.2;
      if (Math.random() < 0.6) FX.gota(b.x, y0 + 0.3, b.z, 0, 0.5, 0, [0xe8553f, 0xf4c430, 0x4a9fe0, 0x58b85c][Math.floor(t * 20) % 4], 0.12, 0.5, 0);
      if (Math.hypot(b.x - b.c[0], b.z - b.c[1]) >= b.r) { // se choca contra el borde del claro
        b.linea.visible = false; FX.sacudir(0.45); sonido.golpe(); bip(90, 0.3, "square", 0.12); FX.impacto(b.x, y0 + 1.2, b.z); puf(b.x, y0 + 1, b.z, 0x8a6a40, 14, 1.5);
        marearse(b, 4.2, b.avisos.choque ? "" : "¡Se chocó! ¡Ahora pegale!"); b.avisos.choque = true;
      }
    } else if (b.est === "agacha") { // onda: se aplasta, salta poquito y golpea el piso
      b.t -= dt; sq = 0.7 + Math.max(0, b.t - 0.3) * 0.35; hop = b.t < 0.3 ? Math.sin((0.3 - b.t) / 0.3 * Math.PI) * 1.2 : 0;
      if (b.t <= 0) { onda(b); b.ondas--; if (b.ondas > 0) b.t = 0.9; else { b.est = "camina"; b.t = 2.4; } }
    } else if (b.est === "acelera") { // el trompo empieza a girar cada vez mas rapido
      b.t -= dt; b.giroV = (b.giroV || 0) + dt * 18; b.cuerpo.rotation.z = Math.sin(t * 20) * 0.06;
      if (b.t <= 0) { b.est = "rebota"; const v = b.fase2 ? 8.5 : 7; b.vx = dx / d * v; b.vz = dz / d * v; bip(300, 0.4, "sawtooth", 0.1, 0, 600); }
    } else if (b.est === "rebota") { // anda rebotando contra el borde del patio hasta que se cansa
      b.giroV = 22; b.x += b.vx * dt; b.z += b.vz * dt; b.cuerpo.rotation.z = Math.sin(t * 9) * 0.1;
      if (Math.random() < 0.5) puf(b.x, y0 + 0.15, b.z, 0xd8b080, 2, 0.6);
      const ox = b.x - b.c[0], oz = b.z - b.c[1], fc = Math.hypot(ox, oz);
      if (fc > b.r - 1) {
        const nx = ox / fc, nz = oz / fc, pr = b.vx * nx + b.vz * nz;
        if (pr > 0) {
          b.vx -= 2 * pr * nx; b.vz -= 2 * pr * nz; b.rebotes++; FX.sacudir(0.15); sonido.golpe(); FX.impacto(b.x, y0 + 1, b.z);
          // un poquito hacia Santino, para que sea un desafio
          const ax = J.x - b.x, az = J.z - b.z, ad = Math.hypot(ax, az) || 1, v = Math.hypot(b.vx, b.vz); b.vx = (b.vx / v * 0.7 + ax / ad * 0.3) * v; b.vz = (b.vz / v * 0.7 + az / ad * 0.3) * v;
          const w = Math.hypot(b.vx, b.vz) || 1; b.vx = b.vx / w * v; b.vz = b.vz / w * v;
        }
      }
      if (b.rebotes >= (b.fase2 ? 4 : 3)) { b.est = "frena"; b.t = 1.2; }
    } else if (b.est === "frena") { // se cansa, tambalea y se cae
      b.t -= dt; b.vx *= 0.94; b.vz *= 0.94; b.x += b.vx * dt; b.z += b.vz * dt; b.giroV = Math.max(2, (b.giroV || 0) - dt * 15); b.cuerpo.rotation.z = Math.sin(t * 7) * (0.15 + (1.2 - b.t) * 0.3);
      if (b.t <= 0) { b.giroV = 0; b.cuerpo.rotation.z = 1.25; FX.sacudir(0.25); sonido.golpe(); puf(b.x, y0 + 0.4, b.z, 0xd8b080, 12, 1.3); marearse(b, b.fase2 ? 3.4 : 4.2, b.avisos.cayo ? "" : "¡Se cayó el trompo! ¡Pegale!"); b.avisos.cayo = true; b.caido = true; }
    } else if (b.est === "lanza") { b.t -= dt; sq = 1.1; if (b.t <= 0) { pelotas(b); b.est = "camina"; b.t = 2.6; } }
    else if (b.est === "soga") { // saltar la soga: da dos vueltas por el piso
      b.t += dt; b.giroV = 6; b.g.rotation.y = 0; const L = b.r + 2, w = b.fase2 ? 2.3 : 2.0;
      const sube = Math.min(1, b.t / 1.0); b.angSoga += dt * w * sube; b.soga.scale.set(1, L, 1); b.soga.position.set(0, 0, L / 2);
      b.brazo.rotation.set(0, b.angSoga, 0); b.brazo.position.y = sube < 1 ? 1.4 - sube * 1.0 : 0.35;
      b.soga.rotation.set(Math.PI / 2, 0, 0); b.soga.material.color.setHex(sube < 1 ? 0xffe14a : 0xfff4dc);
      if (sube >= 1) {
        const aJ = Math.atan2(J.x - b.x, J.z - b.z), dd = difAng(b.angSoga, aJ);
        if (b.sogaPrev !== null && Math.sign(dd) !== Math.sign(b.sogaPrev) && Math.abs(dd) < 1 && d < L + 0.5 && J.alto < 0.45) herir(dx, dz, d);
        if (b.sogaPrev !== null && Math.sign(dd) !== Math.sign(b.sogaPrev) && Math.abs(dd) < 1 && J.alto >= 0.45 && d < L) { sonido.estrella(); if (!b.avisos.saltoSoga) { b.avisos.saltoSoga = true; decir("¡Muy bien! ¡Saltaste la soga!"); } }
        b.sogaPrev = dd; b.giroSoga = (b.giroSoga || 0) + dt * w;
        if (b.giroSoga >= Math.PI * 4) { b.giroSoga = 0; b.brazo.visible = false; b.est = "camina"; b.t = 1.6; }
      }
    } else if (b.est === "ruge") { // lluvia: se estira hacia el cielo y tira gotas
      b.t -= dt; sq = 1.25; if (b.t <= 0) { lluvia(b); b.est = "camina"; b.t = 3.2; }
    } else if (b.est === "mareado") {
      b.t -= dt; b.mareo.rotation.y += dt * 4; b.cuerpo.rotation.z = b.caido ? 1.25 + Math.sin(t * 5) * 0.06 : Math.sin(t * 5) * 0.18; if (b.clavado) inclina = 0.5;
      if (b.t <= 0) {
        b.mareo.visible = false; b.cuerpo.rotation.z = 0; b.clavado = false; b.caido = false; b.est = "camina"; b.t = 1.8; b.golpesMareo = 0;
        if (b.enojarse && !b.fase2) { // segunda fase del Garabato
          b.fase2 = true; b.enojarse = false; b.vel *= 1.3; b.paso = 0; b.est = "enoja"; b.t = 1.6; decir(b.enojo); sonido.mal(); FX.sacudir(0.4);
        }
        if (b.tipo === "numeros") { b.ronda++; b.paso = 0; if (b.ronda >= 1) b.fase2 = true; rondaNumeros(); decir(b.ronda >= 2 ? `¡Ahora los números dan vueltas! Del 1 al ${cubos.length}.` : `¡Otra vez! Ahora del 1 al ${cubos.length}.`); }
      }
    } else if (b.est === "enoja") {
      b.t -= dt; sq = 1 + Math.sin(t * 30) * 0.08; hop = Math.abs(Math.sin(t * 12)) * 0.4; if (Math.random() < 0.3) puf(b.x, y0 + 2.4, b.z, 0xff5a4a, 2, 0.8);
      if (b.t <= 0) { b.est = "camina"; b.t = 1.2; }
    }
    // lo lastima al tocarlo (menos cuando esta mareado) y lo empuja para afuera
    if (b.tipo === "trompo") { if (b.est === "camina") b.giroV = 3; b.cuerpo.rotation.y += dt * (b.giroV || 0); }
    if (b.est !== "mareado" && b.est !== "vuela" && d < (b.tipo === "numeros" ? 2.3 : 1.7) && J.alto < 1) { herir(dx, dz, d); J.x = b.x + dx / d * 2.4; J.z = b.z + dz / d * 2.4; }
    const fc = Math.hypot(b.x - b.c[0], b.z - b.c[1]); if (fc > b.r) { b.x = b.c[0] + (b.x - b.c[0]) / fc * b.r; b.z = b.c[1] + (b.z - b.c[1]) / fc * b.r; }
    const s = b.tipo === "numeros" ? 2.3 : 1, tiemble = b.dolor > 0 ? Math.sin(t * 60) * 0.08 : 0;
    b.cuerpo.scale.set(s * (2 - sq) ** 0.5, s * sq, s * (2 - sq) ** 0.5); b.cuerpo.rotation.x += (inclina - b.cuerpo.rotation.x) * Math.min(1, dt * 8);
    b.g.position.set(b.x + tiemble, alPiso(b) + hop, b.z);
  }
  return { tick, espadazo, lista, cubos, balas, ondas, gotas, get activo() { return a; }, pelear: (id) => { const b = lista.find((q) => q.id === id); if (b && !a) empezar(b); } };
})();

