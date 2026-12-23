// ---------- el dibujo de Santino (se va pintando solo, raya por raya) ----------
const dib = (() => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 720;
  const x = c.getContext("2d");
  const segs = [], az = mulberry32(31), j = () => (az() - 0.5) * 3;
  const tr = (color, w, pts) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 16));
      for (let k = 0; k < n; k++) segs.push([ax + (bx - ax) * k / n + j(), ay + (by - ay) * k / n + j(), ax + (bx - ax) * (k + 1) / n + j(), ay + (by - ay) * (k + 1) / n + j(), color, w]);
    }
  };
  const arco = (cx, cy, r, a0, a1, n = 26, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * ry]; });
  const zig = (x0, x1, yA, yB, paso) => { const p = []; for (let xx = x0, i = 0; xx <= x1; xx += paso, i++) p.push([xx, i % 2 ? yB(xx) : yA(xx)]); return p; };
  const loma = (xx) => 468 + 42 * Math.sin(xx / 118) + 16 * Math.sin(xx / 47);
  // lomas y pasto
  tr("#3f9a3a", 13, Array.from({ length: 53 }, (_, i) => [i * 20, loma(i * 20)]));
  tr("#8fd66a", 20, zig(6, 1018, (xx) => loma(xx) + 22, () => 706, 30));
  // camino
  const camX = (yy) => 548 + 70 * Math.sin((yy - 420) / 62) - (yy - 420) * 0.12;
  tr("#ecd9a4", 40, Array.from({ length: 16 }, (_, i) => [camX(712 - i * 18), 712 - i * 18]));
  tr("#b98450", 6, Array.from({ length: 16 }, (_, i) => [camX(712 - i * 18) - 26, 712 - i * 18]));
  tr("#b98450", 6, Array.from({ length: 16 }, (_, i) => [camX(712 - i * 18) + 26, 712 - i * 18]));
  // torre con timbre
  tr("#8a5a2b", 9, [[520, 440], [528, 232], [600, 232], [608, 440]]);
  tr("#f6e3b0", 16, zig(532, 598, () => 240, () => 430, 13));
  tr("#d9483b", 12, [[506, 236], [564, 150], [622, 236], [506, 236]]);
  tr("#d9483b", 14, zig(524, 606, () => 228, (xx) => 236 - (58 - Math.abs(xx - 564)) * 1.25, 10));
  tr("#f4c430", 10, arco(564, 290, 18, 0, 6.4, 14));
  tr("#3a2c1a", 5, [[564, 290], [564, 278], [564, 290], [574, 294]]);
  tr("#8a5a2b", 8, arco(564, 440, 18, Math.PI, Math.PI * 2, 10, 44));
  // sol
  tr("#ffb400", 12, arco(872, 120, 56, 0, 6.5, 26));
  tr("#ffd23a", 16, zig(826, 918, (xx) => 120 - Math.sqrt(Math.max(0, 2500 - (xx - 872) ** 2)), (xx) => 120 + Math.sqrt(Math.max(0, 2500 - (xx - 872) ** 2)), 11));
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; tr("#ffb400", 9, [[872 + Math.cos(a) * 74, 120 + Math.sin(a) * 74], [872 + Math.cos(a) * 108, 120 + Math.sin(a) * 108]]); }
  // arco iris
  [["#e8553f", 250], ["#f4c430", 226], ["#58b85c", 202], ["#4a9fe0", 178]].forEach(([col, r]) => tr(col, 17, arco(250, 470, r, Math.PI * 1.02, Math.PI * 1.98, 30)));
  // arbol y casa
  tr("#7a5234", 16, [[120, 500], [120, 420]]);
  tr("#3f9a3a", 12, arco(120, 380, 52, 0, 6.5, 22));
  tr("#58b85c", 16, zig(74, 166, (xx) => 380 - Math.sqrt(Math.max(0, 2300 - (xx - 120) ** 2)), (xx) => 380 + Math.sqrt(Math.max(0, 2300 - (xx - 120) ** 2)), 12));
  tr("#3a2c1a", 7, [[810, 520], [810, 440], [900, 440], [900, 520], [810, 520]]);
  tr("#d9483b", 11, [[796, 442], [855, 386], [914, 442], [796, 442]]);
  tr("#7a5234", 9, [[846, 520], [846, 478], [866, 478], [866, 520]]);
  // un nene y sus dos perras
  tr("#3a2c1a", 7, arco(410, 560, 22, 0, 6.5, 16));
  tr("#7a4a26", 9, arco(410, 552, 23, Math.PI * 1.05, Math.PI * 1.95, 8));
  tr("#3f7fd9", 9, [[410, 584], [410, 640]]);
  tr("#3a2c1a", 7, [[380, 604], [410, 596], [444, 584], [444, 548]]);
  tr("#e8c07a", 7, [[444, 552], [452, 506]]);
  tr("#3a2c1a", 7, [[410, 640], [394, 684]]); tr("#3a2c1a", 7, [[410, 640], [428, 684]]);
  tr("#3a2c1a", 7, arco(318, 650, 30, 0, 6.5, 16, 18)); tr("#3a2c1a", 7, arco(354, 628, 14, 0, 6.5, 10));
  tr("#3a2c1a", 6, [[300, 664], [298, 690]]); tr("#3a2c1a", 6, [[336, 664], [338, 690]]); tr("#3a2c1a", 6, [[288, 646], [270, 628]]);
  tr("#b98450", 6, arco(488, 664, 20, 0, 6.5, 12, 13)); tr("#b98450", 6, arco(512, 650, 10, 0, 6.5, 8));
  tr("#b98450", 5, [[478, 674], [477, 692]]); tr("#b98450", 5, [[498, 674], [499, 692]]);
  // montañas con numeros y un lapiz con una letra
  tr("#7b82c9", 11, [[905, 452], [950, 318], [1000, 452]]); tr("#7b82c9", 11, [[965, 452], [1000, 360], [1022, 420]]);
  tr("#3a2c1a", 7, [[944, 392], [952, 378], [952, 430]]); tr("#3a2c1a", 7, [[985, 400], [998, 392], [1004, 404], [986, 430], [1008, 430]]);
  tr("#f08a3c", 16, [[222, 470], [222, 372]]); tr("#f1d2a4", 12, [[212, 372], [222, 348], [232, 372]]);
  tr("#e8553f", 8, [[250, 440], [266, 396], [282, 440]]); tr("#e8553f", 8, [[257, 424], [275, 424]]);
  // estrellitas
  for (const [sx, sy] of [[660, 300], [720, 200], [200, 150], [420, 110]]) tr("#f4c430", 7, Array.from({ length: 6 }, (_, i) => { const a = i * 2.513 - 1.57; return [sx + Math.cos(a) * 20, sy + Math.sin(a) * 20]; }));
  // la nube oscura, al final
  const nube = [[520, 96, 46], [576, 78, 54], [636, 98, 44], [600, 122, 40], [548, 124, 38]];
  nube.forEach(([nx, ny, r]) => tr("#51437a", 12, arco(nx, ny, r, 0, 6.5, 18)));
  tr("#6b5c9c", 18, zig(486, 672, () => 70, () => 140, 12));
  tr("#ffe14a", 10, [[548, 92], [566, 102]]); tr("#ffe14a", 10, [[612, 92], [594, 102]]);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.userData.viva = true; // se sigue pintando
  let hecho = 0;
  return {
    c, tex,
    limpiar() { x.fillStyle = "#fffdf2"; x.fillRect(0, 0, 1024, 720); hecho = 0; tex.needsUpdate = true; },
    // pinta hasta la fraccion f del dibujo y devuelve por donde va el crayon
    hasta(f) {
      const n = Math.min(segs.length, Math.floor(f * segs.length));
      x.lineCap = "round"; x.globalAlpha = 0.92;
      for (; hecho < n; hecho++) { const s = segs[hecho]; x.strokeStyle = s[4]; x.lineWidth = s[5]; x.beginPath(); x.moveTo(s[0], s[1]); x.lineTo(s[2], s[3]); x.stroke(); }
      x.globalAlpha = 1; tex.needsUpdate = true;
      const u = segs[Math.max(0, n - 1)];
      return [u[2], u[3], u[4]];
    },
  };
})();
dib.limpiar();
niebla.prepend(dib.c);

// ---------- la salita del jardin (cinematica del principio) ----------
const SAL = new THREE.Vector3(0, 300, 500);
const HOJA = { x: -0.42, z: 1.08, w: 0.46, h: 0.324 };
const crayon = new THREE.Group();
const clase = { dibujan: false, nenes: [] };
{
  const sala = new THREE.Group(); sala.position.copy(SAL); scene.add(sala);
  const pared = (w, h, d, color, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(color));
    m.position.set(x, y, z); m.receiveShadow = true; sala.add(m); return m;
  };
  const parquet = tablones(); parquet.repeat.set(3,2.4);
  pared(10, 0.2, 8, 0xe9c79a, 0, -0.1, 0).material = toon(0xffebd7,{map:parquet});
  pared(10, 4.6, 0.2, 0xfff0b8, 0, 2.3, -4); pared(10, 4.6, 0.2, 0xd9f5c8, 0, 2.3, 4);
  pared(0.2, 4.6, 8, 0xcdeeff, -5, 2.3, 0); pared(0.2, 4.6, 8, 0xffd9e3, 5, 2.3, 0);
  pared(10, 0.2, 8, 0xffffff, 0, 4.7, 0);
  // Zócalos de madera, repisa de tizas y libros de cuentos.
  pared(9.9,.65,.09,0x58b1a3,0,.33,-3.83);
  pared(9.9,.07,.14,0xf5bd7b,0,.69,-3.8);
  for (const lado of [-1,1]) {
    pared(.08,.65,7.8,0x58b1a3,4.84*lado,.33,0);
    pared(.13,.07,7.8,0xf5bd7b,4.82*lado,.69,0);
  }
  pared(4.6,.08,.19,0xb2753e,0,1.21,-3.75);
  for(let i=0;i<3;i++) pared(.18,.04,.05,[0xfef5be,0xcfedf6,0xf9ada2][i],-.77+i*.25,1.27,-3.69);
  for(let i=0;i<3;i++) pared(1.85,.07,.44,0xaf6638,3.57,.12+i*.54,-3.55);
  for(let i of [-1,1]) pared(.08,1.24,.44,0xbc7345,3.57+i*.9,.63,-3.55);
  for(let i=0;i<20;i++) {
    const h=.32+Math.sin(i*12.9)*.10;
    pared(.135,h,.32,[0x4eabbe,0xe8a640,0x559379,0xf66959,0x986cbb][i%5],2.83+i%10*.16,.16+h/2+Math.floor(i/10)*.54,-3.55);
  }
  pintarSalita(sala,pared);
  // pizarron
  const c = document.createElement("canvas"); c.width = 1024; c.height = 460; const x = c.getContext("2d");
  x.fillStyle = "#2f6b4a"; x.fillRect(0, 0, 1024, 460);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 110px Trebuchet MS, Arial"; x.fillText("¡PRIMARIA!", 512, 160);
  x.font = "bold 90px Trebuchet MS, Arial"; x.fillStyle = "#ffe98a"; x.fillText("A B C   1 2 3", 512, 320);
  x.font = "60px serif"; x.fillText("⭐ ✏️ 🎒 ⭐", 512, 420);
  const tz = new THREE.CanvasTexture(c); tz.colorSpace = THREE.SRGBColorSpace;
  pared(4.5, 2.1, 0.08, 0x8a5a2b, 0, 2.3, -3.86);
  const piz = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.9), new THREE.MeshBasicMaterial({ map: tz })); piz.position.set(0, 2.3, -3.8); sala.add(piz);
  // ventana
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshBasicMaterial({ color: 0x9fdcff })); vent.position.set(-4.88, 2.4, -0.5); vent.rotation.y = Math.PI / 2; sala.add(vent);
  pared(0.06, 1.6, 0.08, 0xffffff, -4.86, 2.4, -0.5); pared(0.06, 0.08, 2.6, 0xffffff, -4.86, 2.4, -0.5);
  // banderines y dibujos colgados
  const colores = [0xe8553f, 0xf4c430, 0x4a9fe0, 0x58b85c, 0xb06fd8, 0xf08a3c];
  for (let i = 0; i < 16; i++) {
    const b = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 3), toon(colores[i % 6]));
    b.position.set(-4.5 + i * 0.6, 4.05 - Math.sin(i / 15 * Math.PI) * 0.25, -3.8); b.rotation.x = Math.PI; b.scale.z = 0.2; sala.add(b);
  }
  for (let i = 0; i < 5; i++) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshBasicMaterial({ color: [0xfff3c4, 0xd8f0ff, 0xffe0ec, 0xe2ffd8, 0xf0e2ff][i] }));
    d.position.set(4.88, 1.7 + (i % 2) * 0.62, -2.6 + i * 1.15); d.rotation.y = -Math.PI / 2; sala.add(d);
    const e = icono(["🌈", "🐶", "🏠", "🚀", "🌻"][i], 0.34); e.position.set(4.8, d.position.y, d.position.z); sala.add(e);
  }
  // alfombra, mesitas, sillitas y hojas
  const alf = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), toon(0xff9db5)); alf.rotation.x = -Math.PI / 2; alf.position.set(0, 0.01, -1.9); alf.receiveShadow = true; sala.add(alf);
  const silla = (sx, sz) => {
    part(sala, new THREE.BoxGeometry(0.34, 0.05, 0.34), 0xe8553f, [sx, 0.3, sz], { outline: false });
    part(sala, new THREE.BoxGeometry(0.34, 0.38, 0.05), 0xe8553f, [sx, 0.5, sz + 0.17], { outline: false });
    part(sala, new THREE.BoxGeometry(0.28, 0.28, 0.28), 0xffffff, [sx, 0.14, sz], { outline: false });
  };
  const hojita = (sx, sz, col) => { const h = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), new THREE.MeshBasicMaterial({ color: col })); h.rotation.x = -Math.PI / 2; h.position.set(sx, 0.592, sz); sala.add(h); };
  const mesas = [[-2.3, 0.4, 0x4a9fe0, ["Alena", "Martina"]], [0, 0.9, 0x58b85c, [null, "Ramiro"]], [2.3, 0.4, 0xf4c430, ["Neytan", "Lennon"]]];
  for (const [mx, mz, col, quienes] of mesas) {
    part(sala, new THREE.CylinderGeometry(0.72, 0.72, 0.07, 30), col, [mx, 0.55, mz], { outline: false });
    part(sala, new THREE.CylinderGeometry(0.07, 0.1, 0.55, 10), 0xffffff, [mx, 0.27, mz], { outline: false });
    for (let i = 0; i < 4; i++) part(sala, new THREE.CylinderGeometry(0.018, 0.018, 0.12, 6), colores[(i + mx + 9) % 6 | 0], [mx + 0.05 + i * 0.045, 0.6, mz - 0.1], { r: [Math.PI / 2, 0, 0.3 * i], outline: false });
    quienes.forEach((q, i) => {
      const sx = mx + (i ? 0.45 : -0.45), sz = mz + 0.7;
      silla(sx, sz);
      if (!q) return;
      const n = AMIGOS[q]; scene.remove(n); sala.add(n);
      n.position.set(sx, 0, sz); n.rotation.y = Math.PI; sentar(n);
      hojita(sx, mz + 0.36, 0xffffff);
      clase.nenes.push(n);
    });
  }
  // la hoja de Santino, con su dibujo
  const hoja0 = new THREE.Mesh(new THREE.PlaneGeometry(HOJA.w, HOJA.h), new THREE.MeshBasicMaterial({ map: dib.tex }));
  hoja0.rotation.x = -Math.PI / 2; hoja0.position.set(HOJA.x, 0.594, HOJA.z); sala.add(hoja0);
  const cera=new THREE.MeshLambertMaterial({color:0xe8553f});
  crayon.userData.cera=cera;
  function piezaCrayon(y,h,r,R,mat){
    const m=new THREE.Mesh(new THREE.CylinderGeometry(R,r,h,14),mat);
    m.position.y=y;crayon.add(m);
  }
  piezaCrayon(.009,.018,.0018,.010,cera);
  piezaCrayon(.062,.088,.01,.01,cera);
  const papel=new THREE.MeshLambertMaterial({color:0xffe5a9});
  piezaCrayon(.057,.057,.0104,.0104,papel);
  for(const y of [.033,.081])piezaCrayon(y,.004,.0108,.0108,cera);
  crayon.rotation.set(0.5, 0, -0.5); crayon.visible = false; sala.add(crayon);
  block("A", "#e8553f", 0.55, SAL.x - 4.2, SAL.y, SAL.z + 3.0, 0.4);
  block("B", "#4a9fe0", 0.55, SAL.x - 3.5, SAL.y, SAL.z + 3.3, -0.3);
  block("C", "#58b85c", 0.5, SAL.x - 3.9, SAL.y + 0.55, SAL.z + 3.1, 0.1);
  // la seño vive en la salita
  if (NPC.seno) {
    NPC.seno.p.position.set(SAL.x + 1.5, SAL.y, SAL.z - 2.5);
    NPC.seno.p.rotation.y = -0.4;
    NPC.seno.cartelito.visible = false;
  }
}
function animarClase(t, dt) {
  clase.nenes.forEach((n, i) => {
    const u = n.userData;
    u.salto = Math.max(0, u.salto - dt);
    u.cuerpo.position.y = Math.abs(Math.sin(u.salto * 9)) * 0.12 * Math.min(1, u.salto * 3);
    u.cabeza.rotation.z = Math.sin(t * 1.3 + i * 2) * 0.07;
    const q=dlg.abierto?elDlgQuien.textContent:"";
    const meta=u.charla?1.16:q==="Martina"&&apertura.paso===1?-1.85:q==="Ramiro"?.45:1.5;
    const objetivo=u.charla?-.13:clase.dibujan?0:THREE.MathUtils.clamp(Math.atan2(n.position.x-meta,3.6),-.57,.57);
    u.cabeza.rotation.y += (objetivo+Math.sin(t*.93+i)*.045-u.cabeza.rotation.y)*(1-Math.exp(-dt*5));
    const b = u.brazos[0];
    let quiere = 0;
    if (u.mano > 0) quiere = -2.9;
    else if (clase.dibujan && !u.charla) { quiere = -1.15 + Math.sin(t * 10 + i * 1.7) * 0.22; }
    b.rotation.x += (quiere - b.rotation.x) * Math.min(1, dt * 8);
    u.brazos[1].rotation.x += ((clase.dibujan && !u.charla ? -0.9 : 0) - u.brazos[1].rotation.x) * Math.min(1, dt * 8);
    u.cabeza.rotation.x += ((clase.dibujan && !u.mano && !u.charla ? 0.38 : 0) - u.cabeza.rotation.x) * Math.min(1, dt * 5);
  });
}
const cine = { activa: false, lugar: "", pos: new THREE.Vector3(), mira: new THREE.Vector3(), miraAhora: new THREE.Vector3() };
function toma(b, p, m, corte = true) {
  ++viajeAhora;
  cine.pos.set(b.x + p[0], b.y + p[1], b.z + p[2]); cine.mira.set(b.x + m[0], b.y + m[1], b.z + m[2]);
  if (corte) { camera.position.copy(cine.pos); cine.miraAhora.copy(cine.mira); }
}
let viajeAhora = 0;
function viaje(b, p, m, dur) {
  const p0 = cine.pos.clone(), m0 = cine.mira.clone(), id = ++viajeAhora;
  const p1 = new THREE.Vector3(b.x + p[0], b.y + p[1], b.z + p[2]), m1 = new THREE.Vector3(b.x + m[0], b.y + m[1], b.z + m[2]);
  return tw(dur, (k) => { if (id !== viajeAhora) return; const e = suave(k); cine.pos.lerpVectors(p0, p1, e); cine.mira.lerpVectors(m0, m1, e); });
}
const saltar = (quien) => { if (AMIGOS[quien]) AMIGOS[quien].userData.salto = 0.9; };

// El comienzo tiene dos medidas. Al jugar va la corta: cuenta lo mismo con menos frases, avanza sola y
// "Saltar" pasa al juego en el momento. "Ver cuento" (?cine) muestra la escena completa, con todos los diálogos.
const PLANOS = { tw, esperar, hablar, viaje, camara: (...a) => apertura.camara(...a) };
const CORTE = Symbol("corte");
let cortarIntro = null;
async function cinematica() {
  await PORLUGAR.tapar(PORLUGAR.sala()); // la seño y los compañeros
  if (VISITA_CINE) return escenaInicial((p) => p, false, []);
  let cortada = false, soltar; const salida = new Promise((r) => (soltar = r)), relojes = [];
  cortarIntro = () => { cortarIntro = null; cortada = true; soltar(); if (dlg.abierto) { dlg.cola.length = 0; sigLinea(); } };
  // cada espera de la escena se suelta cuando se toca Saltar
  const paso = (p) => { const q = Promise.race([p, salida]).then((v) => { if (cortada) throw CORTE; return v; }); q.catch(() => {}); return q; };
  try { await escenaInicial(paso, true, relojes); }
  catch (e) { if (e !== CORTE) console.error("Comienzo", e); terminarIntro(); }
  finally { cortarIntro = null; relojes.forEach(clearInterval); }
}
// deja todo como al final de la escena, se haya visto entera o no
function terminarIntro() {
  tweens.length = 0; ++viajeAhora; callar(); rotulo(""); dlg.alHablar = null;
  niebla.classList.remove("ver", "conhumo", "sindib"); document.body.classList.remove("trazando", "cine", "inicio-cine");
  fundido.style.transition = ""; fundido.style.opacity = 0; escenaMusica = "";
  crayon.visible = false; clase.dibujan = false; dib.hasta(1);
  for (const k in AMIGOS) { AMIGOS[k].userData.mano = 0; AMIGOS[k].userData.charla = false; }
  santino.visible = true; kira.rotation.set(0, 0, 0); lola.rotation.set(0, 0, 0); CHISPA.libre = false;
  animar("quieto", true, 0); apertura.salir();
  cine.activa = false; cine.lugar = "";
  entrarCueva();
}
async function escenaInicial(paso, corta, relojes) {
  const { tw, esperar, hablar, viaje, camara } = Object.fromEntries(Object.entries(PLANOS).map(([k, f]) => [k, (...a) => paso(f(...a))]));
  const cada = (fn, ms) => { const r = setInterval(fn, ms); relojes.push(r); return r; };
  const seg = (larga, breve) => corta ? breve : larga;
  // en la versión corta quedan solo algunas frases; el número original decide la cámara y la cara de cada una
  let cuales = [], van = 0;
  const elegir = (lineas, breve, desde = 0) => { const n = corta ? breve : lineas.map((_, i) => i); cuales = n.map((i) => i + desde); van = 0; return hablar(n.map((i) => lineas[i])); };
  if (corta) apertura.automatico();
  document.body.classList.add("inicio-cine");
  apertura.seccion(1,"La noticia");
  cine.activa = true; cine.lugar = "sala"; document.body.classList.add("cine"); escenaMusica = "salita";
  fundido.style.transition = "none"; fundido.style.opacity = 1;
  if(acciones.salita)animar("salita",true,.15);
  santino.position.set(SAL.x - 0.45, SAL.y - 0.009, SAL.z + 1.62); santino.rotation.set(0, Math.PI, 0);
  kira.visible = lola.visible = false;
  dib.limpiar(); clase.dibujan = false;
  const desdeCueva=VISITA_CINE&&new URLSearchParams(location.search).get("cine")==="despertar";
  if(!desdeCueva){
    toma(SAL, [-3.62, 2.58, 3.28], [.35,.94,-.54]);
    await esperar(150);
    fundido.style.transition = ""; fundido.style.opacity = 0;
    rotulo("Salita de 5 · El último mes del jardín");
    await camara(SAL,[-3.62,2.58,3.28],[-1.32,1.61,3.04],[.35,.94,-.54],[1.08,1.1,-1.92],seg(4.2,2.6),.25);
    rotulo("");
    // --- la seño da la noticia ---
    let charla=false;
    dlg.alHablar=q=>apertura.aula(q,cuales[van++],charla);
    await elegir([
      ["Seño", "¡Chicos, chicos! Vengan a la ronda, que les tengo que contar algo re importante."],
      ["Seño", "Este es nuestro último mes en el jardín. ¡El año que viene arrancan primer grado!"],
      ["Todos", "¡Uaaa! ¡La primaria!"],
      ["Ramiro", "Seño, ¿en la primaria hay recreo? ¿Y se puede jugar a la pelota?"],
      ["Seño", "¡Obvio, Ramiro! Hay recreo, y además van a aprender a leer y a contar un montón."],
      ["Santino 💭", "La primaria... suena re lindo. Pero me hace cosquillitas en la panza."],
      ["Martina", "Seño, ¿vamos a seguir siendo amigos todos?"],
      ["Seño", "¡Siempre! Y encima van a tener amigos nuevos. A ver, saquen los crayones y dibujen lo que más les guste."],
    ], [1, 2]);
    // --- la clase sigue: todos dibujan ---
    for (const k in AMIGOS) AMIGOS[k].userData.mano = 0;
    clase.dibujan = true;
    apertura.seccion(2,"El secreto");
    toma(SAL, [3.6, 1.7, 2.6], [-0.3, 0.6, 0.9]);
    let rayas = cada(() => sonido.raya(), 185);
    await viaje(SAL, [1.2, 1.25, 2.9], [-0.4, 0.65, 1.3], seg(3.6, 1.8));
    // --- Santino le pregunta a Martina, que le cuenta de las Tierras de Primaria ---
    clearInterval(rayas); charla = true; AMIGOS.Martina.userData.charla = true;
    tw(0.8, (k) => { AMIGOS.Martina.rotation.y = Math.PI - (Math.PI - 1.2) * suave(k); santino.rotation.y = Math.PI + 1.15 * suave(k); });
    await elegir([
      ["Santino", "Marti... ¿a vos no te dan nervios la primaria?"],
      ["Martina", "¡Un poquito! Pero mi papá me contó un secreto: la primaria es como un mundo gigante."],
      ["Martina", "Se llama las Tierras de Primaria. ¡Tiene un bosque lleno de letras!"],
      ["Martina", "...montañas de números, un valle para el recreo ¡y una torre altísima con un timbre!"],
      ["Santino", "¿Y hay monstruos?"],
      ["Martina", "Nada más unos borrones traviesos. ¡Pero con amigos no dan nada de miedo!"],
    ], [0, 1, 2]);
    tw(0.8, (k) => { AMIGOS.Martina.rotation.y = 1.2 + (Math.PI - 1.2) * suave(k); santino.rotation.y = Math.PI + 1.15 * (1 - suave(k)); });
    charla=false; AMIGOS.Martina.userData.charla = false;
    // --- Santino se lo imagina ---
    await elegir([
      ["Santino 💭", "Un bosque de letras, montañas de números, una torre con timbre..."],
      ["Santino 💭", "¡Ya sé lo que voy a dibujar!"],
    ], [1], 6);
    dlg.alHablar = null;
    apertura.seccion(3,"El dibujo");
    rayas=cada(()=>sonido.raya(),165);
    // --- el dibujo aparece raya por raya ---
    // Vista desde los ojos del dibujante. El flequillo no debe cruzar el plano.
    santino.visible=false;document.body.classList.add("trazando");
    camara(SAL,[HOJA.x-.06,1.35,HOJA.z+.21],[HOJA.x,1.117,HOJA.z+.028],
      [HOJA.x,.594,HOJA.z+.008],[HOJA.x,.594,HOJA.z+.01],seg(9.8,6.8),.03);
    crayon.visible = true;
    const frases = corta ? [[0.02, "Lomas verdes y un camino largo..."], [0.3, "...la torre con el timbre..."], [0.55, "...Kira, Lola y yo..."], [0.78, "¿Y esa nube de borrones?"]] : [[0.02, "Lomas verdes y un camino largo..."], [0.28, "...la torre con el timbre..."], [0.56, "...las letras y las montañas de números..."], [0.74, "...Kira, Lola y yo..."], [0.9, "¿Y esa nube de borrones?"]];
    await tw(seg(10, 7), (k) => {
      apertura.trazo(k);
      const [cx, cy,color] = dib.hasta(k);
      crayon.userData.cera.color.set(color);
      crayon.rotation.set(.48+.08*Math.cos(k*71),.18*Math.sin(k*53),-.66+.12*Math.sin(k*59));
      crayon.position.set(HOJA.x + (cx / 1024 - 0.5) * HOJA.w, 0.596, HOJA.z + (cy / 720 - 0.5) * HOJA.h);
      if (frases.length && k >= frases[0][0]) { const f = frases.shift()[1]; rotulo(f); voz(f, 1.9, 1); }
    });
    dib.hasta(1); clearInterval(rayas); crayon.visible = false;
    await esperar(seg(900, 500));
    // --- neblina de imaginacion: el dibujo llena la pantalla y Santino despierta en una cueva ---
    rotulo("");
    niebla.classList.add("ver"); sonido.magia();
    await esperar(seg(1550, 1100));
    niebla.classList.add("conhumo");
    await esperar(1800);
    niebla.classList.add("sindib");
  }else{
    niebla.classList.add("ver","conhumo","sindib");
    fundido.style.transition="";fundido.style.opacity=0;
  }
  document.body.classList.remove("trazando");
  santino.visible=true;
  apertura.seccion(4,"El despertar");
  cine.lugar = "cueva"; clase.dibujan = false; enCueva = true; escenaMusica = "";
  const X = CUE.x, Z = CUE.z, Y = CUE.y;
  // Santino aparece acostado en el piso de la cueva, de costado a la camara
  santino.position.set(X, Y, Z + 3); santino.rotation.set(0, Math.PI / 2, 0); animar("acostado", true, 0);
  kira.visible = lola.visible = true;
  kira.position.set(X + 3.2, Y, Z - 4); lola.position.set(X - 3, Y, Z - 3.4);
  toma(CUE, [-1.22,3.82,6.4],[0,.59,-5]);
  await esperar(500);
  niebla.classList.remove("conhumo");
  const baja = camara(CUE,[-1.22,3.82,6.4],[1.56,1.52,6],[0,.59,-5],[0,.25,3],seg(4.8,3.2),.35);
  await esperar(seg(2400, 1300));
  niebla.classList.remove("ver"); // primero se va la niebla entera; el dibujo no vuelve a asomar
  setTimeout(() => niebla.classList.remove("sindib"), 1400);
  await baja;
  // --- Kira y Lola lo despiertan: con el video, o con la escena de los lengüetazos si no se pudo ver ---
  const correr = (p, x1, z1, dur, paso) => {
    const x0 = p.position.x, z0 = p.position.z;
    p.rotation.set(0, Math.atan2(x1 - x0, z1 - z0), 0);
    return tw(dur, (k) => { const x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; p.position.set(x, Y + Math.abs(Math.sin(k * dur * paso)) * 0.08, z); });
  };
  let turnoCueva=0;
  const conVideo = await paso(VIDEO.historia("cueva", { tema: "salita", tapado: (visto) => { if (visto) yaParado(); } })) !== "falla";
  function yaParado() { // el video termina con los tres sentados: abajo quedan listos para seguir
    animar("quieto", true, 0);
    kira.position.set(X + 1.1, Y, Z + 2.2); lola.position.set(X - 1.0, Y, Z + 3.9);
    kira.rotation.set(0, -Math.PI / 2, 0); lola.rotation.set(0, Math.PI / 2, 0);
    toma(CUE, [2.2, 1.3, 4.9], [0, 0.85, 3]);
  }
  if (conVideo) { yaParado(); turnoCueva = 1; }
  else {
  sonido.guau();
  const llegadaLola=correr(lola, X - 1.15, Z + 2.78, seg(2.15, 1.6), 17);
  await correr(kira, X - 0.52, Z + 2.38, seg(1.9, 1.4), 13);
  await llegadaLola;
  kira.rotation.set(0, .59, 0); lola.rotation.set(0, 1.5, 0);
  toma(CUE, [1.02, 1.64, 1.26], [-.24, .29, 2.89]);
  viaje(CUE, [.85, 1.35, 1.39], [-.24, .28, 2.9], 3);
  rotulo("¡Slurp! ¡Slurp!");
  const lamidas = cada(() => sonido.lamida(), 330);
  await tw(seg(2.8, 1.9), (k) => {
    kira.rotation.x = 0.28 + Math.sin(k * 26) * 0.2;
    kira.position.z = Z + 2.38 + 0.07 * Math.abs(Math.sin(k * 26));
    lola.position.y = Y + Math.abs(Math.sin(k * 20)) * 0.09 * Math.sin(k*Math.PI);
  });
  clearInterval(lamidas); rotulo("");
  }
  dlg.alHablar=q=>{
    const i=turnoCueva<2?turnoCueva++:cuales[van++];
    apertura.dialogo(i,7);
    if(i===0) camara(CUE,[.85,1.35,1.39],[.76,1.24,1.55],[-.24,.17,2.9],[-.24,.19,2.9],4);
    if(i===1) camara(CUE,[1.95,1.04,3.84],[1.51,.95,3.73],[0,.745,3],[0,.78,3],5);
    if(i===2||i===4) camara(CUE,[.25,1.26,5.59],[.49,1.19,5.06],[.37,.88,3.04],[.39,.93,3.08],6);
    if(i===3) camara(CUE,[1.49,1.1,4.96],[1.36,1.04,4.92],[.29,.83,3],[.26,.87,3],4);
    if(i===6) camara(CUE,[2.55,1.47,5.12],[2.83,1.44,4.64],[.07,.54,3],[0,.53,3],5);
  };
  if (!conVideo) {
  await hablar([["Santino", "¡Ja, ja, ja! ¡Kira, pará! ¡Me hacés cosquillas!"]]);
  kira.rotation.x = 0;
  // --- se levanta de verdad (animacion de pararse) ---
  correr(kira, X + 1.1, Z + 2.2, .78, 13); correr(lola, X - 1.0, Z + 3.9, .56, 17);
  toma(CUE, [2.6, 1.2, 4.6], [0, 0.6, 3]);
  sonido.salto(); animar("levantarse", true, 0.15);
  const durLev = acciones.levantarse ? acciones.levantarse.getClip().duration : 1;
  viaje(CUE, [2.2, 1.3, 4.9], [0, 0.85, 3], durLev + 0.4);
  await esperar(durLev * 1000 - 150);
  animar("quieto", true, 0.25);
  kira.rotation.set(0, -Math.PI / 2, 0); lola.rotation.set(0, Math.PI / 2, 0);
  }
  await hablar([["Santino", "¿Eh? ¿Dónde estoy? Esta no es la salita... ¡es una cueva!"]]);
  // --- aparece Chispa, la estrellita de su dibujo ---
  P.chispa = true;
  const ch = CHISPA.g, desde = new THREE.Vector3(X + 3.5, Y + 3.8, Z - 4), hasta = new THREE.Vector3(X + 0.85, Y + 1.25, Z + 3.1);
  ch.visible = true; ch.position.copy(desde); CHISPA.libre = true;
  toma(CUE, [-0.6, 1.5, 6.6], [1.6, 2, -1]);
  sonido.magia();
  await tw(1.8, (k) => { ch.position.lerpVectors(desde, hasta, suave(k)); ch.position.y += Math.sin(k * Math.PI) * 1.2; ch.rotation.y = k * 12; if (Math.random() < 0.5) FX.gota(ch.position.x, ch.position.y, ch.position.z, 0, 0.3, 0, 0xfff07a, 0.07, 0.7, -0.3); });
  ch.rotation.y = -Math.PI / 2 + 0.5;
  toma(CUE, [0.5, 1.25, 5.4], [0.45, 1.05, 3.05]);
  CHISPA.libre = false;
  await elegir([
    ["Chispa", "¡Hola, Santino! ¡Soy Chispa, la estrellita de tu dibujo!"],
    ["Santino", "¿Mi dibujo? ¿Me metí adentro de mi dibujo?"],
    ["Chispa", "¡Sí! Estas son las Tierras de Primaria. Y yo te acompaño en toda la aventura, ¿dale?"],
    ["Chispa", "Si no sabés qué hacer, tocá mi botón y te doy una mano."],
    ["Santino", "¡Qué copado! Allá al fondo hay una luz. ¡Vamos, Kira! ¡Vamos, Lola!"],
  ], [0, 1, 2, 4], 2);
  dlg.alHablar=null;
  tw(1.1, (k) => (santino.rotation.y = Math.PI / 2 + Math.PI / 2 * suave(k)));
  correr(kira,X+.65,Z+3.82,1.14,12);correr(lola,X-.65,Z+3.88,.84,14);
  const giros=[kira.rotation.y,lola.rotation.y];
  tw(1.69,k=>{const u=suave(THREE.MathUtils.clamp((k-.67)/.33,0,1));
    kira.rotation.y=giros[0]+u*difAng(Math.PI,giros[0]);lola.rotation.y=giros[1]+u*difAng(Math.PI,giros[1]);});
  // Enlazar con la cámara de juego, ya orientada hacia el primer paso.
  const p=cine.pos.clone().sub(CUE).toArray(), m=cine.mira.clone().sub(CUE).toArray();
  await camara(CUE,p,[0,2.4,7],m,[0,1.05,3],seg(1.72,1.2),.18);
  apertura.salir();
  // --- empieza el juego, adentro de la cueva ---
  cine.activa = false; cine.lugar = ""; document.body.classList.remove("cine");
  document.body.classList.remove("inicio-cine");
  entrarCueva();
}
// saltar la escena: se pasa al juego en el momento (el cuento de "Ver cuento" sigue recargando)
alTocar(document.getElementById("saltar"), () => { if (LLEGADA.omitir() || !document.body.classList.contains("inicio-cine")) return; if(VISITA_CINE){location.replace("?cine=tutorial");return;} cortarIntro?.(); });

// ---------- la cueva del comienzo: aca se aprende a moverse, saltar, empujar y llamar a las perras ----------
const CZ = { tronco: -5, muro1: -11, muro2: -18, muro3: -24, fin: -29 };
const cueva = { paso: 0, pistaEn: 0, rects: [], cajaZ: CZ.muro1, pesadoZ: CZ.muro2, kiraEmpujo: false, rejaAbierta: false, saliendo: false, tope: 0,
  caja: null, pesado: null, reja: null };
const PISTAS_CUEVA = [
  "Mové la palanca para caminar. ¡Andá para la luz!",
  "¡Uy, un tronco en el medio! Tocá el botón azul para saltar.",
  "Una caja de crayones. Caminá contra la caja y empujala.",
  "Esta piedra pesa un montón. ¡Pero Kira es re fuerte! Tocá el botón de Kira.",
  "Las rejas están cerradas. Lola es chiquitita y pasa por el túnel. Tocá el botón de Lola.",
  "¡Se abrió! Dale, salí por la luz.",
];
document.head.insertAdjacentHTML("beforeend", `<style>
  .titila { animation: titila .55s infinite alternate; }
  @keyframes titila { to { transform: scale(1.22); box-shadow: 0 0 0 7px rgba(255,226,74,.85), 0 4px 0 rgba(0,0,0,.3); } }
</style>`);
{
  const g = new THREE.Group(); g.position.copy(CUE); scene.add(g);
  const az = mulberry32(5), A = (a, b) => a + (b - a) * az();
  const roca = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(color)); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
  function ayudaPerrita(nombre,tam) {
    const t=new THREE.TextureLoader().load("hud/ret_"+nombre+".webp");
    t.colorSpace=THREE.SRGBColorSpace;
    const o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,fog:false}));
    o.scale.setScalar(tam);cueva[nombre+"Retrato"]=o;
    return o;
  }
  const PARED = 0x5b5273;
  roca(12, 0.4, 40, 0xa79bbd, 0, -0.2, -11);                         // piso
  roca(12, 0.4, 40, 0x3c3552, 0, 7.2, -11);                          // techo
  roca(0.6, 7.6, 40, PARED, -5.8, 3.5, -11); roca(0.6, 7.6, 40, PARED, 5.8, 3.5, -11);
  roca(12, 7.6, 0.6, PARED, 0, 3.5, 7.3);
  // el fondo, con la salida llena de luz
  roca(4.2, 7.6, 0.8, PARED, -3.7, 3.5, CZ.fin); roca(4.2, 7.6, 0.8, PARED, 3.7, 3.5, CZ.fin); roca(3.4, 4.2, 0.8, PARED, 0, 5.3, CZ.fin);
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.4), new THREE.MeshBasicMaterial({ color: 0xfffbe0, fog: false })); luz.position.set(0, 1.6, CZ.fin - 0.6); g.add(luz);
  const rayo = new THREE.Mesh(new THREE.ConeGeometry(3.2, 9, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff6c0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  rayo.rotation.x = -Math.PI / 2; rayo.position.set(0, 1.5, CZ.fin + 4.4); g.add(rayo);
  // piedras en las paredes, estalactitas y cristales
  const gris = [0x6a6088, 0x4f4768, 0x7b7199], geoP = new THREE.SphereGeometry(1, 10, 8);
  for (let i = 0; i < 80; i++) {
    const m = new THREE.Mesh(geoP, toon(gris[i % 3]));
    m.position.set((i % 2 ? 1 : -1) * A(5.2, 5.7), A(0, 6.8), A(-29, 7)); m.scale.set(A(0.5, 1.1), A(0.6, 1.6), A(0.8, 2)); g.add(m);
  }
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(A(0.2, 0.5), A(0.8, 2.2), 7), toon(gris[i % 3])); m.rotation.x = Math.PI; m.position.set(A(-5, 5), 6.4, A(-28, 6)); g.add(m); }
  const brillos = [0x7fe8ff, 0xff9de0, 0xfff07a, 0xa6ff9d];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(A(0.12, 0.26), A(0.5, 1.2), 5), new THREE.MeshBasicMaterial({ color: brillos[i % 4] }));
    m.position.set((i % 2 ? 1 : -1) * A(4.3, 5.1), 0.3, A(-28, 6)); m.rotation.set(A(-0.3, 0.3), 0, A(-0.3, 0.3)); g.add(m);
  }
  // dibujos de crayon en las paredes
  const garabato = (tipo, color) => {
    const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
    x.strokeStyle = color; x.lineWidth = 16; x.lineCap = x.lineJoin = "round"; x.beginPath();
    if (tipo === 0) { x.moveTo(30, 128); x.lineTo(220, 128); x.moveTo(150, 60); x.lineTo(222, 128); x.lineTo(150, 196); }
    else if (tipo === 1) for (let i = 0; i <= 5; i++) { const a = i * 2.513 - 1.57; x[i ? "lineTo" : "moveTo"](128 + Math.cos(a) * 95, 128 + Math.sin(a) * 95); }
    else if (tipo === 2) { x.arc(128, 128, 56, 0, 7); for (let i = 0; i < 8; i++) { const a = i * 0.785; x.moveTo(128 + Math.cos(a) * 76, 128 + Math.sin(a) * 76); x.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108); } }
    else for (let i = 0; i < 60; i++) { const a = i * 0.35, r = 8 + i * 1.6; x[i ? "lineTo" : "moveTo"](128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
    x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
  };
  const cols = ["#ffe14a", "#7fe8ff", "#ff9de0", "#a6ff9d", "#ffffff"];
  for (let i = 0; i < 16; i++) {
    const lado = i % 2 ? 1 : -1, tipo = i % 4 === 0 ? 0 : 1 + (i % 3);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), garabato(tipo, cols[i % 5]));
    m.position.set(lado * 5.05, A(1.6, 4.2), 5 - i * 2.1); m.rotation.y = -lado * Math.PI / 2;
    if (tipo === 0 && lado === 1) m.rotation.z = Math.PI; g.add(m);
  }
  // 1) tronco para saltar
  part(g, new THREE.CylinderGeometry(0.3, 0.3, 11.2, 16), toon(0xffffff,{map:corteza()}), [0, 0.3, CZ.tronco], { r: [0, 0, Math.PI / 2] });
  const ladrillos = paredCueva();
  const piedraTallada = toon(0xf8efff,{map:ladrillos});
  // muritos bajos con un paso en el medio
  for (const z of [CZ.muro1, CZ.muro2, CZ.muro3]) for (const s of [-1, 1]) {
    part(g, new THREE.BoxGeometry(4.4, 1.6, 1), piedraTallada, [s * 3.3, 0.8, z]);
    part(g,new THREE.BoxGeometry(4.45,.15,1.08),0x9e90b5,[s*3.3,1.58,z],{outline:false});
    cueva.rects.push({ x0: s < 0 ? -5.6 : 1.1, x1: s < 0 ? -1.1 : 5.6, z0: z - 0.5, z1: z + 0.5 });
  }
  // 2) caja de crayones que se empuja
  cueva.caja = new THREE.Group();
  part(cueva.caja, new THREE.BoxGeometry(2, 1.3, 1.4), 0xf4c430, [0, 0.65, 0]);
  part(cueva.caja, new THREE.BoxGeometry(2.02, 0.3, 1.42), 0xe8553f, [0, 0.75, 0], { outline: false });
  [0xe8553f, 0x4a9fe0, 0x58b85c, 0xb06fd8, 0xf08a3c].forEach((c, i) => part(cueva.caja, new THREE.ConeGeometry(0.15, 0.4, 8), c, [-0.72 + i * 0.36, 1.5, 0], { outline: false }));
  const rotuloCaja = pintura(384,192,9,(c,r,oval)=>{
    c.fillStyle="#ffcc43"; c.fillRect(0,0,384,192);
    for(let i=0;i<7;i++) {
      c.fillStyle=["#d64643","#ec7034","#f1aa26","#52ad7e","#448be4","#7651bf","#df648b"][i];
      c.fillRect(i*55,0,56,192);
    }
    c.fillStyle="#fff0c1"; c.beginPath(); c.roundRect(12,33,360,124,26); c.fill();
    c.fillStyle="#623034"; c.font="900 54px Trebuchet MS,Arial"; c.textAlign="center"; c.fillText("CRAYONES",192,115);
  });
  part(cueva.caja,new THREE.PlaneGeometry(1.92,.96),new THREE.MeshBasicMaterial({map:rotuloCaja}),[0,.68,.72],{outline:false});
  cueva.caja.position.z = CZ.muro1; g.add(cueva.caja);
  // 3) piedra pesada: solo Kira la mueve
  cueva.pesado = new THREE.Group();
  part(cueva.pesado, new THREE.BoxGeometry(2, 1.7, 1.5), 0x6d6d7a, [0, 0.85, 0]);
  part(cueva.pesado, new THREE.BoxGeometry(2.04, 0.12, 1.54), 0x55555f, [0, 1.2, 0], { outline: false });
  const pk = ayudaPerrita("kira",.84); pk.position.y = 2.5; cueva.pesado.add(pk);
  cueva.pesado.position.z = CZ.muro2; g.add(cueva.pesado);
  // 4) rejas, tunel para Lola y boton
  cueva.reja = new THREE.Group();
  for (let i = 0; i < 6; i++) part(cueva.reja, new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8), 0x444a58, [-0.9 + i * 0.36, 0.9, 0], { outline: false });
  part(cueva.reja, new THREE.BoxGeometry(2.2, 0.12, 0.14), 0x444a58, [0, 1.76, 0], { outline: false });
  cueva.reja.position.set(0, 0, CZ.muro3); g.add(cueva.reja);
  for (const dz of [0.52, -0.52]) { const t = new THREE.Mesh(new THREE.CircleGeometry(0.42, 20, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x17131f, side: THREE.DoubleSide })); t.position.set(3.6, 0, CZ.muro3 + dz); g.add(t); }
  const pl = ayudaPerrita("lola",.83); pl.position.set(3.6, 2.3, CZ.muro3); g.add(pl);
  cueva.boton = part(g, new THREE.CylinderGeometry(0.45, 0.5, 0.16, 20), 0xe8382f, [3.6, 0.08, -26.2]);
}
function pistaCueva() {
  decir(cueva.paso === 3 && cueva.kiraEmpujo ? "¡Seguí hacia la luz!" : PISTAS_CUEVA[cueva.paso]);
}
// camino de una perra adentro de la cueva: pasa por los huecos de los muritos y rodea la caja
function rutaCueva(p, xFin, zFin) {
  const r = [], z = p.z - CUE.z, lado = (p.x - CUE.x) >= 0 ? 1 : -1;
  if (z > CZ.muro1 - 0.3 && zFin < CZ.muro1) r.push([CUE.x, CUE.z + CZ.muro1 + 1.2], [CUE.x, CUE.z + CZ.muro1 - 0.9]);
  if (!cueva.cajaLista && z > cueva.cajaZ - 1 && zFin < cueva.cajaZ && cueva.cajaZ < CZ.muro1 - 0.5) r.push([CUE.x + lado * 1.7, Math.min(CUE.z + CZ.muro1 - 0.9, CUE.z + cueva.cajaZ + 0.9)], [CUE.x + lado * 1.7, CUE.z + cueva.cajaZ - 1]);
  if (z > CZ.muro2 - 0.3 && zFin < CZ.muro2) r.push([CUE.x, CUE.z + CZ.muro2 + 1.2], [CUE.x, CUE.z + CZ.muro2 - 1.2]);
  return r;
}
function entrarCueva() {
  enCueva = true;
  colocarEnCueva();
  kira.visible = lola.visible = true;
  santino.rotation.set(0, J.rumbo, 0);
  cam.yaw = 0; cam.pitch = 0.26;
  camera.position.set(J.x, CUE.y + 2.4, J.z + 4);
  P.chispa = true;
  pintarEstrellas();
  const inicio = cueva.paso;
  setTimeout(() => { if (enCueva && cueva.paso === inicio) pistaCueva(); }, 700);
}
function cuevaKira() {
  sonido.guau(); PK.gesto = 0.6;
  const z = J.z - CUE.z;
  if (cueva.kiraEmpujo || z > CZ.muro1 || z < CZ.muro2) { decir("¡Guau! Kira mueve la colita."); return; }
  cueva.kiraEmpujo = true;
  decir("💭 ¡Dale, Kira! ¡Empujá!");
  const ruta = [...rutaCueva(PK, 0, CZ.muro2 + 1.5), [CUE.x, CUE.z + CZ.muro2 + 1.5]];
  mandar(PK, ruta, (i) => {
    if (i !== ruta.length - 1) return;
    PK.tarea.espera = 2.7; PK.tarea.sinCavar = true; PK.rumbo = Math.PI;
    tw(2.5, (k) => { cueva.pesadoZ = CZ.muro2 - 3.6 * suave(k); PK.z = CUE.z + cueva.pesadoZ + 1.5; PK.gesto = 0.2; if (Math.random() < 0.25) sonido.raya(); });
  }, () => { sonido.fiesta(); tw(0.9, (k) => (cueva.pesadoY = -1.62 * suave(k))).then(() => { cueva.hundido = true; cueva.pesado.visible = false; gesticular("festejo",.9); if (enCueva && !cueva.saliendo) guardarPaso(); }); pintarEstrellas(); decir("💭 ¡Bien ahí, Kira! ¡Corriste la piedra!"); });
}
function cuevaLola() {
  sonido.guau(); PL.gesto = 0.6;
  const z = J.z - CUE.z;
  if (cueva.rejaAbierta || z > CZ.muro2) { decir("¡Guau, guau! Lola mueve la colita."); return; }
  decir("💭 ¡Dale, Lola! ¡Pasá por el túnel!");
  const ruta = [...rutaCueva(PL, 3.6, CZ.muro3 + 1.3), [CUE.x + 3.6, CUE.z + CZ.muro3 + 1.3], [CUE.x + 3.6, CUE.z - 26.2]];
  mandar(PL, ruta, (i) => {
    if (i !== ruta.length - 1) return;
    cueva.rejaAbierta = true; cueva.boton.position.y = 0.01; sonido.fiesta();
    tw(0.9, (k) => (cueva.reja.position.y = -1.9 * suave(k)));
  }, null);
}
// las perras en la cueva: si hay un murito entre ellas y Santino, van por el hueco
function pasoCueva(x, z, tx, tz) {
  const zk = z - CUE.z, zt = tz - CUE.z, xk = x - CUE.x;
  const muros = [[CZ.muro1, 0], [CZ.muro2, 0], [CZ.muro3, 0]].sort((a, b) => Math.abs(a[0] - zk) - Math.abs(b[0] - zk));
  for (const [wz, gx] of muros) {
    if ((zk - wz) * (zt - wz) >= 0) continue;
    const lado = Math.sign(zk - wz);
    return Math.abs(xk - gx) < 0.45 || Math.abs(zk - wz) < 0.7 ? [CUE.x + gx, CUE.z + wz - lado * 1.3] : [CUE.x + gx, CUE.z + wz + lado * 1.3];
  }
  return null;
}
function fueraCueva(nx, nz) {
  let x = nx - CUE.x, z = nz - CUE.z;
  const rects = cueva.cajaLista ? cueva.rects.slice() : cueva.rects.concat([{ x0: -1, x1: 1, z0: cueva.cajaZ - 0.7, z1: cueva.cajaZ + 0.7 }]);
  if (!cueva.hundido && !cueva.kiraEmpujo) rects.push({ x0: -1, x1: 1, z0: cueva.pesadoZ - 0.75, z1: cueva.pesadoZ + 0.75 });
  for (const r of rects) {
    const px = Math.min(r.x1, Math.max(r.x0, x)), pz = Math.min(r.z1, Math.max(r.z0, z)), dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
    if (d >= 0.3) continue;
    if (d > 0.0001) { x = px + dx / d * 0.3; z = pz + dz / d * 0.3; } else if (z - r.z0 < r.z1 - z) z = r.z0 - 0.3; else z = r.z1 + 0.3;
  }
  return [CUE.x + Math.min(4.9, Math.max(-4.9, x)), CUE.z + Math.min(6.4, z)];
}
// Santino dentro de la cueva: paredes, tronco, caja que se empuja y piedra pesada
function moverEnCueva(nx, nz, vz, dt) {
  let x = nx - CUE.x, z = nz - CUE.z;
  const contra = (cz, medio) => Math.abs(x) < 1.25 && z > cz + medio && z < cz + medio + 0.5;
  cueva.empuja = Math.max(0, (cueva.empuja || 0) - dt);
  if (vz < -0.3 && ((!cueva.cajaLista && contra(cueva.cajaZ, 0.7)) || (contra(cueva.pesadoZ, 0.75) && !cueva.kiraEmpujo))) cueva.empuja = 0.15;
  if (!cueva.cajaLista && vz < -0.3 && contra(cueva.cajaZ, 0.7) && cueva.cajaZ > CZ.muro1 - 3.2) {
    cueva.cajaZ = Math.max(CZ.muro1 - 3.2, cueva.cajaZ + vz * dt * 0.6);
    if (Math.random() < 0.2) sonido.raya();
  }
  if (vz < -0.3 && contra(cueva.pesadoZ, 0.75) && !cueva.kiraEmpujo) cueva.tope += dt;
  const rects = cueva.rects.slice();
  if (!cueva.cajaLista) rects.push({ x0: -1, x1: 1, z0: cueva.cajaZ - 0.7, z1: cueva.cajaZ + 0.7 }); if (!cueva.hundido) rects.push({ x0: -1, x1: 1, z0: cueva.pesadoZ - 0.75, z1: cueva.pesadoZ + 0.75 });
  if (!cueva.rejaAbierta) rects.push({ x0: -1.1, x1: 1.1, z0: CZ.muro3 - 0.25, z1: CZ.muro3 + 0.25 });
  if (J.alto < 0.38) rects.push({ x0: -5.6, x1: 5.6, z0: CZ.tronco - 0.14, z1: CZ.tronco + 0.14 });
  for (const r of rects) {
    const px = Math.min(r.x1, Math.max(r.x0, x)), pz = Math.min(r.z1, Math.max(r.z0, z));
    const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
    if (d >= 0.35) continue;
    if (d > 0.0001) { x = px + dx / d * 0.35; z = pz + dz / d * 0.35; }
    else if (z - r.z0 < r.z1 - z) z = r.z0 - 0.35; else z = r.z1 + 0.35;
  }
  x = Math.min(4.9, Math.max(-4.9, x)); z = Math.min(6.4, z);
  if (z < CZ.fin + 0.9) { if (J.z - CUE.z >= CZ.fin + 0.9 && Math.abs(x) > 1.3) z = CZ.fin + 0.9; else x = Math.min(1.3, Math.max(-1.3, x)); }
  return [x + CUE.x, z + CUE.z];
}
function actualizarCueva(dt) {
  const z = J.z - CUE.z;
  cueva.caja.position.set(0, 0, cueva.cajaZ); cueva.pesado.position.set(0, cueva.pesadoY || 0, cueva.pesadoZ);
  const paso = cueva.rejaAbierta ? 5 : z < CZ.muro2 - 0.8 ? 4 : z < CZ.muro1 - 0.8 ? 3 : z < CZ.tronco - 0.6 ? 2 : z < 0.5 ? 1 : 0;
  if (paso > cueva.paso) { cueva.paso = paso; if (paso >= 3) despejarCaja(); if (paso === 5) gesticular("festejo",1.1); guardarPaso(); sonido.estrella(); pintarEstrellas(); if (!(paso === 3 && cueva.kiraEmpujo) && !(paso === 4 && cueva.rejaAbierta)) pistaCueva(); }
  // si empuja la piedra pesada sin llamar a Kira, Chispa se lo recuerda una sola vez
  if (cueva.tope > 0.5 && cueva.paso === 3 && !cueva.topeDicho) { cueva.topeDicho = true; decir("¡Es re pesada! Tocá el botón de Kira.", 1.6, true); }
  document.getElementById("b-salto").classList.toggle("titila", cueva.paso === 1);
  elKira.classList.toggle("titila", cueva.paso === 3 && !cueva.kiraEmpujo);
  elLola.classList.toggle("titila", cueva.paso === 4);
  cueva.kiraRetrato.visible=!cueva.kiraEmpujo;
  cueva.lolaRetrato.visible=!cueva.rejaAbierta;
  if (z < CZ.fin - 0.3 && !cueva.saliendo) salirCueva();
}
function salirCueva() { return LLEGADA.pradera(); }
// la boca de la cueva, vista desde afuera
{
  const g = new THREE.Group(), x = 0, z = 16;
  [[0, 2.2, 0, 5.2, 4.2, 4.4], [-3.6, 1.2, 0.6, 3, 2.6, 3], [3.8, 1.4, 0.4, 3.2, 3, 3.2], [-1.8, 4.6, 0.8, 2.6, 2, 2.6], [2, 4.4, 1, 2.4, 2.2, 2.6]]
    .forEach(([px, py, pz, sx, sy, sz], i) => {
      const m = new THREE.Mesh(KIT.piedras[i % 3], matPiedra);
      m.position.set(px, py, pz); m.scale.set(sx * .92, sy * .92, sz * .92);
      m.rotation.y = i * 1.3;
      // El relieve irregular de la roca debe quedar detrás del plano de la entrada.
      const frente = new THREE.Box3().setFromObject(m, true).min.z;
      m.position.z += Math.max(0, -4.55 - frente);
      m.castShadow = true; m.add(new THREE.Mesh(m.geometry, KIT.bordePiedra)); g.add(m);
    });
  const boca = new THREE.Mesh(new THREE.CircleGeometry(1.9, 24, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x1c1826 }));
  boca.position.set(0, 0, -4.1); boca.rotation.y = Math.PI; boca.scale.y = 1.25; g.add(boca);
  g.position.set(x, hT(x, z) - 0.3, z); scene.add(g);
  colisiones.push({ x, z, r: 4.6 });
}

