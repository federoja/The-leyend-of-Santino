// ---------- sonido y voz ----------
// con ?prueba en la dirección, el juego usa una partida y opciones aparte (nunca toca las de Santino) y corre la prueba automática
const PRUEBA = new URLSearchParams(location.search).has("prueba");
const PASEO = !PRUEBA && new URLSearchParams(location.search).has("paseo");
const DEMO_JUANA=!PASEO&&!PRUEBA&&new URLSearchParams(location.search).get("mision")==="juana";
const DEMO_LAGUNA=!PASEO&&!PRUEBA&&new URLSearchParams(location.search).get("mision")==="michi";
const DEMO_TORRE=!PASEO&&!PRUEBA&&["torre","engranajes","nube","timbre"].includes(new URLSearchParams(location.search).get("mision"));
const VISITA_CINE=!PRUEBA&&!PASEO&&!DEMO_JUANA&&!DEMO_LAGUNA&&!DEMO_TORRE&&new URLSearchParams(location.search).has("cine");
const VISITA=VISITA_CINE||DEMO_JUANA||DEMO_LAGUNA||DEMO_TORRE;
const CLAVE_OP = PRUEBA ? "santino-prueba-opciones" : "santino-opciones";
// en la prueba, si la pestaña está escondida el navegador no dibuja: se lo obliga antes de que arranque el bucle
if ((PRUEBA || /[?&]siempre/.test(location.search)) && document.hidden) { // ?siempre: lo mismo, sin el robot
  Object.defineProperty(document, "hidden", { get: () => false }); Object.defineProperty(document, "visibilityState", { get: () => "visible" });
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(performance.now()), 16);
}
// Safari puede limitar el almacenamiento. Un dato inválido no debe bloquear el arranque.
function leerDatos(clave) {
  if(PASEO||VISITA)return {};
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "{}");
    if (datos && typeof datos === "object" && !Array.isArray(datos)) return datos;
  } catch {}
  return {};
}
const OP = Object.assign({ musica: true, voz: true, sonidos: true, dif: 0, calidad: "auto" }, leerDatos(CLAVE_OP));
// Santino tiene 5 años: se arranca en Fácil. El Normal que venía puesto de antes también pasa a Fácil, salvo que alguien lo haya elegido.
if (OP.dif === 1 && !OP.difElegida) OP.dif = 0;
// dificultad: 0 fácil, 1 normal, 2 difícil
const DIFS = [["FÁCIL", "Fácil"], ["NORMAL", "Normal"], ["DIFÍCIL", "Difícil"]];
const dificultad = () => (OP.dif === 0 ? 0 : OP.dif === 2 ? 2 : 1);
if(PASEO) Object.assign(OP,{musica:false,voz:false,sonidos:false});
const guardarOP = () => { if(PASEO||VISITA)return;try { localStorage.setItem(CLAVE_OP, JSON.stringify(OP)); } catch { avisoDatos(false); } };
let audio = null, enMenu = true;
// mezcla (etapa 4): todo pasa por un compresor suave; sonidos, ambiente y musica tienen su volumen aparte
// y la cueva suma un eco. Se arma la primera vez que hay audio.
const MEZ = { ctx: null, sfx: null, amb: null, mus: null, eco: null, lugar: null, voz: null };
function mezcla() {
  if (!audio) return null;
  if (MEZ.ctx !== audio) {
    const c = audio, comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3.5; comp.attack.value = 0.003; comp.release.value = 0.25;
    comp.connect(c.destination);
    MEZ.sfx = c.createGain(); MEZ.amb = c.createGain(); MEZ.mus = c.createGain(); MEZ.eco = c.createGain(); MEZ.eco.gain.value = 0;
    const d = c.createDelay(1), vuelta = c.createGain(), filtro = c.createBiquadFilter();
    d.delayTime.value = 0.17; vuelta.gain.value = 0.38; filtro.type = "lowpass"; filtro.frequency.value = 2200;
    MEZ.eco.connect(d); d.connect(filtro); filtro.connect(vuelta); vuelta.connect(d); filtro.connect(comp);
    MEZ.voz = c.createGain(); MEZ.voz.gain.value = 1.1;
    for (const g of [MEZ.sfx, MEZ.amb, MEZ.mus, MEZ.voz]) g.connect(comp);
    MEZ.sfx.connect(MEZ.eco); MEZ.amb.connect(MEZ.eco);
    MEZ.ctx = c;
  }
  return MEZ;
}
// un sonido que sale de un punto del mundo: se oye del lado donde esta, mas bajito y apagado si esta lejos o atras
const _lv = new THREE.Vector3(), _lr = new THREE.Vector3();
function nodoLugar(x, y, z, alcance = 30, bus = "sfx") {
  const m = mezcla(); if (!m) return null;
  const ox = cine.activa ? camera.position.x : J.x, oz = cine.activa ? camera.position.z : J.z;
  const d = Math.hypot(x - ox, z - oz, (y - camera.position.y) * 0.5);
  const cerca = 1 - d / alcance; if (cerca <= 0.03) return 0;
  _lv.set(x - camera.position.x, 0, z - camera.position.z); const dl = _lv.length() || 1; _lv.divideScalar(dl);
  _lr.setFromMatrixColumn(camera.matrixWorld, 0); const pan = Math.max(-1, Math.min(1, _lv.dot(_lr))) * 0.8 * Math.min(1, dl / 2.5);
  _lr.setFromMatrixColumn(camera.matrixWorld, 2); const atras = Math.max(0, _lv.dot(_lr)) * Math.min(1, dl / 2.5);
  const c = audio, f = c.createBiquadFilter(), g = c.createGain();
  f.type = "lowpass"; f.frequency.value = 700 + 17000 * cerca * cerca * (1 - atras * 0.65);
  g.gain.value = Math.pow(cerca, 1.6);
  if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; f.connect(p); p.connect(g); } else f.connect(g);
  g.connect(m[bus]);
  return f;
}
function enLugar(x, y, z, fn, alcance = 30, bus = "sfx") {
  const n = nodoLugar(x, y, z, alcance, bus);
  if (n === 0) return;
  MEZ.lugar = n; try { fn(); } finally { MEZ.lugar = null; }
}
function bip(frec, dur = 0.12, tipo = "sine", vol = 0.18, cuando = 0, hasta = 0) {
  if (!audio || !OP.sonidos) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + cuando;
  o.type = tipo; o.frequency.setValueAtTime(frec, t);
  if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(MEZ.lugar || mezcla().sfx); o.start(t); o.stop(t + dur);
}
const sonido = {
  estrella: () => { bip(880, 0.12, "triangle"); bip(1320, 0.2, "triangle", 0.18, 0.09); },
  moneda: () => { bip(1250, 0.07, "square", 0.07); bip(1680, 0.16, "square", 0.07, 0.06); },
  salto: () => bip(420, 0.14, "sine", 0.12, 0, 640),
  espada: () => bip(520, 0.1, "sawtooth", 0.07, 0, 200),
  puf: () => { bip(180, 0.2, "square", 0.1); bip(520, 0.15, "triangle", 0.12, 0.1); },
  golpe: () => bip(150, 0.12, "square", 0.1),
  ay: () => bip(240, 0.25, "sawtooth", 0.12, 0, 110),
  mal: () => bip(160, 0.3, "square", 0.09, 0, 110),
  fiesta: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, 0.25, "triangle", 0.18, i * 0.13)),
  magia: () => [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 2093].forEach((f, i) => bip(f, 0.5, "sine", 0.1, i * 0.16)),
  lamida: () => bip(380, 0.16, "sine", 0.1, 0, 760),
  guau: () => { bip(520, 0.09, "square", 0.09, 0, 300); bip(560, 0.1, "square", 0.09, 0.14, 300); },
  timbre: () => { for (let i = 0; i < 6; i++) { bip(1320, 0.18, "triangle", 0.14, i * 0.16); bip(1760, 0.18, "sine", 0.08, i * 0.16); } },
  nota: (n) => bip([523, 659, 784, 1047][n] || 523, 0.3, "triangle", 0.16),
  raya: () => bip(180 + Math.random() * 160, 0.05, "triangle", 0.03),
  ohh: () => bip(300, 0.5, "sine", 0.12, 0, 620),
};
// ---------- sonidos grabados (ElevenLabs, juego/sonidos): si ya cargaron suenan esos; si no, los sintetizados de arriba ----------
const SON = { lista: null, bufs: new Map(), ult: {}, pre: false, baja: 0, calla: 0 };
// música de las escenas (salita, egreso, fin): si tiene algo, manda sobre la del lugar
let escenaMusica = "";
fetch("sonidos/lista.json").then((r) => (r.ok ? r.json() : null)).then((l) => { SON.lista = l; }).catch(() => {});
// Un minuto de música ocupa más de 20 MB una vez abierto: en el celular lo largo se abre con menos muestras
// (por el parlante no se nota) y el iPhone deja de cortar el sonido por falta de memoria.
const AHORRA = window.__LIVIANO || matchMedia("(pointer: coarse)").matches;
async function abrirAudio(datos, hz) {
  if (AHORRA && hz) try { return await new OfflineAudioContext(1, 1, hz).decodeAudioData(datos.slice(0)); } catch (e) {}
  return audio.decodeAudioData(datos);
}
// El iPhone deja el audio "suspended" o "interrupted" (una llamada, un aviso, un video, la pantalla apagada).
function despertarAudio() { if (audio && audio.state !== "running" && audio.state !== "closed" && !document.hidden) audio.resume().catch(() => {}); }
for (const ev of ["pointerdown", "touchend", "keydown"]) addEventListener(ev, despertarAudio, { capture: true, passive: true });
document.addEventListener("visibilitychange", despertarAudio); addEventListener("pageshow", despertarAudio);
function bufSon(arch) {
  if (!audio) return null;
  let e = SON.bufs.get(arch);
  if (!e) {
    e = { b: null }; SON.bufs.set(arch, e);
    fetch("sonidos/" + arch).then((r) => r.arrayBuffer()).then((d) => abrirAudio(d, /^(mus|amb)_/.test(arch) ? 24000 : 32000)).then((b) => { e.b = b; }).catch(() => { e.b = false; });
  }
  return e.b;
}
// volumen de cada efecto, para que se oigan parejos
const VOL_SON = { estrella: 0.5, moneda: 0.45, magia: 0.5, fiesta: 0.55, mal: 0.4, timbre: 0.6, ohh: 0.45, salto: 0.3, espada: 0.35, golpe: 0.45, ay: 0.45, puf: 0.45,
  raya: 0.15, aterriza: 0.3, guau_kira: 0.55, guau_lola: 0.5, lamida: 0.4, cofre: 0.6, arbusto: 0.3, vasija: 0.55, splash: 0.45, ui_toque: 0.25, ui_abrir: 0.3, ui_cerrar: 0.25,
  paso_pasto: 0.13, paso_tierra: 0.16, paso_piedra: 0.13, paso_madera: 0.17, paso_nieve: 0.17, paso_agua: 0.2, jingle_premio: 0.55, jingle_jefe: 0.6 };
// toca un efecto grabado (una variante distinta de la anterior); devuelve false si todavía no está
function tocarSon(id, vol = 1) {
  if (!audio || !OP.sonidos || !SON.lista) return false;
  if (!SON.pre) { SON.pre = true; for (const v of Object.values(SON.lista.sfx)) v.forEach(bufSon); }
  const v = SON.lista.sfx[id]; if (!v) return false;
  let i = Math.floor(Math.random() * v.length); if (v.length > 1 && i === SON.ult[id]) i = (i + 1) % v.length; SON.ult[id] = i;
  const b = bufSon(v[i]); if (!b) return false;
  const s = audio.createBufferSource(), g = audio.createGain(); s.buffer = b; s.playbackRate.value = 0.96 + Math.random() * 0.08;
  g.gain.value = (VOL_SON[id] ?? 0.45) * vol; s.connect(g).connect(MEZ.lugar || mezcla().sfx); s.start();
  if (id.startsWith("jingle")) { SON.baja = audio.currentTime + b.duration; SON.calla = performance.now() + 900; }  // la música se corre mientras suena la fanfarria
  return true;
}
// un audio largo que se repite sin corte: cada vuelta entra mientras la anterior se va apagando
function lazoSon(arch, destino, cruce = 2.5) {
  const L = { prox: 0, fuentes: [] };
  L.tick = () => {
    const b = bufSon(arch); if (!b) return;
    const ahora = audio.currentTime;
    if (L.prox && L.prox > ahora + 0.6) return;
    const cuando = L.prox && L.prox > ahora ? L.prox : ahora + 0.05, x = Math.min(cruce, b.duration / 4), fin = cuando + b.duration;
    const s = audio.createBufferSource(), g = audio.createGain(); s.buffer = b; s.connect(g).connect(destino);
    g.gain.setValueAtTime(0, cuando); g.gain.linearRampToValueAtTime(1, cuando + x); g.gain.setValueAtTime(1, fin - x); g.gain.linearRampToValueAtTime(0, fin);
    s.start(cuando); s.stop(fin + 0.05); L.prox = fin - x; L.fuentes.push(s);
    s.onended = () => { const k = L.fuentes.indexOf(s); if (k >= 0) L.fuentes.splice(k, 1); };
  };
  // parar y soltar el audio de la memoria (en el iPhone las músicas pesan)
  L.parar = () => { for (const s of L.fuentes) { try { s.stop(); } catch (e) {} } L.fuentes.length = 0; L.prox = 0; SON.bufs.delete(arch); };
  return L;
}
for (const k of ["estrella", "moneda", "magia", "fiesta", "mal", "timbre", "ohh", "salto", "espada", "golpe", "ay", "puf", "raya", "lamida"]) {
  const viejo = sonido[k]; sonido[k] = (...a) => tocarSon(k) || viejo(...a);
}
// si recién sonó una fanfarria, el festejo de siempre no se le encima
{ const f0 = sonido.fiesta; sonido.fiesta = (...a) => { if (performance.now() < SON.calla) return; f0(...a); }; }
const cartel = document.getElementById("mensaje");
let cartelHasta = 0;
// voces grabadas con ElevenLabs (juego/voces): si la línea está grabada suena el audio; si no, la voz del navegador
const HABLA = { mapa: null, bufs: new Map(), fuente: null, turno: 0 };
fetch("voces/mapa.json").then((r) => (r.ok ? r.json() : null)).then((m) => { HABLA.mapa = m; }).catch(() => {});
const claveVoz = (t) => String(t).replace(/💭/gu, "").replace(/\s+/g, " ").trim();
function archivoVoz(texto, quien) {
  const m = HABLA.mapa; if (!m) return null;
  const k = claveVoz(texto); return (quien && m[quien + "|" + k]) || m[k] || null;
}
function cargarVoz(arch) {
  let v = HABLA.bufs.get(arch);
  if (v) HABLA.bufs.delete(arch); // vuelve a entrar como la más reciente
  else v = fetch("voces/" + arch).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => abrirAudio(b, 24000)).catch(() => { HABLA.bufs.delete(arch); return null; });
  HABLA.bufs.set(arch, v);
  // Quedan solo las últimas: todas abiertas pasaban los 400 MB.
  while (HABLA.bufs.size > (AHORRA ? 6 : 24)) HABLA.bufs.delete(HABLA.bufs.keys().next().value);
  return v;
}
function callar() {
  HABLA.turno++; HABLA.grabada = false; HABLA.muestras = null;
  if (HABLA.fuente) { try { HABLA.fuente.stop(); } catch (e) {} HABLA.fuente = null; }
  try { speechSynthesis.cancel(); } catch (e) {}
}
function voz(texto, tono = 1.25, ritmo = 0.95, quien = "") {
  if (!OP.voz) return;
  callar();
  const arch = audio && archivoVoz(texto, quien);
  if (!arch) return vozNavegador(texto, tono, ritmo);
  const turno = HABLA.turno;
  cargarVoz(arch).then((buf) => {
    if (turno !== HABLA.turno) return;
    if (!buf || !mezcla()) return vozNavegador(texto, tono, ritmo);
    despertarAudio();
    const s = audio.createBufferSource(); s.buffer = buf; s.connect(MEZ.voz);
    HABLA.grabada = true; HABLA.muestras = buf.getChannelData(0);
    HABLA.comienzo = audio.currentTime; s.start(HABLA.comienzo);
    HABLA.fuente = s; s.onended = () => { if (HABLA.fuente === s) HABLA.fuente = null; };
  });
}
function vozNavegador(texto, tono, ritmo) {
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto.replace(/[^\p{L}\p{N}\s.,:¡!¿?]/gu, ""));
    u.lang = "es-AR"; u.pitch = tono; u.rate = ritmo;
    const vs = speechSynthesis.getVoices();
    const v = vs.find((x) => x.lang === "es-AR") || vs.find((x) => x.lang.startsWith("es"));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) {}
}
// Chispa (la estrellita compañera) dice las cosas; lo mismo no se repite enseguida
const dichos = new Map();
let chispaHabla = null;
function decir(texto, tono = 1.6, siempre = false) {
  const ahora = performance.now();
  if (!siempre && dichos.get(texto) > ahora) return;
  dichos.set(texto, ahora + 60000);
  // si empieza con 💭 lo piensa Santino (su carita y su voz); si no, lo dice Chispa
  const piensa = texto.startsWith("💭");
  const t = piensa ? texto.replace(/^💭\s*/u, "") : texto;
  cartel.textContent = t; cartel.classList.toggle("piensa", piensa); cartel.style.opacity = 1;
  cartelHasta = ahora + 2600 + t.length * 60;
  if (piensa) voz(t, VOCES["Santino 💭"][0], VOCES["Santino 💭"][1], "Santino 💭");
  else { if (chispaHabla) chispaHabla(t); voz(t, tono, 1.05, "Chispa"); }
}
// una pista que se dice una sola vez en todo el juego (despues queda en el boton de ayuda)
function decirUnaVez(texto) { if (window.__AVION?.volando) return; if (dichos.has("1:" + texto)) return; dichos.set("1:" + texto, Infinity); decir(texto); }

// ---------- dialogos ----------
const elDlg = document.getElementById("dialogo"), elDlgQuien = elDlg.querySelector("b"), elDlgTexto = elDlg.querySelector("span"), elDlgRet = elDlg.querySelector(".ret");
// la carita de quien habla, para que Santino sepa quien es aunque no lea
const RETRATOS = { Santino: "ret_santino", "Papá": "ret_papa", "Mamá": "ret_mama", Abuelo: "ret_abuelo", Abuela: "ret_abuela", "Tío": "ret_tio", "Seño": "ret_seno",
  Martina: "ret_martina", Alena: "ret_alena", "Tobías": "ret_tobias", Kiosquero: "ret_kiosquero", "Don Kiosco": "ret_kiosquero", Nube: "ret_nube", "La Nube": "ret_nube",
  "Nube de los Nervios": "ret_nube", "La Nube de los Nervios": "ret_nube", Kira: "ret_kira", Lola: "ret_lola", Chispa: "ret_chispa",
  Garabato: "ret_garabato", Trompo: "ret_trompo", "Borrón Gigante": "ret_gigante", "Gólem Contador": "ret_golem" };
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
// tono y velocidad de la voz de cada personaje
const VOCES = { "Nube de los Nervios": [0.45, 0.8], "Seño": [1.4, 0.95], "Santino": [1.9, 1.05], "Santino 💭": [1.9, 0.95], "Mamá": [1.25, 0.95], "Papá": [0.75, 0.95], "Abuela": [1.05, 0.85],
  "Abuelo": [0.55, 0.85], "Tío": [0.9, 1.05], "Ramiro": [1.7, 1.1], "Martina": [2, 1.05], "Todos": [1.8, 1.1], "Kiosquero": [0.85, 1], "Chispa": [1.6, 1.05] };
const dlg = { cola: [], abierto: false, desde: 0, fin: null, alHablar: null };
function hablar(lineas) {
  if (audio && HABLA.mapa) for (const l of lineas) { const a = archivoVoz(l[1], l[0]); if (a) cargarVoz(a); }
  return new Promise((res) => { dlg.cola = lineas.slice(); dlg.fin = res; dlg.abierto = true; cartel.style.opacity = 0; sigLinea(); });
}
function sigLinea() {
  const l = dlg.cola.shift();
  const silabas=document.getElementById("nombre-santi");
  if(silabas)silabas.hidden=!(l?.[0]==="Martina" && l[1].includes("SAN-TI-NO"));
  if (!l) {
    dlg.abierto = false; elDlg.style.display = "none";
    callar();
    const f = dlg.fin; dlg.fin = null; if (f) f();
    return;
  }
  elDlg.style.display = "block"; elDlgQuien.textContent = l[0]; elDlgTexto.textContent = l[1];
  const ret = RETRATOS[l[0]]; elDlg.classList.toggle("con-ret", !!ret); if (ret) elDlgRet.style.backgroundImage = `url(hud/${ret}.webp)`;
  const v = VOCES[l[0]] || [1.2, 0.95]; voz(l[1], v[0], v[1], l[0]);
  bip(300 + v[0] * 260, 0.06, "triangle", 0.08);
  if (dlg.alHablar) dlg.alHablar(l[0]);
  if (dlg.alLinea) dlg.alLinea(l[0]);
  dlg.desde = performance.now();
}
function avanzarDlg() { if (dlg.abierto && performance.now() - dlg.desde > 400) sigLinea(); }
// el click que cierra un dialogo no tiene que pegar ni volver a hablar: dlg.clic le avisa a los controles
addEventListener("pointerdown", e => {
  // El botón no puede avanzar el diálogo en captura y saltar otra escena en el mismo toque.
  if(e.target.closest?.("#saltar,#volver-cuento,#auto-cuento"))return;
  dlg.clic = dlg.abierto; avanzarDlg();
}, true);

