// --- musica: una melodia suave distinta en cada lugar (se arma sola con notas, sin archivos)
const MUSICA = (() => {
  const TEMAS = {
    "": { bpm: 104, raiz: 261.6, esc: [0, 2, 4, 7, 9], onda: "triangle", bajo: [0, 5, 3, 4], semilla: 3 },
    bosque: { bpm: 76, raiz: 220, esc: [0, 3, 5, 7, 10], onda: "sine", bajo: [0, 5, 3, 0], semilla: 8 },
    montes: { bpm: 92, raiz: 293.7, esc: [0, 2, 4, 7, 9], onda: "sine", bajo: [0, 3, 4, 0], semilla: 5, alto: 2 },
    valle: { bpm: 124, raiz: 349.2, esc: [0, 2, 4, 5, 7, 9], onda: "square", bajo: [0, 3, 4, 4], semilla: 11 },
    pueblo: { bpm: 98, raiz: 196, esc: [0, 2, 4, 5, 7, 9, 11], onda: "triangle", bajo: [0, 3, 5, 4], semilla: 2 },
    laguna: { bpm: 82, raiz: 329.6, esc: [0, 2, 4, 6, 7, 9, 11], onda: "sine", bajo: [0, 2, 3, 4], semilla: 7 },
    torre: { bpm: 112, raiz: 246.9, esc: [0, 2, 3, 5, 7, 8, 10], onda: "triangle", bajo: [0, 5, 3, 4], semilla: 13 },
  };
  const MEL = {}; // cada tema tiene una melodia fija de 32 pasos
  for (const [k, t] of Object.entries(TEMAS)) { const az = mulberry32(t.semilla * 97); let n = 4; MEL[k] = Array.from({ length: 32 }, (_, i) => { if (i % 2 && az() < 0.45) return null; n = Math.max(0, Math.min(t.esc.length * 2 - 1, n + Math.floor(az() * 5) - 2)); return n; }); }
  let general = null, tema = "", paso = 0, proximo = 0, vol = 0;
  const PISTAS = { "": "pradera", bosque: "bosque", montes: "montes", valle: "valle", pueblo: "pueblo", laguna: "laguna", torre: "torre" }, pistas = {};
  const nota = (f, cuando, dur, onda, v) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = onda; o.frequency.value = f; g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(v, cuando + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, cuando + dur);
    o.connect(g).connect(general); o.start(cuando); o.stop(cuando + dur + 0.05);
  };
  return {
    get pistas() { return pistas; },
    tick() {
      if (!audio) return;
      if (!general) { general = audio.createGain(); general.gain.value = 0; general.connect(mezcla().mus); proximo = audio.currentTime + 0.2; }
      const escena = SON.lista && SON.lista.mus && SON.lista.mus[escenaMusica] ? escenaMusica : "";
      const callar = !OP.musica || document.visibilityState !== "visible" || (!escena && ((!jugando && !enMenu) || cine.lugar === "sala" || enCueva));
      const aca = zonaActual in TEMAS ? zonaActual : "";
      // músicas grabadas: una pista por lugar (más la del menú y la de los jefes), con fundido al cambiar
      if (SON.lista && SON.lista.mus) {
        const M = SON.lista.mus;
        const quiere2 = (callar ? 0 : dlg.abierto ? 0.11 : 0.3) * (audio.currentTime < SON.baja ? 0.3 : 1);
        vol += (quiere2 - vol) * 0.05; general.gain.setTargetAtTime(vol, audio.currentTime, 0.1);
        const id = escena ? escena : enMenu && !jugando ? "menu" : (JEFE.activo || window.__batalla) ? "jefe" : PISTAS[aca] || "pradera";
        for (const k in M) {
          if (!pistas[k] && k === id) { const g = audio.createGain(); g.gain.value = 0; g.connect(general); pistas[k] = { g, L: lazoSon(M[k], g, 3) }; }
          const p = pistas[k]; if (!p) continue;
          p.g.gain.setTargetAtTime(k === id && !callar ? 1 : 0, audio.currentTime, k === id ? 0.6 : 0.9);
          if (k === id && !callar) p.L.tick();
          else if (p.g.gain.value < 0.003) { p.L.parar(); p.g.disconnect(); delete pistas[k]; }
        }
        return;
      }
      const quiere = callar ? 0 : dlg.abierto ? 0.018 : 0.045;
      vol += (quiere - vol) * 0.05; general.gain.setTargetAtTime(vol, audio.currentTime, 0.1);
      if (proximo < audio.currentTime) proximo = audio.currentTime + 0.05;
      while (proximo < audio.currentTime + 0.25) {
        if (paso % 32 === 0) tema = aca;          // cambia de tema al empezar la frase
        const t = TEMAS[tema], dPaso = 60 / t.bpm / 2, m = MEL[tema][paso % 32];
        const f = (i) => t.raiz * Math.pow(2, (t.esc[i % t.esc.length] + 12 * Math.floor(i / t.esc.length)) / 12) * (t.alto ? 2 : 1);
        if (m !== null && vol > 0.002) nota(f(m), proximo, dPaso * 1.8, t.onda, t.onda === "square" ? 0.18 : 0.5);
        if (paso % 8 === 0 && vol > 0.002) nota(t.raiz / 2 * Math.pow(2, t.esc[t.bajo[(paso / 8) % 4] % t.esc.length] / 12), proximo, dPaso * 7, "sine", 0.6);
        proximo += dPaso; paso++;
      }
    },
  };
})();

// el tick de esta parte se suma al del paso 2
{
  const tickViejo = PASO2.tick;
  const avisados = new Set();
  PASO2.tick = function (real, dt, t) {
    tickViejo(real, dt, t);
    MUSICA.tick();
    if (PASO2.carteM) PASO2.carteM.visible = P.lapiz;
    if (PASO2.parque) PASO2.parque.visible = P.lapiz && Math.hypot(camera.position.x - 182, camera.position.z + 192) < 220;
    if (PASO2.globos) {
      const G = PASO2.globos, d = PASO2.dGlobo || (PASO2.dGlobo = new THREE.Object3D());
      G.lista.forEach((b, i) => {
        d.position.set(b.x, b.y + Math.sin(t * 1.3 + b.f) * 0.25, b.z); d.scale.set(1, 1, 1); d.updateMatrix(); G.gh.setMatrixAt(i, d.matrix);
        d.scale.set(1, 1.18, 1); d.updateMatrix(); G.gl.setMatrixAt(i, d.matrix); G.gb.setMatrixAt(i, d.matrix);
      });
      G.gl.instanceMatrix.needsUpdate = G.gb.instanceMatrix.needsUpdate = G.gh.instanceMatrix.needsUpdate = true;
    }
    for (const s of SECRETOS) if (s.joyas) s.joyas.forEach((g, i) => g && g.visible && (g.rotation.y = t * 2 + i));
    // un brillito cada tanto en las cuevas que faltan, para que se note que ahi hay algo
    if (Math.floor(t / 2.2) !== PASO2.brilloSec) { PASO2.brilloSec = Math.floor(t / 2.2);
      for (const s of SECRETOS) if (!s.hecho && s.fx && Math.hypot(s.fx - J.x, s.fz - J.z) < 30) FX.brillo(s.fx, suelo(s.fx, s.fz) + (s.tipo === "lola" ? 0.4 : 2), s.fz, 0xfff3a0); }
    if (!jugando || pausa || cine.activa || enCueva || dlg.abierto || tienda.abierta) return;
    // en el parque de las montañas: si se cae, vuelve al ultimo bloque
    if (enParque(J.x, J.z) && pisoEn(J.x, J.z) < -90 && suelo(J.x, J.z) + J.alto < PARQUE.Y - 0.6) {
      sonido.puf(); FX.anillo(J.x, PARQUE.Y - 2, J.z, 0xffffff, 2.2, 0.4);
      [J.x, J.z] = PASO2.seguro; J.alto = 0; J.vy = 0; J.ex = J.ez = 0;
      decir("¡Uy! Probá de nuevo. Esperá que la plataforma esté cerca.");
    }
    if (PASO2.cofreM && P.lapiz && !P.cofreMontes && Math.hypot(J.x - 194.8, J.z + 192.6) < 2.2 && J.alto < 0.3 && pisoEn(J.x, J.z) > PARQUE.Y + 5) abrirCofreMontes();
    // pistas de las cuevas secretas
    for (const s of SECRETOS) {
      if (s.hecho || !s.fx || avisados.has(s.id)) continue;
      if (Math.hypot(s.fx - J.x, s.fz - J.z) < 9) { avisados.add(s.id); decir(s.pista); }
    }
  };
}

// partida guardada: lo que ya junto
estrellas.forEach((s, i) => { s.tomada = 1; s.m.visible = false; s.fijo = true; s.vuelve = 0.5 + i * 0.4; });
// Recuperar premios si se cerró la pestaña entre vencer al jefe y su diálogo.
// La victoria ya quedó grabada. La recompensa solo se completa una vez.
if (!PRUEBA && P.tut) {
  let reparada = false;
  if(P.jefeBosque && !P.lapiz) { prepararLlegada(); P.lapiz=true; reparada=true; }
  if (P.jefeValle && !P.campana) {
    P.campana = true; P.monedas += 30; reparada = true;
    // Los puentes ya se construyeron con el estado anterior a la entrega de Tobías.
    for (const puente of PUENTES_TIERRA) puente.armar(1);
  }
  if(P.enc?.Juana?.paso===2&&!P.llavePueblo){
    P.llavePueblo=true;
    if(!P.figus.includes("abuela"))P.figus.push("abuela");
    reparada=true;
  }
  if(reparada) guardar();
}
if (P.espada && !P.tormenta) P.tormenta = true;
if (!P.tormenta) borrones.forEach((b) => { b.dormido = true; b.muere = -1; b.g.visible = false; });
acto5.finales.forEach((b) => { b.dormido = true; b.muere = -1; b.g.visible = false; });
aplicarActos(); aplicarActos2();
borrones.filter((b) => b.tipo === "ladron").forEach((b, i) => { if (P.ladron.includes(i)) { b.muere = -1; b.g.visible = false; } b.idLadron = i; });
J.estrellas = P.nEst;
aplicarObjetos();
