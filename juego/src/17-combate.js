// ---------- combate: combo, golpe cargado, rodar, enemigos con vida y clases, y las perras que pelean ----------
Object.assign(J, { doble: false, planea: false, rueda: 0, combo: 0, comboT: 0, cola: false, carga: 0, cargaLista: false, giro: 0, durAtq: 0.6 });
Object.assign(PK, { nombre: "Kira", vida: 3, cd: 0, muerde: 0, golpe: 0, cansada: 0, ritmo: 1.1, presa: null, embiste: null });
Object.assign(PL, { nombre: "Lola", vida: 3, cd: 0, muerde: 0, golpe: 0, cansada: 0, ritmo: 1.7, presa: null, embiste: null });
document.head.insertAdjacentHTML("beforeend", `<style>
  #perras div { position: relative; }
  #perras div::after { content: attr(data-v); position: absolute; left: -4px; right: -4px; bottom: -15px; font-size: 11px; line-height: 1; text-align: center; color: #f0443a; text-shadow: 0 0 2px #fff, 0 0 2px #fff; letter-spacing: -1px; }
  #perras div.apagado { filter: grayscale(1); opacity: .5; }
  #b-escudo { display: grid !important; }
  #b-escudo:active { transform: scale(.9); }
  body.cine #b-escudo { visibility: hidden; }
</style>`);
document.getElementById("b-escudo").textContent = "💨";
function pintarPerras() {
  for (const [k, el] of [[PK, elKira], [PL, elLola]]) el.dataset.v = P.espada ? "♥".repeat(Math.max(0, k.vida)) + "♡".repeat(3 - Math.max(0, k.vida)) : "";
}
const DUR_GOLPE = [0.4, 0.4, 0.62];
function empezarGolpe() {
  J.combo = J.comboT > 0 ? (J.combo + 1) % 3 : 0;
  J.durAtq = DUR_GOLPE[J.combo]; J.ataque = J.durAtq; J.pego = false; J.cola = false;
  sonido.espada(); FX.tajo();
  if (J.combo === 2) { J.ex += Math.sin(J.rumbo) * 5; J.ez += Math.cos(J.rumbo) * 5; }
  const g = "golpe" + (J.combo + 1);
  if (acciones[g]) { aTiempo(g, J.durAtq + 0.12); animar(g, true, 0.08); }
  else if (acciones.espada) { acciones.espada.reset(); acciones.espada.timeScale = 0.6 / J.durAtq; }
}
// un golpe a un borron. "fuerte" rompe corazas: tercer golpe del combo, golpe cargado o embestida de Kira
function golpear(b, dano, fuerte, dePerra) {
  const y = suelo(b.x, b.z) + 0.5 * b.s;
  if (b.coraza) {
    if (!fuerte) {
      b.dolor = 0.12; bip(950, 0.07, "square", 0.09); bip(1400, 0.05, "square", 0.05, 0.03); FX.impacto(b.x, y, b.z);
      if (!dePerra) {
        J.ex = -Math.sin(J.rumbo) * 5; J.ez = -Math.cos(J.rumbo) * 5;
        if (!P.avisoCoraza) { P.avisoCoraza = true; guardar(); decir("¡Tiene coraza! Rompela con el tercer golpe, con el golpe cargado o con Kira."); }
      }
      return;
    }
    b.coraza = false; if (b.casco) b.casco.visible = false;
    bip(300, 0.22, "sawtooth", 0.12, 0, 120); puf(b.x, y + 0.5, b.z, 0xaab3c4, 8, 1.2);
  }
  b.golpes -= dano;
  if (b.golpes <= 0) { b.muere = 0.45; sonido.puf(); FX.estallido(b.x, y, b.z, b.s); return; }
  b.dolor = 0.35; sonido.golpe(); FX.impacto(b.x, y, b.z);
  const ox = dePerra ? dePerra.x : J.x, oz = dePerra ? dePerra.z : J.z, d = Math.hypot(b.x - ox, b.z - oz) || 1, e = fuerte ? 2.4 : 1.4;
  b.x += (b.x - ox) / d * e; b.z += (b.z - oz) / d * e;
}
function cortarArbusto(a) {
  a.vuelve = 40; a.crece = 0; a.g.visible = false; sonido.puf();
  FX.hojas(a.x, suelo(a.x, a.z) + 0.5, a.z);
  tirar("moneda", a.x, a.z); if (Math.random() < 0.35) tirar("moneda", a.x, a.z);
  if (J.vidas < J.maxVidas && Math.random() < 0.3) tirar("corazon", a.x, a.z);
}
function giroCargado() {
  const y = suelo(J.x, J.z) + J.alto;
  J.giro = 0.45; J.energia = Math.max(0, J.energia - 0.2); J.ataque = 0; J.cola = false;
  sonido.espada(); bip(660, 0.3, "triangle", 0.12, 0, 1320);
  FX.anillo(J.x, y + 0.5, J.z, 0xffe14a, 3.8, 0.4); FX.anillo(J.x, y + 0.6, J.z, 0xffffff, 2.6, 0.3); FX.sacudir(0.25); FX.frenar(0.06);
  for (const b of borrones) if (!b.dormido && b.muere === 0 && Math.hypot(b.x - J.x, b.z - J.z) < 3.3 + b.s * 0.4) golpear(b, P.crayon ? 4 : 3, true);
  for (const a of arbustos) if (a.vuelve <= 0 && Math.hypot(a.x - J.x, a.z - J.z) < 3.2) cortarArbusto(a);
  JEFE.espadazo(3.3, P.crayon ? 3 : 2, true, true);
  const sec = secretoCerca("giro", 4.2); if (sec) abrirSecreto(sec);
}
// Santino recibe un golpe. Rodando no lo tocan. Sin corazones no pierde: las perras lo reaniman, pero deja monedas
function herir(dx, dz, d) {
  if (J.inmune > 0 || J.rueda > 0) return false;
  if (J.medio && J.medioEn !== J.vidas) J.medio = false;
  if (dificultad() === 0 && !J.medio) { J.medio = true; J.medioEn = J.vidas; J.inmune = 1.8; J.ex = dx / d * 8; J.ez = dz / d * 8; sonido.ay(); FX.dolor(); pintarVidas(); return true; } // en fácil cada golpe saca medio corazón
  J.medio = false;
  J.inmune = dificultad() === 2 ? 1.1 : 1.6; J.ex = dx / d * 9; J.ez = dz / d * 9; sonido.ay(); FX.dolor();
  J.vidas--; J.carga = 0; J.cargaLista = false;
  if (J.vidas <= 0) {
    const pierde = Math.min(5, P.monedas); P.monedas -= pierde; J.vidas = Math.max(3, J.maxVidas - 2); J.inmune = 3.5; guardar();
    decir(pierde ? `¡Kira y Lola te dan besitos! Se te cayeron ${pierde} monedas. ¡A seguir!` : "¡Kira y Lola te dan besitos! ¡A seguir!"); pintarEstrellas();
  } else if (!P.avisoRodar) { P.avisoRodar = true; guardar(); decir("¡Ay! Con el botón amarillo rodás y esquivás los golpes."); }
  pintarVidas(); return true;
}

// --- clases de borrones: se reparten entre los que ya estaban en el mundo
const tintes = {};
function tenir(b, clave, col) {
  b.g.traverse((o) => { if (o.isMesh && o.userData.cuerpo) { if (!tintes[clave]) { tintes[clave] = o.material.clone(); tintes[clave].color = col; } o.material = tintes[clave]; } });
}
const matBarra = [new THREE.MeshBasicMaterial({ color: 0x241c3a, depthTest: false, transparent: true }), new THREE.MeshBasicMaterial({ color: 0x7dff6a, depthTest: false, transparent: true })];
const geoBarra = new THREE.PlaneGeometry(1, 1);
function prepararBorron(b, clase) {
  b.clase = clase || (b.s >= 1.4 ? "grande" : "comun"); b.tiro = 1.6; b.brinco = 1; b.aire = 0; b.susto = 0;
  if (b.clase === "tinta") tenir(b, "tinta", new THREE.Color(0.7, 1.45, 2.3));
  if (b.clase === "saltarin") tenir(b, "saltarin", new THREE.Color(1.0, 2.0, 1.1));
  if (b.clase === "coraza") {
    b.golpes = b.golpes0 = 3; b.coraza = true;
    b.casco = part(b.g, sph(0.5), 0xaab3c4, [0, 0.6, -0.03], { s: [1.12, 0.62, 1.12], outlineMat: outlineMat(0.02) });
    for (const a of [0, 2.1, 4.2]) part(b.casco, new THREE.ConeGeometry(0.1, 0.24, 8), 0xe8edf5, [Math.sin(a) * 0.25, 0.47, Math.cos(a) * 0.25], { outline: false });
  }
  b.barra = new THREE.Group(); b.barra.position.y = 1.45; b.barra.visible = false; b.barra.renderOrder = 5;
  const f = new THREE.Mesh(geoBarra, matBarra[0]); f.scale.set(0.84, 0.13, 1); const l = new THREE.Mesh(geoBarra, matBarra[1]); l.scale.set(0.78, 0.07, 1); l.position.z = 0.001;
  f.renderOrder = 5; l.renderOrder = 6; b.barra.add(f, l); b.lleno = l; b.g.add(b.barra);
}
borrones.forEach((b, i) => prepararBorron(b, b.tipo === "ladron" ? "ladron" : b.s >= 1.4 ? "grande" : i < 3 ? "comun" : [null, "tinta", null, "coraza", "saltarin"][i % 5]));
// el grande, al romperse, se parte en dos chiquitos
function partir(b) {
  b.hijos = b.hijos || [0, 1].map(() => { borron(b.x, b.z, 0.7); const h = borrones[borrones.length - 1]; h.hijo = true; prepararBorron(h, "comun"); return h; });
  b.hijos.forEach((h, i) => {
    h.cx = h.x = b.x + (i ? 0.9 : -0.9); h.cz = h.z = b.z + 0.3; h.muere = 0; h.dormido = false; h.golpes = h.golpes0; h.g.visible = true; h.alerta = false; h.dolor = 0.5; h.susto = 0;
  });
}
// bolas de tinta
const tintas = [], geoTinta = sph(0.22), matTinta = toon(0x2b3a8f);
function disparar(b) {
  const dx = J.x - b.x, dz = J.z - b.z, d = Math.hypot(dx, dz) || 1, m = new THREE.Mesh(geoTinta, matTinta);
  m.add(new THREE.Mesh(geoTinta, OUT)); scene.add(m);
  tintas.push({ m, x: b.x + dx / d * 0.5, z: b.z + dz / d * 0.5, y: suelo(b.x, b.z) + 0.75, vx: dx / d * 7.5, vz: dz / d * 7.5, vida: 2.3 });
  bip(520, 0.14, "sine", 0.08, 0, 240); b.dolor = 0.18;
}
// como se mueve cada clase cuando persigue a Santino; devuelve la altura del saltito
function moverHostil(b, dx, dz, d, dt, t) {
  if (!b.alerta) { b.alerta = true; FX.aviso(b.x, suelo(b.x, b.z) + 1.25 * b.s, b.z); }
  b.g.rotation.y = Math.atan2(dx, dz);
  if (b.clase === "tinta") {
    const q = d < 5 ? -1 : d > 7.5 ? 1 : 0; b.x += dx / d * 1.8 * q * dt; b.z += dz / d * 1.8 * q * dt;
    b.tiro -= dt; if (b.tiro <= 0) { b.tiro = 2.6; disparar(b); }
    return Math.abs(Math.sin(t * 5 + b.fase)) * 0.15 + (b.tiro < 0.45 ? 0.25 : 0);
  }
  if (b.clase === "saltarin") {
    if (b.aire > 0) {
      b.aire -= dt; b.x += b.vx * dt; b.z += b.vz * dt;
      if (b.aire <= 0) { b.brinco = 1.0; FX.anillo(b.x, suelo(b.x, b.z) + 0.1, b.z, 0x4a3f6e, 1.9, 0.3); bip(140, 0.12, "triangle", 0.1); }
      return Math.sin((1 - Math.max(0, b.aire) / 0.75) * Math.PI) * 2.1;
    }
    b.brinco -= dt;
    if (b.brinco <= 0) { b.aire = 0.75; const L = Math.min(d, 5.5); b.vx = dx / d * L / 0.75; b.vz = dz / d * L / 0.75; bip(300, 0.15, "sine", 0.07, 0, 600); }
    return 0.03;
  }
  const v = b.s >= 1.4 ? 1.9 : b.clase === "coraza" ? 1.7 : 2.4;
  b.x += dx / d * v * dt; b.z += dz / d * v * dt;
  return Math.abs(Math.sin(t * 6 + b.fase)) * 0.25;
}
// --- las perras: eligen al borron que persigue a Santino y lo muerden; devuelve hacia donde corren
function enemigoCerca(r) {
  let mejor = r, cual = null;
  for (const o of borrones) { if (o.dormido || o.muere !== 0 || o.tipo === "ladron") continue; const d = Math.hypot(o.x - J.x, o.z - J.z); if (d < mejor) { mejor = d; cual = o; } }
  return cual;
}
function combatePerra(k, dt, t, libre) {
  k.cd = Math.max(0, k.cd - dt); k.muerde = Math.max(0, k.muerde - dt); k.golpe = Math.max(0, k.golpe - dt);
  if (k.cansada > 0) {
    k.cansada -= dt;
    if (k.cansada <= 0) { k.vida = 3; pintarPerras(); decir(`¡${k.nombre} ya descansó y vuelve a la carga!`); }
    return null;
  }
  if (!P.espada || !libre || enCueva) { k.presa = k.embiste = null; return null; }
  let b = k.embiste;
  if (b && (b.muere !== 0 || b.dormido)) b = k.embiste = null;
  if (!b) {
    let mejor = 99;
    for (const o of borrones) {
      if (o.dormido || o.muere !== 0 || o.tipo === "ladron" || !o.alerta || Math.hypot(o.x - J.x, o.z - J.z) > 10) continue;
      const dk = Math.hypot(o.x - k.x, o.z - k.z); if (dk < mejor) { mejor = dk; b = o; }
    }
  }
  k.presa = b; if (!b) return null;
  const d = Math.hypot(b.x - k.x, b.z - k.z);
  if (k.embiste) {
    if (d < 1.2) { k.embiste = null; golpear(b, 2, true, k); b.susto = 1.4; FX.sacudir(0.2); sonido.guau(); k.gesto = 0.5; }
    return [b.x, b.z, 17];
  }
  if (d < 1.1 + b.s * 0.3) {
    if (k.muerde <= 0) { k.muerde = k.ritmo; k.gesto = 0.35; golpear(b, P.hueso ? 2 : 1, false, k); if (k === PL) b.susto = Math.max(b.susto, 0.6); }
    if (k.golpe <= 0 && b.susto <= 0 && b.dolor <= 0 && b.muere === 0) {
      k.golpe = 3.2; k.vida--; pintarPerras(); puf(k.x, suelo(k.x, k.z) + 0.3, k.z, 0xffffff, 5, 0.6); bip(700, 0.12, "sine", 0.1, 0, 420);
      if (k.vida <= 0) { k.cansada = P.hueso ? 4 : 10; k.presa = null; decir(`${k.nombre} se cansó. Va a descansar un ratito.`); return null; }
    }
  }
  const a = t * 1.4 + (k === PK ? 0 : Math.PI);
  return [b.x + Math.cos(a) * 0.75 * b.s, b.z + Math.sin(a) * 0.75 * b.s, 7];
}
// botones de las perras en pelea: Kira embiste y rompe corazas, Lola ladra y asusta
function especialKira() {
  if (!P.espada || PK.cansada > 0) return false;
  const b = enemigoCerca(13); if (!b) return false;
  if (PK.cd > 0) { decir("Kira está tomando aire."); return true; }
  PK.cd = 6; PK.embiste = b; sonido.guau(); PK.gesto = 0.5; decir("¡Kira va con todo!"); return true;
}
function especialLola() {
  if (!P.espada || PL.cansada > 0 || !enemigoCerca(9)) return false;
  if (PL.cd > 0) { decir("Lola está tomando aire."); return true; }
  PL.cd = 8; sonido.guau(); setTimeout(() => sonido.guau(), 160); PL.gesto = 0.9;
  FX.anillo(PL.x, suelo(PL.x, PL.z) + 0.3, PL.z, 0xfff3a0, 8, 0.5); FX.anillo(PL.x, suelo(PL.x, PL.z) + 0.3, PL.z, 0xffffff, 5, 0.35);
  for (const b of borrones) if (!b.dormido && b.muere === 0 && b.tipo !== "ladron" && Math.hypot(b.x - PL.x, b.z - PL.z) < 8.5) { b.susto = 3; b.aire = 0; }
  decir("¡Lola ladra y los borrones se asustan!"); return true;
}
function tickCombate(dt, t, libre) {
  // bolas de tinta: se esquivan rodando o saltando, y un espadazo a tiempo las revienta
  for (let i = tintas.length - 1; i >= 0; i--) {
    const o = tintas[i]; o.vida -= dt; o.x += o.vx * dt; o.z += o.vz * dt;
    o.m.position.set(o.x, o.y, o.z); o.m.scale.setScalar(1 + Math.sin(t * 20) * 0.12);
    if (Math.random() < 0.4) FX.gota(o.x, o.y, o.z, 0, -0.5, 0, 0x2b3a8f, 0.09, 0.35, 0);
    const d = Math.hypot(o.x - J.x, o.z - J.z);
    let fuera = o.vida <= 0 || o.y < suelo(o.x, o.z) + 0.1;
    if (!fuera && d < 2.3 && (J.giro > 0 || (J.ataque > 0 && alFrente(o.x, o.z, 2.3)))) { fuera = true; puf(o.x, o.y, o.z, 0x2b3a8f, 7, 0.9); sonido.puf(); }
    else if (!fuera && libre && d < 0.65 && J.alto < 1.0) { fuera = herir(o.vx, o.vz, 7.5) || J.rueda <= 0; if (fuera) puf(o.x, o.y, o.z, 0x2b3a8f, 6, 0.8); }
    if (fuera) { scene.remove(o.m); tintas.splice(i, 1); }
  }
  // barritas de vida, mirando a la camara
  for (const b of borrones) {
    if (!b.barra) continue;
    const ver = !b.dormido && b.muere === 0 && b.golpes < b.golpes0;
    b.barra.visible = ver; if (!ver) continue;
    const k = Math.max(0, b.golpes / b.golpes0);
    b.lleno.scale.x = 0.78 * k; b.lleno.position.x = -(1 - k) * 0.39;
    b.barra.quaternion.copy(b.g.quaternion).invert().multiply(camera.quaternion);
  }
  elKira.classList.toggle("apagado", PK.cd > 0 || PK.cansada > 0); elLola.classList.toggle("apagado", PL.cd > 0 || PL.cansada > 0);
  elKira.classList.toggle("cansada", PK.cansada > 0); elLola.classList.toggle("cansada", PL.cansada > 0);
  if (libre && P.capa && !P.avisoCapa && !enCueva) { P.avisoCapa = true; guardar(); decir("¡Con la capa saltás dos veces! Y si dejás apretado el salto, planeás."); }
}
pintarPerras();

