// ---------- sensacion al jugar y sonido del mundo (etapa 4) ----------
// pasos que suenan segun el piso, perras que ladran desde donde estan, cofres que crujen, el ambiente de cada lugar,
// y cosas que responden al tocarlas: arboles, rocas, arbustos, la familia, los vecinos y las perras.
// Todo el sonido se arma con osciladores y ruido (sin archivos) y pasa por la mezcla de 06-sonido-dialogos.js.
const SENTIR = (() => {
  // --- piezas de sonido
  let ruido = null;
  const listo = () => audio && OP.sonidos && mezcla();
  function bufRuido() {
    if (!ruido) {
      const n = audio.sampleRate * 2, b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      ruido = b;
    }
    return ruido;
  }
  // un soplido de ruido filtrado (pasos, hojas, golpes); hasta: el filtro se corre a esa frecuencia
  function soplo(frec, q, dur, vol, cuando = 0, tipo = "bandpass", hasta = 0, ataque = 0) {
    if (!listo()) return;
    const c = audio, t = c.currentTime + cuando, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = bufRuido(); f.type = tipo; f.Q.value = q;
    f.frequency.setValueAtTime(frec, t); if (hasta) f.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    const a = ataque || Math.min(0.012, dur * 0.2);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(MEZ.lugar || MEZ.sfx);
    s.start(t, Math.random() * 1.5, dur + 0.05);
  }
  // un tono, si hace falta pasado por un filtro (ladridos, ranas, buho, bisagras)
  function tono(f0, f1, dur, onda, vol, cuando = 0, filtro = 0, q = 1) {
    if (!listo()) return;
    const c = audio, t = c.currentTime + cuando, o = c.createOscillator(), g = c.createGain();
    o.type = onda; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (filtro) { const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = filtro; f.Q.value = q; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(MEZ.lugar || MEZ.sfx); o.start(t); o.stop(t + dur + 0.05);
  }
  const azar = (a, b) => a + Math.random() * (b - a);

  // --- pasos de Santino segun el piso
  const AMB = Object.fromEntries(AMBIENTES.map((a) => [a.id, a]));
  const peso = (id) => (AMB[id] ? AMB[id].w : 0);
  const PASOS = {
    pasto: (v) => { soplo(2600, 0.7, 0.07, 0.05 * v); soplo(420, 0.8, 0.05, 0.035 * v, 0, "lowpass"); },
    tierra: (v) => { soplo(1100, 1, 0.06, 0.06 * v); soplo(300, 0.8, 0.05, 0.045 * v, 0, "lowpass"); },
    piedra: (v) => { soplo(3200, 2.5, 0.035, 0.05 * v); tono(190, 140, 0.05, "sine", 0.05 * v); },
    madera: (v) => { tono(240, 170, 0.08, "triangle", 0.07 * v); soplo(1300, 3, 0.05, 0.04 * v); },
    nieve: (v) => { soplo(1900, 0.6, 0.11, 0.06 * v); soplo(3800, 0.9, 0.06, 0.03 * v, 0.03); },
    agua: (v) => { soplo(1400, 0.7, 0.16, 0.07 * v, 0, "bandpass", 500); tono(azar(500, 800), 1100, 0.06, "sine", 0.03 * v, 0.03); },
  };
  function superficie(x, z) {
    if (enCueva) return "piedra";
    if (aguaEn(x, z)) return "agua";
    if (enPuente(x, z, 1.25) || puenteEn(x, z, 1.4) > -90) return "madera";
    if (pisoEn(x, z) > -90) return "piedra";
    if (peso("montes") > 0.5) return "nieve";
    if (peso("pueblo") > 0.7 || zonaActual === "torre") return "piedra";
    if (z < 10 && z > -125 && Math.abs(x - pathX(z)) < 2.2) return "tierra";
    return "pasto";
  }
  const paso = { dist: 0, pie: 0, alto: 0, x: 0, z: 0, superficie: "pasto" };
  function pasos() {
    const mov = Math.hypot(J.x - paso.x, J.z - paso.z); paso.x = J.x; paso.z = J.z;
    if (mov > 3) { paso.dist = 0; paso.alto = J.alto; paso.pico = 0; return; }      // aparecio en otro lado
    if (J.alto > 0) paso.pico = Math.max(paso.pico || 0, J.alto);
    if (paso.alto > 0 && J.alto === 0 && paso.pico > 0.3) {              // aterriza (de un salto de mas de 30 cm)
      const s = paso.superficie = superficie(J.x, J.z), y = suelo(J.x, J.z);
      const f = Math.min(1.5, 0.7 + paso.pico * 0.35); paso.pico = 0;
      if (!tocarSon(s === "agua" ? "splash" : "aterriza", f)) { PASOS[s](1.9 * f); soplo(160, 0.7, 0.12, 0.07 * f, 0, "lowpass"); }
      if (s === "agua") { FX.anillo(J.x, y + 0.05, J.z, 0xd8f4ff, 1.5, 0.45); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; FX.gota(J.x, y + 0.1, J.z, Math.cos(a) * 1.6, 2.5 + Math.random() * 1.5, Math.sin(a) * 1.6, 0xbfe8ff, 0.07, 0.5); } }
      paso.dist = 0;
    }
    paso.alto = J.alto;
    if (J.alto > 0 || J.rueda > 0) return;
    paso.dist += mov;
    if (paso.dist >= (J.corre ? 1.6 : 0.95)) {
      paso.dist = 0; paso.pie ^= 1;
      const s = paso.superficie = superficie(J.x, J.z);
      const v = (J.corre ? 1.35 : 0.9) * (paso.pie ? 1 : 0.85);
      tocarSon("paso_" + s, v) || PASOS[s](v);
    }
  }

  // --- las perras: patitas, y el ladrido sale de la que ladra
  const perro = new Map(perras.map((k) => [k, { x: k.x, z: k.z, dist: 0, gesto: 0 }]));
  let ultima = null, ultimaT = 0;
  function ladrar(k) {
    const chica = k === PL, f = chica ? 1.5 : 1;
    const hacer = () => {
      if (tocarSon(chica ? "guau_lola" : "guau_kira")) return;
      for (const [c, s] of [[0, 1], [0.15, 0.8]]) {
        tono(430 * f, 250 * f, 0.1, "sawtooth", 0.12 * s, c, 900 * f, 1.6);
        tono(215 * f, 150 * f, 0.09, "square", 0.035 * s, c);
        soplo(1500 * f, 1.4, 0.06, 0.05 * s, c);
      }
    };
    if (!k.p.visible) hacer(); else enLugar(k.x, suelo(k.x, k.z) + 0.5, k.z, hacer, 45);
  }
  // sonido.guau() se llama justo antes o despues de poner el gesto de la perra: se espera a que termine ese codigo y se elige
  sonido.guau = () => queueMicrotask(() => {
    let k = perras.find((p) => p.gesto > perro.get(p).gesto + 0.05);
    if (!k && ultima && performance.now() - ultimaT < 600) k = ultima;
    if (!k) k = perras.reduce((a, b) => (Math.hypot(b.x - J.x, b.z - J.z) < Math.hypot(a.x - J.x, a.z - J.z) ? b : a));
    perro.get(k).gesto = k.gesto; ultima = k; ultimaT = performance.now();
    ladrar(k);
  });
  function perrasTick(dt) {
    for (const k of perras) {
      const e = perro.get(k), mov = Math.hypot(k.x - e.x, k.z - e.z); e.x = k.x; e.z = k.z; e.gesto = k.gesto;
      if (mov > 2 || !k.p.visible || dt <= 0) continue;
      e.dist += mov;
      if (e.dist > (k === PK ? 0.5 : 0.36) + (mov / dt) * 0.06) {
        e.dist = 0;
        if (Math.hypot(k.x - J.x, k.z - J.z) < 9) enLugar(k.x, suelo(k.x, k.z), k.z, () => soplo(k === PK ? 2600 : 3400, 2, 0.025, 0.02), 12);
      }
    }
  }

  // --- cofres: bisagra que cruje, la tapa que pega y monedas que tintinean
  function cofre(x, y, z, grande) {
    enLugar(x, y, z, () => {
      if (tocarSon("cofre", grande ? 1.2 : 1)) return;
      tono(150, 95, 0.45, "sawtooth", 0.05, 0, 700, 6);
      tono(210, 130, 0.3, "sawtooth", 0.03, 0.1, 1100, 8);
      soplo(260, 0.8, 0.18, 0.12, 0.42, "lowpass");
      tono(90, 60, 0.18, "sine", 0.12, 0.42);
      for (let i = 0; i < (grande ? 9 : 6); i++) tono(azar(1900, 3600), 0, 0.09, "triangle", 0.05, 0.5 + i * 0.06 + Math.random() * 0.03);
    }, 30);
    LUZ.saltar(x, y + 0.8, z, grande ? 18 : 12, 0xffe14a, 1.1);
  }

  // --- ambiente de cada lugar: viento, agua, grillos y el fondo de la cueva, mas sonidos sueltos alrededor
  const amb = { capas: null, prox: { pajaro: 2, buho: 7, rana: 4, gota: 1, campana: 25, rafaga: 6 } };
  function armarAmbiente() {
    const c = audio, m = mezcla();
    const lazo = () => { const s = c.createBufferSource(); s.buffer = bufRuido(); s.loop = true; s.start(0, Math.random()); return s; };
    const capa = (tipo, frec, q) => { const f = c.createBiquadFilter(); f.type = tipo; f.frequency.value = frec; f.Q.value = q; const g = c.createGain(); g.gain.value = 0; lazo().connect(f); f.connect(g); g.connect(m.amb); return { f, g }; };
    const viento = capa("bandpass", 500, 0.6), agua = capa("lowpass", 520, 0.7), cueva = capa("lowpass", 110, 0.7);
    // el agua suena del lado de la laguna
    let panAgua = null;
    if (c.createStereoPanner) { panAgua = c.createStereoPanner(); agua.g.disconnect(); agua.g.connect(panAgua); panAgua.connect(m.amb); }
    // grillos: un tono agudo que se prende y apaga muy rapido, en tandas
    const o = c.createOscillator(), trem = c.createGain(), tanda = c.createGain(), grillos = c.createGain();
    o.frequency.value = 4400; trem.gain.value = 0.5; tanda.gain.value = 0.5; grillos.gain.value = 0;
    for (const [frec, destino] of [[26, trem.gain], [1.7, tanda.gain]]) { const l = c.createOscillator(), lg = c.createGain(); l.type = "square"; l.frequency.value = frec; lg.gain.value = 0.5; l.connect(lg); lg.connect(destino); l.start(); }
    o.connect(trem); trem.connect(tanda); tanda.connect(grillos); grillos.connect(m.amb); o.start();
    amb.capas = { viento, agua, cueva, grillos, panAgua };
  }
  // un punto al azar alrededor de Santino (para los sonidos sueltos)
  function cerca(r0, r1, alto) { const a = Math.random() * 6.283, r = azar(r0, r1), x = J.x + Math.cos(a) * r, z = J.z + Math.sin(a) * r; return [x, (enCueva ? CUE.y : suelo(x, z)) + alto, z]; }
  const SUELTOS = {
    pajaro: () => { const [x, y, z] = cerca(8, 18, 4); const f = azar(2600, 4200), n = 2 + Math.floor(Math.random() * 4);
      enLugar(x, y, z, () => { for (let i = 0; i < n; i++) tono(f * azar(0.9, 1.1), f * azar(1.15, 1.35), 0.07, "sine", 0.035, i * 0.11); }, 35, "amb"); return azar(1.5, 5); },
    buho: () => { const [x, y, z] = cerca(12, 22, 6); enLugar(x, y, z, () => { tono(390, 350, 0.22, "sine", 0.06); tono(370, 300, 0.5, "sine", 0.06, 0.34); }, 40, "amb"); return azar(8, 16); },
    rana: () => { const [x, y, z] = cerca(6, 16, 0.2); const f = azar(95, 140);
      enLugar(x, y, z, () => { for (let i = 0; i < 3; i++) tono(f, f * 0.85, 0.06, "sawtooth", 0.05, i * 0.08, 520, 3); }, 30, "amb"); return azar(3, 7); },
    gota: () => { const [x, y, z] = cerca(2, 7, 3); enLugar(x, y, z, () => tono(azar(1500, 2400), 520, 0.07, "sine", 0.06), 14, "amb"); return azar(0.8, 2.6); },
    campana: () => { enLugar(PC[0], suelo(PC[0], PC[1]) + 8, PC[1], () => { for (const c of [0, 1.1]) for (const [f, v] of [[392, 0.06], [784, 0.03], [988, 0.02], [1175, 0.015]]) tono(f, f * 0.998, 2.4, "sine", v, c); }, 140, "amb"); return azar(30, 45); },
    rafaga: () => { MEZ.lugar = MEZ.amb; try { soplo(300, 0.8, 2.4, 0.045, 0, "bandpass", 900, 0.9); } finally { MEZ.lugar = null; } return azar(5, 10); },
  };
  function ambiente(dt, t) {
    if (!audio || !mezcla() || audio.state !== "running") return;
    if (!amb.capas) armarAmbiente();
    const C = amb.capas, ahora = audio.currentTime;
    const base = !OP.sonidos || document.visibilityState !== "visible" || cine.lugar === "sala" || !(jugando || enMenu) ? 0 : dlg.abierto || PAUSA.abierta ? 0.5 : 1;
    const wB = enCueva ? 0 : peso("bosque"), wM = enCueva ? 0 : peso("montes"), wL = enCueva ? 0 : peso("laguna"), wP = enCueva ? 0 : peso("pueblo");
    const prad = enCueva ? 0 : Math.max(0, 1 - wB - wM - wL - wP), cu = enCueva ? 1 : 0;
    const poner = (param, v) => param.setTargetAtTime(v, ahora, 0.4);
    // ambientes grabados: cada lugar el suyo, mezclados según dónde está Santino; los sintetizados quedan bajitos debajo
    let sint = 1;
    if (SON.lista && SON.lista.amb) {
      if (!amb.archivos) { amb.archivos = {}; for (const k in SON.lista.amb) { const g = audio.createGain(); g.gain.value = 0; g.connect(MEZ.amb); amb.archivos[k] = { g, L: lazoSon(SON.lista.amb[k], g, 3) }; } }
      const pesoA = { pradera: prad, bosque: wB, montes: wM, laguna: wL, pueblo: wP, cueva: cu };
      for (const k in amb.archivos) {
        const a = amb.archivos[k], w = base * (pesoA[k] || 0) * 0.5;
        poner(a.g.gain, w);
        if (w > 0.004) a.L.tick(); else if (a.g.gain.value < 0.002 && a.L.fuentes.length) a.L.parar();
      }
      sint = 0.3;
    }
    poner(C.viento.g.gain, sint * base * (0.01 + 0.05 * wM + 0.008 * wB));
    poner(C.viento.f.frequency, 420 + 260 * (0.5 + 0.5 * Math.sin(t * 0.21)) + 180 * Math.sin(t * 0.07));
    poner(C.agua.g.gain, sint * base * 0.05 * wL * (0.75 + 0.25 * Math.sin(t * 0.6)));
    if (C.panAgua) { _lr.setFromMatrixColumn(camera.matrixWorld, 0); const dx = LC[0] - camera.position.x, dz = LC[1] - camera.position.z, d = Math.hypot(dx, dz) || 1; poner(C.panAgua.pan, Math.max(-1, Math.min(1, (dx * _lr.x + dz * _lr.z) / d)) * 0.6 * Math.min(1, d / 30)); }
    poner(C.grillos.gain, sint * base * 0.007 * wB);
    poner(C.cueva.g.gain, sint * base * 0.06 * cu);
    poner(MEZ.eco.gain, enCueva ? 0.32 : zonaActual === "torre" ? 0.14 : 0);
    if (!base) return;
    const quiere = { pajaro: prad + wP + wL * 0.6 > 0.3 && wB < 0.5, buho: wB > 0.5, rana: wL > 0.4, gota: enCueva, campana: wP > 0.5, rafaga: wM > 0.5 };
    for (const k in amb.prox) {
      amb.prox[k] -= dt;
      if (amb.prox[k] <= 0) amb.prox[k] = quiere[k] ? SUELTOS[k]() : 1;
    }
  }

  // --- responder al tocar
  const espera = new WeakMap();
  const puede = (o, seg) => { const ya = performance.now() / 1000; if ((espera.get(o) || 0) > ya) return false; espera.set(o, ya + seg); return true; };
  // rebote de goma: se aplasta, se estira y vuelve (sobre la escala que ya tenia)
  const rebotes = [];
  function rebotar(o, fuerza = 1) {
    if (!o) return;
    const r = rebotes.find((x) => x.o === o);
    if (r) { r.t = 0; r.f = fuerza; } else rebotes.push({ o, e0: o.scale.clone(), t: 0, f: fuerza });
  }
  function hojas(x, y, z, n, ancho) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.random() * ancho; FX.gota(x + Math.cos(a) * r, y + Math.random() * 0.6, z + Math.sin(a) * r, Math.cos(a) * 0.6, 0.4 + Math.random(), Math.sin(a) * 0.6, i % 3 ? 0x58b85c : 0x8fd46a, 0.07, 1.6, 1.2); }
  }
  // chocar algo caminando: solo si va de frente, no al rozarlo de costado
  function choque(c) {
    const dx = c.x - J.x, dz = c.z - J.z, d = Math.hypot(dx, dz) || 1;
    if ((dx * Math.sin(J.rumbo) + dz * Math.cos(J.rumbo)) / d < 0.55) return;
    if (!puede(c, c.tipo === "arbol" ? 2.2 : 0.9)) return;
    const y = suelo(c.x, c.z), f = J.corre ? 1 : 0.6;
    if (c.tipo === "arbol") {
      const s = c.s || 1.3, alto = y + 1.8 * s;
      enLugar(c.x, alto, c.z, () => { soplo(3200, 0.5, 0.45, 0.06 * f, 0, "bandpass", 1800, 0.05); soplo(180, 0.8, 0.1, 0.07 * f, 0, "lowpass"); });
      hojas(c.x, alto, c.z, Math.round(5 + f * 4), 0.9 * s);
      if (c.manzano) c.manzano.tiembla = Math.max(c.manzano.tiembla, 0.35);
    } else {
      enLugar(c.x, y + 0.5, c.z, () => { tono(150, 110, 0.07, "sine", 0.1 * f); soplo(c.tipo === "roca" ? 2400 : 900, 1.5, 0.05, 0.05 * f); });
      FX.polvo(J.x + dx / d * 0.35, suelo(J.x, J.z), J.z + dz / d * 0.35, 4, 0xf3ead0);
    }
    if (J.corre) FX.sacudir(0.08);
    HUESOS.S.vEstira -= 1.2 * f;
  }
  // espadazo contra un arbol o una roca: astillas y hojas, o chispas, y una pausita minima
  function espadazo() {
    const alcance = (P.crayon ? 3.0 : 2.3) + (J.combo === 2 ? 0.5 : 0), vistos = new Set();
    let mejor = null, dm = 1e9;
    for (const [ox, oz] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) for (const c of colCerca(J.x + ox, J.z + oz)) {
      if (!c.tipo || vistos.has(c)) continue; vistos.add(c);
      const d = Math.hypot(c.x - J.x, c.z - J.z) - c.r;
      if (d < dm && d < alcance - 0.5 && alFrente(c.x, c.z, alcance + c.r)) { dm = d; mejor = c; }
    }
    if (!mejor) return;
    const c = mejor, dx = J.x - c.x, dz = J.z - c.z, dd = Math.hypot(dx, dz) || 1;
    const px = c.x + dx / dd * c.r, pz = c.z + dz / dd * c.r, py = suelo(J.x, J.z) + J.alto + 0.8;
    if (c.tipo === "arbol") {
      enLugar(px, py, pz, () => { tono(200, 120, 0.12, "triangle", 0.12); soplo(800, 1.2, 0.08, 0.07); soplo(3000, 0.5, 0.4, 0.05, 0.03, "bandpass", 1800); });
      for (let i = 0; i < 6; i++) { const a = Math.atan2(dx, dz) + azar(-1, 1); FX.gota(px, py, pz, Math.sin(a) * 2.2, 1.5 + Math.random() * 2, Math.cos(a) * 2.2, i % 2 ? 0x8a5a2b : 0xc9965a, 0.06, 0.5); }
      hojas(c.x, suelo(c.x, c.z) + 1.8 * (c.s || 1.3), c.z, 6, 0.8 * (c.s || 1.3));
      if (c.manzano) c.manzano.tiembla = Math.max(c.manzano.tiembla, 0.4);
    } else {
      enLugar(px, py, pz, () => { tono(1800, 1500, 0.12, "triangle", 0.07); tono(2700, 2300, 0.1, "sine", 0.05); soplo(4000, 2, 0.05, 0.06); });
      LUZ.saltar(px, py, pz, 10, 0xffffff, 1);
    }
    FX.frenar(0.035); FX.sacudir(0.06);
  }
  // la familia, los vecinos y los chicos del album: Santino no los atraviesa y, si los choca, rebotan y saludan
  function personas() {
    const l = [];
    for (const k in NPC) { const n = NPC[k]; if (n.p.visible) l.push([n, n.p, n.nombre, n.altura || 1.6]); }
    for (const v of PASO2.vecinos) if (v.g && v.g.visible !== false) l.push([v, v.g, v.nombre, 1.5]);
    for (const v of MAS.npcs) if (v.activo && v.g) l.push([v, v.g, v.nombre, 1.4]);
    return l;
  }
  function tocarGente() {
    for (const [n, o, nombre, alto] of personas()) {
      const d = Math.hypot(n.x - J.x, n.z - J.z);
      if (d < 0.9 && J.vel > 0.5 && puede(n, 2.5)) {
        rebotar(o, 1);
        const f = 300 + (VOCES[nombre] || [1.2])[0] * 260, y = suelo(n.x, n.z) + alto;
        enLugar(n.x, y, n.z, () => { tono(f, f * 1.3, 0.09, "triangle", 0.07); tono(f * 1.25, f * 1.6, 0.1, "triangle", 0.06, 0.09); });
        FX.estrellita(n.x, y + 0.3, n.z, 0, 1.6, 0, 0xffe14a, 0.26, 0.6);
      }
      if (d < 0.6 && d > 0.001) { J.x = n.x + (J.x - n.x) / d * 0.6; J.z = n.z + (J.z - n.z) / d * 0.6; }
    }
    // las perras: saltan, mueven la cola y hacen un "uiii" contento
    for (const k of perras) {
      const d = Math.hypot(k.x - J.x, k.z - J.z);
      if (d < 0.75 && J.vel > 0.5 && !k.tarea && k.p.visible && puede(k, 3)) {
        k.gesto = Math.max(k.gesto, 0.6); perro.get(k).gesto = k.gesto;
        const f = k === PL ? 1100 : 800, y = suelo(k.x, k.z);
        enLugar(k.x, y + 0.5, k.z, () => { tono(f, f * 1.35, 0.12, "sine", 0.05); tono(f * 1.1, f * 1.5, 0.1, "sine", 0.04, 0.14); });
        FX.estrellita(k.x, y + 0.9, k.z, 0, 2, 0, 0xff7fb0, 0.22, 0.6);
      }
    }
    // arbustos: se sacuden al pasar por el medio
    for (const a of arbustos) {
      if (a.vuelve > 0 || a.crece < 1 || !a.g.visible) continue;
      if (Math.hypot(a.x - J.x, a.z - J.z) < 0.95 && J.vel > 0.5 && puede(a, 1.2)) {
        rebotar(a.g, 1.4);
        enLugar(a.x, suelo(a.x, a.z) + 0.5, a.z, () => tocarSon("arbusto") || soplo(2800, 0.6, 0.3, 0.05, 0, "bandpass", 1600, 0.03));
        hojas(a.x, suelo(a.x, a.z) + 0.7, a.z, 3, 0.5);
      }
    }
  }
  // el que habla en un dialogo da un saltito
  dlg.alLinea = (quien) => {
    if (quien === "Kira" || quien === "Lola") { const k = quien === "Kira" ? PK : PL; k.gesto = Math.max(k.gesto, 0.4); perro.get(k).gesto = k.gesto; return; }
    if (quien.startsWith("Santino")) { HUESOS.S.vEstira += 1.0; return; }
    for (const [, o, nombre] of personas()) if (nombre === quien) { rebotar(o, 0.7); break; }
  };

  let pegoAnt = false;
  function tick(real, dt, t) {
    ambiente(real, t);
    for (let i = rebotes.length - 1; i >= 0; i--) {
      const r = rebotes[i]; r.t += real;
      const s = -Math.sin(r.t * 20) * Math.exp(-r.t * 6) * 0.12 * r.f;
      r.o.scale.set(r.e0.x * (1 - s * 0.5), r.e0.y * (1 + s), r.e0.z * (1 - s * 0.5));
      if (r.t > 0.8) { r.o.scale.copy(r.e0); rebotes.splice(i, 1); }
    }
    perrasTick(dt);
    if (!jugando || PAUSA.abierta || cine.activa) { J.toque = null; pegoAnt = J.pego; return; }
    pasos();
    if (J.toque) { const c = J.toque; J.toque = null; if (c.tipo || c.r < 3) choque(c); }
    if (J.pego && !pegoAnt && J.ataque > 0) espadazo();
    pegoAnt = J.pego;
    if (!dlg.abierto) tocarGente();
  }
  return { tick, cofre, rebotar, superficie, ladrar, paso, amb, puede, soplo, tono };
})();
