// Prueba automática de "La aventura de Santino".
// Se abre con ?prueba en la dirección (por ejemplo http://127.0.0.1:8137/juego/?prueba).
// Usa una partida y opciones aparte ("santino-prueba"), así que nunca toca la partida de Santino.
// Recorre el juego solo, como un robot, y muestra una tabla con lo que anduvo y lo que no.

const FASE = "santino-prueba-fase";
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const errores = [];
addEventListener("error", (e) => errores.push(String(e.message)));
addEventListener("unhandledrejection", (e) => errores.push("promesa: " + String((e.reason && e.reason.message) || e.reason)));

// primera vez: se arma una partida de prueba (Santino con los cinco objetos) y se vuelve a cargar
if (!sessionStorage.getItem(FASE)) {
  localStorage.setItem("santino-prueba", JSON.stringify({
    intro: true, tut: true, papaHablo: true, espada: true, mochila: true, mapa: true, capa: true, reloj: true,
    zonas: ["bosque", "valle", "montes", "pueblo", "laguna", "torre"],
  }));
  localStorage.setItem("santino-prueba-opciones", JSON.stringify({ musica: false, voz: false, sonidos: false, dif: 1, difElegida: true, calidad: "auto" }));
  sessionStorage.setItem(FASE, "1");
  sessionStorage.setItem("santino-directo", "1");
  location.reload();
} else {
  sessionStorage.removeItem(FASE);
  correr();
}

// ---------- tablero en pantalla ----------
function tablero() {
  const el = document.createElement("div");
  el.id = "prueba";
  el.style.cssText = "position:fixed;left:8px;top:8px;z-index:99;max-height:94vh;overflow:auto;background:rgba(20,24,40,.88);color:#fff;font:12px/1.35 system-ui,sans-serif;padding:8px 12px;border-radius:10px;min-width:280px;pointer-events:auto";
  el.innerHTML = "<b style='font-size:14px'>Prueba automática</b><div id='prueba-l'></div><div id='prueba-fin' style='margin-top:6px;font-weight:bold'></div>";
  document.body.appendChild(el);
  el.style.pointerEvents = "none"; // la lista crece y no tiene que tapar los botones que se prueban
  return el.querySelector("#prueba-l");
}

async function correr() {
  const t0 = performance.now();
  while (!window.__juego && performance.now() - t0 < 30000) await esperar(200);
  const g = window.__juego;
  const lista = tablero();
  const resultados = [];
  window.__prueba = { fin: false, resultados, errores };
  if (!g) { lista.textContent = "El juego no arrancó."; window.__prueba.fin = true; return; }
  // la partida de Santino no se tiene que tocar: se compara al final
  const deSantino = localStorage.getItem("santino-aventura-v3");
  await esperar(4000);

  const paso = async (nombre, fn) => {
    const fila = document.createElement("div"); fila.textContent = "⏳ " + nombre; lista.appendChild(fila);
    const e0 = errores.length, t = performance.now();
    let ok = false, detalle = "";
    try { const r = await Promise.race([fn(), esperar(40000).then(() => { throw new Error("tardó demasiado"); })]); ok = r === true || (Array.isArray(r) && r[0] === true); detalle = Array.isArray(r) ? r[1] : ""; }
    catch (e) { detalle = String(e.message || e); }
    if (errores.length > e0) { ok = false; detalle = (detalle ? detalle + " · " : "") + "error: " + errores[e0]; }
    const s = ((performance.now() - t) / 1000).toFixed(1);
    fila.textContent = `${ok ? "✅" : "❌"} ${nombre}${detalle ? " — " + detalle : ""} (${s} s)`;
    fila.style.color = ok ? "#b8f5b0" : "#ffb0a8";
    resultados.push({ nombre, ok, detalle });
  };
  const J = g.J, P = g.P;
  // espera a que no haya escena, diálogo ni pausa (si no, Santino no se mueve)
  const libre = async (max = 20000) => {
    const t = performance.now();
    while (performance.now() - t < max) { const e = g.estado(); if (e.jugando && !e.pausa && !e.dlg && !g.cine.activa && !g.PAUSA.abierta) return true; await esperar(200); }
    return false;
  };
  const ir = async (x, z, mirarX, mirarZ, ms = 1500) => {
    await libre();
    J.x = x; J.z = z; J.alto = 0; J.vy = 0; J.inmune = 999;
    J.rumbo = Math.atan2(mirarX - x, mirarZ - z); g.cam.yaw = J.rumbo + Math.PI; g.cam.libre = 0;
    await esperar(ms);
  };
  const pegar = async (ms = 700) => { g.pulso.ataque = true; await esperar(ms); };
  const tierra = (x, z) => { // un lugar seco y libre cerca de (x, z)
    for (let r = 0; r < 40; r += 2) for (let a = 0; a < 6.28; a += 0.5) {
      const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (g.aguaEn && g.aguaEn(px, pz)) continue;
      if (g.colisiones.some((c) => Math.hypot(c.x - px, c.z - pz) < (c.r || 1) + 1.2)) continue;
      return [px, pz];
    }
    return [x, z];
  };

  await paso("El juego carga sin errores", async () => [errores.length === 0 && g.estado().jugando, errores[0] || ""]);
  await paso("Compañeros con gestos y accesorios independientes", async () => {
    const pesos = new Set(), ids = new Set();
    for(const n of g.companeros) {
      const u=n.userData;
      await u.listo;
      const id=u.nombre.normalize("NFD").replace(/[^A-Za-z]/g,"").toLowerCase();
      ids.add(id);
      const cara=u.bordes?.[0]?.morphTargetInfluences;
      if (!u.rostro?.tick || cara?.length!==7 || !cara.every(Number.isFinite) || pesos.has(cara)) return [false,u.nombre+" · expresión"];
      pesos.add(cara);
      for(const bone of ["Head","Spine02"]) if(u.modelo.getObjectByName(id+"_"+bone)?.parent.name!==bone) return [false,u.nombre+" · "+bone];
    }
    return [ids.size===7, ids.size+" personajes en "+pesos.size+" modelos"];
  });
  await paso("Sale de la cueva", async () => { if (g.enCueva()) { await g.salirCueva(); await esperar(1500); } const ok = await libre(); return [!g.enCueva() && ok, ok ? "" : "quedó una escena abierta"]; });
  await paso("Camina hacia adelante", async () => {
    await ir(0, 5, 0, -20, 800); J.inmune = 0;
    const x0 = J.x, z0 = J.z; g.teclas.add("KeyW"); await esperar(1300); g.teclas.delete("KeyW"); await esperar(200);
    const d = Math.hypot(J.x - x0, J.z - z0); return [d > 2, `${d.toFixed(1)} m`];
  });
  await paso("Camina, corre y rueda con su animación", async () => {
    await ir(0, 5, 0, -20, 600); J.inmune = 0; await esperar(100); g.teclas.add("KeyW"); await esperar(700); const camina = g.anim();
    g.teclas.add("ShiftLeft"); await esperar(500); const corre = g.anim();
    g.teclas.delete("ShiftLeft"); g.teclas.delete("KeyW"); await esperar(500); const quieto = g.anim();
    J.rueda = 0.45; let vuelta = 0; for (let i = 0; i < 12; i++) { await esperar(30); vuelta = Math.max(vuelta, Math.abs(g.santino.rotation.x)); }
    await esperar(700); const queda = Math.abs(g.santino.rotation.x);
    return [camina === "caminar" && corre === "correr" && quieto === "quieto" && vuelta > 1.5 && queda < 0.2, `${camina}, ${corre}, ${quieto}, giró ${vuelta.toFixed(1)}, quedó en ${queda.toFixed(2)}`];
  });
  await paso("Salta", async () => {
    await ir(0, 5, 0, -20, 600); let alto = 0; g.pulso.salto = true;
    for (let i = 0; i < 20; i++) { await esperar(40); alto = Math.max(alto, J.alto); }
    await esperar(600); return [alto > 0.6, `${alto.toFixed(2)} m`];
  });
  await paso("Kira y Lola lo siguen", async () => {
    await ir(0, 5, 0, -20, 500); g.teclas.add("KeyW"); await esperar(2500); g.teclas.delete("KeyW"); await esperar(2500);
    const dk = g.kira.position.distanceTo(g.santino.position), dl = g.lola.position.distanceTo(g.santino.position);
    return [dk < 8 && dl < 8, `Kira a ${dk.toFixed(1)} m, Lola a ${dl.toFixed(1)} m`];
  });
  await paso("Rompe una vasija con la espada", async () => {
    const v = g.MUNDO.vasijas.filter((v) => v.piso == null && !v.rota && !v.oro).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))[0];
    await ir(v.x, v.z + 1.4, v.x, v.z, 1200); await pegar(900); return [v.rota, ""];
  });
  await paso("Corta el pasto alto", async () => {
    const m = g.MUNDO.parches[0].matas.find((m) => !m.cortada);
    await ir(m.x, m.z + 1.3, m.x, m.z, 1000); await pegar(800); return [m.cortada, ""];
  });
  await paso("Junta una moneda", async () => {
    await ir(0, 5, 0, -20, 600); const antes = P.monedas; g.tirar("moneda", J.x, J.z - 1.2, true);
    g.teclas.add("KeyW"); await esperar(700); g.teclas.delete("KeyW"); await esperar(1200);
    const late = document.getElementById("figuritas").classList.contains("late") || P.monedas > antes;
    return [P.monedas > antes && late, `${antes} → ${P.monedas}`];
  });
  await paso("Lo lastiman y los corazones tiemblan", async () => {
    J.inmune = 0; J.rueda = 0; const antes = J.vidas; g.herir(1, 0, 1); await esperar(100);
    const tiembla = document.getElementById("corazones").classList.contains("pierde");
    const ok = J.vidas < antes && tiembla; J.vidas = antes; await esperar(1800); return [ok, `${antes} → ${antes - 1}`];
  });
  await paso("La pausa abre y cierra", async () => {
    J.inmune = 999; g.PAUSA.abrir(); await esperar(500);
    const abierta = document.getElementById("pausa-pan").classList.contains("abierta");
    const texto = document.getElementById("p-cuenta").textContent;
    g.PAUSA.cerrar(); await esperar(300);
    return [abierta && !g.PAUSA.abierta && /de 6/.test(texto), ""];
  });
  await paso("Calidad de imagen Alta, Media y Baja", async () => {
    const r = [];
    for (const n of [0, 1, 2]) { g.elegirCalidad(n); await esperar(500); r.push(`${["Alta", "Media", "Baja"][n]} ×${g.renderer.getPixelRatio()}`); }
    g.elegirCalidad("auto"); await esperar(300);
    return [g.OP.calidad === "auto", r.join(", ")];
  });
  await paso("Sube al crayón y abre el cofre", async () => {
    const cr = g.MUNDO.lugares.crayon, E = cr.escalones;
    const salta = async (desde, hacia) => {
      J.x = desde[0]; J.z = desde[1]; J.alto = 0; J.vy = 0; J.rumbo = Math.atan2(hacia[0] - desde[0], hacia[1] - desde[1]); g.cam.yaw = J.rumbo + Math.PI; g.cam.libre = 0;
      await esperar(400); g.pulso.salto = true; g.teclas.add("KeyW"); await esperar(600); g.teclas.delete("KeyW"); await esperar(600);
    };
    const a = Math.atan2(E[0][1] - cr.z, E[0][0] - cr.x);
    await ir(cr.x + Math.cos(a) * 6, cr.z + Math.sin(a) * 6, E[0][0], E[0][1], 800);
    await salta([J.x, J.z], E[0]);
    for (let k = 0; k < E.length - 1; k++) await salta([E[k][0], E[k][1]], E[k + 1]);
    await salta([E[E.length - 1][0], E[E.length - 1][1]], [cr.x, cr.z]); await esperar(2500);
    const arriba = g.suelo(J.x, J.z) + J.alto - cr.top;
    return [(P.tesoros || []).includes("cima") && Math.abs(arriba) < 0.3, `altura ${arriba.toFixed(2)}`];
  });
  await paso("Del crayón se sale caminando", async () => {
    const cr = g.MUNDO.lugares.crayon, trabado = [];
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      J.x = cr.x + c * 2.3; J.z = cr.z + s * 2.3; J.alto = J.vy = J.ex = J.ez = 0; g.cam.yaw = Math.atan2(-c, -s); g.cam.libre = 3;
      await esperar(60); g.teclas.add("KeyW"); await esperar(1500); g.teclas.delete("KeyW");
      if (Math.hypot(J.x - cr.x, J.z - cr.z) < 5.2) trabado.push(Math.round(a * 57.3) + "°");
    }
    // El primer escalón es bajo y sigue siendo macizo: ese lado se salta.
    return [trabado.length <= 1, trabado.length ? "no sale por " + trabado.join(", ") : "sale por los 12 lados"];
  });
  await paso("Las estrellas llevan a Michi hasta Lucía", async () => {
    const claves = ["papaHablo", "espada", "mochila", "mapa", "capa", "reloj", "vioEstrella", "martinaHablo", "campana", "llavePueblo", "llaveLaguna", "torre", "final", "regla", "lapiz", "fin1", "jefeValle", "portonValle"], antes = claves.map((k) => P[k]), enc = P.enc["Lucía"], x = J.x, z = J.z;
    const S = g.bosqueTest.SENDEROS, e = g.MAS.ENC.find((q) => q.nombre === "Lucía"), sig = e.siguiendo;
    for (const k of claves) P[k] = !["torre", "final"].includes(k);
    P.enc["Lucía"] = { paso: 1, tengo: [], rescatado: true }; e.siguiendo = true;
    let mal = "";
    for (const [px, pz] of [[245, -48], [231, -48], [225.5, -51.2]]) { J.x = px; J.z = pz; const d = S.guia(); if (!d || Math.hypot(d[0] - 228, d[1] + 48.7) > 1.5) mal = `desde ${px} manda a ${d}`; }
    claves.forEach((k, i) => (P[k] = antes[i])); if (enc) P.enc["Lucía"] = enc; else delete P.enc["Lucía"]; e.siguiendo = sig; J.x = x; J.z = z;
    return [!mal, mal];
  });
  await paso("El avión de papel vuela del Pueblo a la Laguna", async () => {
    const A = g.bosqueTest.AVION, claves = ["campana", "llavePueblo", "llaveLaguna", "torre", "final", "vuelos"], antes = claves.map((k) => P[k]), x = J.x, z = J.z, mon = P.monedas;
    P.campana = P.llavePueblo = true; P.llaveLaguna = P.torre = P.final = false; P.vuelos = [];
    const [a, b] = A.paradas; J.x = a.x - 1.5; J.z = a.z; J.alto = J.vy = J.ex = J.ez = 0; await esperar(300);
    let mal = A.cerca() ? "" : "no ofrece subir", alto = 0;
    A.volar(); const t = performance.now(); await esperar(300);
    while (A.volando && performance.now() - t < 30000) { alto = Math.max(alto, J.alto); if (g.PERRAS_AYUDAN.tranquilo()) mal = "Kira y Lola avisan cosas del piso en pleno vuelo"; await esperar(100); }
    if (!mal && (Math.hypot(J.x - b.x, J.z - b.z) > 4.5 || J.alto > 0.1 || alto < 15 || document.body.classList.contains("volando"))) mal = `quedó en ${J.x.toFixed(0)}, ${J.z.toFixed(0)}, subió ${alto.toFixed(0)}`;
    if (!mal && A.cerca()) mal = "ofrece volver sin haberse alejado";
    claves.forEach((k, i) => (P[k] = antes[i])); P.monedas = mon; J.x = x; J.z = z; J.alto = 0; await esperar(300);
    return [!mal, mal || `subió ${alto.toFixed(0)} m`];
  });
  await paso("Con las dos llaves, el avión llega a la Torre", async () => {
    const A = g.bosqueTest.AVION, claves = ["campana", "llavePueblo", "llaveLaguna", "torre", "final", "torrePiso", "vuelos"], antes = claves.map((k) => P[k]), x = J.x, z = J.z, mon = P.monedas;
    const a = A.paradas.find((p) => p.id === "pueblo-torre"), b = a.otra; let mal = "";
    P.campana = P.llavePueblo = true; P.llaveLaguna = P.torre = P.final = false; P.torrePiso = 0; P.vuelos = [];
    J.x = a.x - 1.5; J.z = a.z; J.alto = J.vy = J.ex = J.ez = 0; await esperar(300);
    if (A.cerca()) mal = "ofrece ir a la Torre sin las dos llaves";
    P.llaveLaguna = true; await esperar(300);
    if (!mal && !A.cerca()) mal = "no ofrece subir con las dos llaves";
    if (!mal && !A.parada([-11, -286])) mal = "la guía no manda al avión";
    A.volar(); const t = performance.now(); await esperar(300);
    while (A.volando && performance.now() - t < 30000) await esperar(100);
    if (!mal && (Math.hypot(J.x - b.x, J.z - b.z) > 4.5 || J.alto > 0.1)) mal = `quedó en ${J.x.toFixed(0)}, ${J.z.toFixed(0)}`;
    claves.forEach((k, i) => (P[k] = antes[i])); P.monedas = mon; J.x = x; J.z = z; J.alto = 0; await esperar(300);
    return [!mal, mal || "bajó al pie del puente"];
  });
  await paso("El morral aparece recién con el regalo de mamá", async () => {
    const { MORRAL } = g.bosqueTest, antes = P.mochila, mal = [];
    for (const si of [false, true]) { P.mochila = si; await esperar(250); if (MORRAL.morral.visible !== si || MORRAL.correa.visible !== si) mal.push(si ? "no aparece" : "ya lo tiene"); }
    P.mochila = antes; await esperar(150);
    return [!mal.length, mal.join()];
  });
  await paso("Los trajes se ganan, se ponen y se guardan", async () => {
    const { TRAJES } = g.bosqueTest, claves = ["traje", "trajes", "secretos", "mesas", "kermes", "figus", "vuelos", "letras", "final", "dino"], antes = claves.map((k) => P[k]), mal = [];
    await TRAJES.bajar(); const lista = (n) => Array.from({ length: n }, (_, i) => "x" + i), T = (id) => TRAJES.uno(id);
    P.trajes = []; P.secretos = []; P.mesas = []; P.kermes = []; P.figus = []; P.vuelos = []; P.letras = 0; P.final = P.dino = false;
    if (TRAJES.elegir("pirata")) mal.push("se pone uno sin ganarlo");
    for (const [id, k, poco, todo] of [["pirata", "secretos", lista(2), lista(3)], ["chef", "mesas", lista(9), lista(10)], ["campeon", "kermes", lista(10), lista(11)], ["mago", "figus", lista(11), lista(12)], ["astronauta", "vuelos", lista(5), lista(6)], ["dino", "dino", false, true]]) {
      const listo = () => { const [a, b] = T(id).van(); return a >= b; };
      P[k] = poco; if (listo()) mal.push(id + " antes de tiempo"); P[k] = todo; if (!listo()) mal.push(id + " no se gana");
    }
    P.letras = 11; if (T("primaria").van()[0] >= 11) mal.push("guardapolvo antes del final"); P.final = true; if (T("primaria").van()[0] < 11) mal.push("guardapolvo no se gana");
    P.trajes = TRAJES.LISTA.slice(1).map((t) => t.id);
    for (const t of TRAJES.LISTA) {
      TRAJES.elegir(t.id); await esperar(120);
      const falta = (t.piezas || []).filter((n) => !TRAJES.puestas.get(n)?.visible), sobra = [...TRAJES.puestas].filter(([n, p]) => p.visible && !t.piezas?.includes(n)).map(([n]) => n);
      if (falta.length || sobra.length) mal.push(`${t.id}: falta ${falta} sobra ${sobra}`);
      if (JSON.parse(localStorage.getItem("santino-prueba")).traje !== t.id) mal.push(t.id + " no se guardó");
      if (!(await fetch(`hud/tr_${t.id}.webp`, { method: "HEAD" })).ok) mal.push("sin dibujo: " + t.id);
    }
    claves.forEach((k, i) => (P[k] = antes[i])); TRAJES.vestirse(TRAJES.uno(TRAJES.actual()));
    return [!mal.length, mal.join(" · ") || `${TRAJES.LISTA.length} trajes`];
  });
  await paso("Después del final se arma PRIMER GRADO", async () => {
    const { LETRAS, SENDEROS: S, alturas: { suelo } } = g.bosqueTest, claves = ["final", "torre", "campana", "llavePueblo", "llaveLaguna", "letras", "traje", "trajes"], antes = claves.map((k) => P[k]), x = J.x, z = J.z, mon = P.monedas, mal = [];
    P.final = P.torre = P.campana = P.llavePueblo = P.llaveLaguna = true; P.letras = 0; P.trajes = ["primaria"];
    for (let i = 0; i < 11; i++) {
      const d = LETRAS.destino(); if (!d) { mal.push("sin destino " + i); break; }
      J.x = d[0] + 14; J.z = d[1]; if (!S.guia()) mal.push("sin guía a la letra " + i);
      J.x = d[0]; J.z = d[1]; J.alto = J.vy = 0; const t = performance.now(); while (P.letras === i && performance.now() - t < 3000) await esperar(60);
      if (P.letras !== i + 1) { mal.push(`no juntó la ${LETRAS.PALABRA[i]} (${i})`); P.letras = i + 1; }
    }
    if (LETRAS.activa() || LETRAS.destino() || P.monedas < mon + 50) mal.push("no terminó");
    claves.forEach((k, i) => (P[k] = antes[i])); P.monedas = mon; J.x = x; J.z = z; J.alto = 0; await esperar(300);
    return [!mal.length, mal.join(" · ") || "las 11 letras"];
  });
  await paso("Nadie se hunde en los caminos", async () => {
    const { suelo, hT, CAMINITOS } = g.bosqueTest.alturas, mal = []; let n = 0;
    for (const c of CAMINITOS) for (const [x, z] of c) { if (z < -245 || z > -12 || x < -180 || x > 238) continue; n++; if (suelo(x, z) < hT(x, z) + 0.12) mal.push(`${x.toFixed(0)},${z.toFixed(0)}`); }
    return [n > 30 && !mal.length, mal.length ? "se hunde en " + mal.join(" ") : `${n} puntos`];
  });
  await paso("Están los catorce videos y uno se ve y se puede saltar", async () => {
    const V = g.bosqueTest.VIDEO, faltan = [];
    for (const n of ["apertura", "garabato", "borron", "trompo", "nube", "escuela", "cueva", "familia", "golem", "pueblo", "laguna", "fiesta", "navidad", "pelicula"]) if (!(await fetch(`videos/${n}.mp4`, { method: "HEAD" })).ok) faltan.push(n);
    if (faltan.length) return [false, "faltan: " + faltan];
    V.forzar = true; let tapo = false;
    const fin = V.ver("garabato", { tapado: () => (tapo = true) }), t = performance.now();
    while (!V.cubierto && performance.now() - t < 9000) await esperar(100);
    const vio = V.cubierto; await esperar(300); document.getElementById("v-saltar").click();
    const como = await fin; V.forzar = false;
    return [vio && tapo && como === "salto" && !V.activo && !V.etiqueta.currentTime, `${vio ? "se vio" : "no se vio"}, ${como}`];
  });
  await paso("Videos e imágenes se abre con el avance", async () => {
    const { GALERIA: G, VIDEO: V } = g.bosqueTest, claves = ["intro", "fin1", "jefeBosque", "jefeMontana", "jefeValle", "regla", "llavePueblo", "llaveLaguna", "notasTorre", "final", "videos", "galeria", "vistosGaleria"], antes = claves.map((k) => P[k]), mal = [];
    const abiertos = (l) => G.LISTAS[l].filter((f) => f.si()).map((f) => f.id), ver = (que, v, i) => { const a = [abiertos("videos").length, abiertos("imagenes").length]; if (a[0] !== v || a[1] !== i) mal.push(`${que}: ${a}`); };
    const poner = (o) => { claves.forEach((k) => (P[k] = ["videos", "galeria", "vistosGaleria"].includes(k) ? [] : false)); Object.assign(P, o); };
    for (const l of ["videos", "imagenes"]) for (const f of G.LISTAS[l]) for (const r of [f.mini && `galeria/mini/${f.mini}.webp`, f.tipo === "i" && `galeria/${f.id}.webp`]) if (r && !(await fetch(r, { method: "HEAD" })).ok) mal.push("falta " + r);
    poner({ intro: true }); ver("nueva", 3, 4);
    poner({ intro: true, fin1: true, jefeBosque: true, jefeMontana: true, regla: true, jefeValle: true }); ver("a la mitad", 8, 9);
    V.encontrar("nube"); V.encontrar("laguna"); ver("al encontrar a la Nube", 9, 10);
    poner({ intro: true, llavePueblo: true, llaveLaguna: true }); ver("con las llaves", 5, 6);
    G.abrir(); await G.tocar("v.pelicula"); if (V.activo || P.vistosGaleria.length) mal.push("la película se abrió con candado");
    await G.tocar("imagenes"); await G.tocar("i.salita"); if (P.vistosGaleria.join() !== "i.salita") mal.push("no sacó la estrellita"); G.cerrar();
    if (V.etiqueta.style.transform || !document.getElementById("v-lados").hidden) mal.push("el video quedó agrandado");
    if (document.querySelector("#galeria .ficha") || !document.getElementById("galeria").hidden) mal.push("no cerró");
    poner({ intro: true, final: true, fin1: true, jefeBosque: true, jefeMontana: true, jefeValle: true, regla: true, llavePueblo: true, llaveLaguna: true }); ver("terminada", 14, 14);
    V.forzar = true;
    const saltar = async () => { const t = performance.now(); while (!V.cubierto && performance.now() - t < 9000) await esperar(80); document.getElementById("v-saltar").click(); };
    G.abrir(); G.tocar("v.pelicula"); await saltar(); await esperar(700); if (G.pestana !== "videos" || document.getElementById("galeria").hidden || V.etiqueta.getAttribute("src")) mal.push("no volvió a la pestaña"); G.cerrar();
    const h = V.historia("pueblo"); await saltar(); if ((await h) !== "salto" || !P.videos.includes("pueblo") || (await V.historia("pueblo")) !== "falla") mal.push("la historia no lo cuenta una sola vez");
    const e = G.estreno(); await esperar(200); document.querySelector('#estreno [data-e="no"]')?.click(); await e; if (document.getElementById("estreno")) mal.push("quedó el festejo");
    V.forzar = false; claves.forEach((k, i) => (P[k] = antes[i])); G.insignia(); await esperar(300);
    return [!mal.length, mal.join(" · ") || "nueva, a la mitad y terminada"];
  });
  await paso("Si falta un video, el juego sigue enseguida", async () => {
    const V = g.bosqueTest.VIDEO, carpeta = V.carpeta, t = performance.now(); let tapo = false;
    V.forzar = true; V.carpeta = "no-existe/";
    const como = await V.ver("nube", { tapado: () => (tapo = true) }), ms = Math.round(performance.now() - t);
    V.forzar = false; V.carpeta = carpeta;
    return [como === "falla" && tapo && ms < 3000 && !V.activo && !V.cubierto, `${como} en ${ms} ms`];
  });
  const antesTorre={torre:P.torre,torrePiso:P.torrePiso,torreCofres:P.torreCofres?.slice(),
    torreKira:P.torreKira,torreSol:P.torreSol,enTorre:P.enTorre,llaveGrande:P.llaveGrande,llaveChica:P.llaveChica};
  await paso("Torre: espada de fuego y antorchas", async () => {
    g.DUN.malos.forEach((b) => { b.muere = -1; b.g.visible = false; });
    g.DUN.entrar(0); await esperar(2500);
    const bs = g.MUNDO.braseros.filter((b) => b.piso === 0), frente = async (b) => { J.x = b.x; J.z = b.z + 1.5; J.alto = 0; J.rumbo = Math.PI; await esperar(500); await pegar(700); };
    await frente(bs.find((b) => b.prendido));
    const fuego = g.MUNDO.fuego > 0;
    for (const b of bs.filter((b) => !b.prendido)) await frente(b);
    await esperar(1500); const cf = g.MUNDO.cofres.find((c) => c.id === "antorchas"); J.x = cf.x; J.z = cf.z - 1.2; J.alto = 0; await esperar(2500);
    return [fuego && bs.every((b) => b.prendido) && (P.tesoros || []).includes("antorchas"), ""];
  });
  // Verificamos los eventos del juego usando solo la partida de prueba.
  const dun=g.DUN, cajaT=()=>JSON.parse(localStorage.getItem("santino-prueba"));
  const esperarT=async(fn,ms=5500)=>{
    const fin=performance.now()+ms;
    while(!fn()&&performance.now()<fin)await esperar(90);
    return !!fn();
  };
  await paso("Torre · el cofre y su llave se guardan juntos",async()=>{
    dun.malos.forEach(b=>{b.muere=-1;b.g.visible=false});
    await ir(-150,149.9,-150,149,360);
    const datos=cajaT();
    await libre();
    return [datos.llaveChica&&datos.torreCofres.includes(0)&&datos.enTorre,""];
  });
  const llegarAlPortal=async()=>{
    await ir(-150,144.3,-150,142.4,420);
    await ir(-150,142.6,-150,142.4,380);
    return dun.subida;
  };
  const brincarT=async (n,piso)=>{
    g.pulso.salto=true;
    return esperarT(()=>n===3?!dun.subida&&dun.piso===piso&&!g.estado().pausa:P.escaleraTorre===n);
  };
  await paso("Torre · reanudar en el segundo engranaje",async()=>{
    if(!await llegarAlPortal()||!await brincarT(1,1))return [false,"No subió"];
    const q=cajaT(),x=J.x,z=J.z;
    J.x+=2;J.z-=1;
    const retomo=dun.retomar();
    return [q.torrePiso===1&&q.escaleraTorre===1&&retomo&&Math.hypot(x-J.x,z-J.z)<.01&&J.alto===0,""];
  });
  await paso("Torre · tres campanadas y llegada a SOL", async()=>{
    const ok=await brincarT(2,1)&&await brincarT(3,1);
    return [ok&&dun.palabra==="SOL"&&g.suelo(J.x,J.z)===52&&cajaT().escaleraTorre===undefined,""];
  });
  await paso("Torre · leer en orden y volver al inicio de LUNA",async()=>{
    const pisar=async letra=>{
      const b=dun.baldosas.find(b=>b.l===letra);
      await ir(b.x,b.z,-150,150,260);
    };
    for(const l of "MSOL")await pisar(l);
    if(dun.palabra!=="LUNA"||!cajaT().torreSol)return [false,"SOL"];
    if(!await esperarT(()=>dun.objetivo().endsWith("Pisá U"),3500))return [false,"No compartió la L"];
    await dun.entrar(1);
    if(dun.palabra!=="LUNA")return [false,"Reinicio"];
    for(const l of "LUNA")await pisar(l);
    return [cajaT().torrePiso===2&&!dun.palabra,""];
  });
  await paso("Torre · segunda escalera y botones con Kira",async()=>{
    if(!await llegarAlPortal())return [false,"Portal"];
    for(const n of [1,2,3])if(!await brincarT(n,2))return [false,"Salto "+n];
    const b=dun.botones[0];
    await ir(b.x,b.z,-150,150,400);g.pulso.kira=true;
    const ok=await esperarT(()=>P.torreKira,8500);
    return [ok&&cajaT().torreKira&&dun.botones.every(b=>b.apretado),""];
  });
  await paso("Torre · llave grande y última reja",async()=>{
    await ir(-150,149,-150,148,420);
    const gran=cajaT();
    await libre();await ir(-150,144.2,-150,142.4,460);
    const fin=cajaT();
    return [gran.llaveGrande&&gran.torreCofres.includes(2)&&fin.torrePiso===3&&!fin.llaveGrande,""];
  });

  await paso("Torre · continuar con la puerta dorada abierta",async()=>{
    if(!dun.retomar())return [false,"Sin punto guardado"];
    await libre();
    return [dun.dentro&&dun.piso===2&&dun.pisos[2].abierta&&!P.torre,""];
  });
  await paso("Torre: los tres cristales a tiempo", async () => {
    g.DUN.entrar(2); await esperar(2500);
    for (const c of g.MUNDO.cristales.filter((c) => c.tipo === "reto")) { J.x = c.x; J.z = c.z + 1.5; J.alto = 0; J.rumbo = Math.PI; await esperar(350); await pegar(500); }
    await esperar(1500); const cf = g.MUNDO.cofres.find((c) => c.id === "cristales"); J.x = cf.x; J.z = cf.z + 1.2; J.alto = 0; await esperar(2500);
    return [(P.tesoros || []).includes("cristales"), ""];
  });
  // recorrido: en cada lugar se mide cuántos cuadros por segundo y cuántos dibujos hace
  const medir = async () => {
    const r = g.renderer, r0 = r.render; let cuadros = 0, dibujos = 0;
    r.render = function (s, c) { const a = r.info.render.calls; r0.call(this, s, c); if (s.isScene) { cuadros++; dibujos += r.info.render.calls - a; } };
    r.info.autoReset = false; r.info.reset(); const t = performance.now(); await esperar(2000);
    r.render = r0; r.info.autoReset = true;
    return [Math.round(cuadros / ((performance.now() - t) / 1000)), Math.round(dibujos / Math.max(1, cuadros))];
  };
  if (g.DUN.dentro) { await g.DUN.salir(); await esperar(1500); }
  // Salir de la torre de prueba marca la victoria. Retomamos la historia anterior a las llaves.
  Object.assign(P,antesTorre);g.guardar();
  for (const z of g.ZONAS.concat([{ nombre: "Pradera", c: [0, -20] }])) {
    await paso(`Recorrido: ${z.nombre}`, async () => {
      const [x, zz] = tierra(z.c[0], z.c[1]); await ir(x, zz, z.c[0], z.c[1] - 30, 2500);
      const [fps, dib] = await medir(); return [true, `${fps} cuadros/s, ${dib} dibujos`];
    });
  }
  // Recorrido del segundo capítulo con la partida de prueba. Se usan las
  // interacciones reales y se acortan los desplazamientos entre destinos.
  const bosque=g.bosqueTest, amiga=g.acto2.martina.userData;
  const fran=g.MAS.ENC.find(a=>a.nombre==="Fran");
  const pasar=async()=>{
    let nombre=false;
    for(let i=0;i<8&&g.estado().dlg;i++){
      if(!document.getElementById("nombre-santi").hidden)nombre=true;
      bosque.siguiente();await esperar(90);
    }
    return nombre;
  };
  await paso("El puente y los senderos quedan libres",async()=>{
    P.fin1=true;P.vioEstrella=true;bosque.aplicar();
    return bosque.camino();
  });
  await paso("Martina activa los cinco medallones",async()=>{
    await ir(amiga.x+1.8,amiga.z+.6,amiga.x,amiga.z,640);
    const aparece=g.estado().quien==="Martina"&&g.estado().dlg;
    await pasar();
    return aparece && P.martinaHablo && g.acto2.letras.every(o=>o.m.visible);
  });
  await paso("Vocales fuera de orden y sin duplicados",async()=>{
    for(const l of "OAEIUU"){
      const o=g.acto2.letras.find(q=>q.l===l);
      await ir(o.x,o.z,o.sx,o.sz,360);
    }
    const guardado=JSON.parse(localStorage.getItem("santino-prueba"));
    return [P.vocales.length===5&&new Set(P.vocales).size===5&&guardado.vocales?.length===5&&g.acto2.letras.every(o=>!o.m.visible)&&g.bosqueTest.coronas.length===5&&g.bosqueTest.coronas.every(c=>!c.halo.visible),P.vocales.join(" ")];
  });
  await paso("San-ti-no y recompensa de Martina",async()=>{
    const antes=P.monedas;
    await ir(amiga.x+1.8,amiga.z+.6,amiga.x,amiga.z,570);
    const nombre=await pasar();
    return nombre && document.getElementById("nombre-santi").hidden && P.martinaVocales && P.monedas===antes+30;
  });
  await paso("Fran recupera los cuatro dibujos",async()=>{
    if(!P.martinaVocales)return false;
    await ir(fran.x,fran.z+1.4,fran.x,fran.z,470);
    const dialogo=async()=>{const fin=g.MAS.hablarCon(fran.npc);await pasar();await fin;};
    await dialogo();
    for(const c of fran.cosas)await ir(c.x,c.z,fran.x,fran.z,430);
    await ir(fran.x,fran.z+1.4,fran.x,fran.z,530);
    await dialogo();
    return P.enc.Fran.paso===2 && new Set(P.enc.Fran.tengo).size===4;
  });
  await paso("Lápiz mágico: muestra las Montañas y Santino se queda en el bosque",async()=>{
    P.jefeBosque=true;P.garabatoVisto=true;
    await ir(-147,-232,-150,-237,400);
    const x=g.J.x,z=g.J.z;
    const viaje=g.premioLapiz();
    await esperar(2890);bosque.omitir();await viaje;
    return [P.lapiz&&Math.hypot(g.J.x-x,g.J.z-z)<1&&!g.cine.activa&&!g.estado().pausa,`quedó en ${g.J.x.toFixed(0)}, ${g.J.z.toFixed(0)}`];
  });
  await paso("Viaducto, piso y modelos de las cumbres",async()=>{
    const {a,b,ya,yb}=bosque.PASARELA,{via,rueda,chalet}=bosque.MONTES;
    if(!via||!rueda||!chalet)return false;
    const v=via.geometry.attributes.position,L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    // Tomar la cara superior de cada tablón, a ambos lados del centro.
    let tablas=0;
    for(let i=0;i<v.count;i++){
      if(Math.abs(Math.abs(v.getX(i))-2.12)>.001||v.getY(i)<-.1)continue;
      const t=v.getZ(i)/L;
      if(Math.abs(v.getY(i)-t*(yb-ya))<.03)tablas++;
    }
    if(tablas<384)return [false,"Altura incorrecta del tablero"];
    for(let j=0;j<=250;j++){
      const t=j/250,x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1]);
      const c=g.colisiones.find(c=>Math.hypot(x-c.x,z-c.z)<c.r+.36);
      if(c||Math.abs(g.suelo(x,z)-(ya+t*(yb-ya)))>.29)return [false,[x,z,c?.tipo,g.suelo(x,z)].join(" ")];
    }
    return [true,"251 puntos"];
  });
  await paso("Alena y los diez números en cualquier orden",async()=>{
    await ir(147,-180,148,-181,600);await pasar();
    if(!P.alenaHablo)return false;
    for(const i of [8,9,0,3,3,6,1,4,2,5,7]){
      const o=g.acto3.nums[i];
      if(!bosque.lugarEstable(o.x,o.z))return [false,"Bloqueado "+(i+1)];
      await ir(o.x,o.z,142,-192,365);
    }
    return [new Set(P.nums).size===10&&P.nums.length===10&&g.acto3.nums.every(o=>!o.m.visible),P.nums.join(" ")];
  });
  await paso("El ábaco permite reintentar y omitir",async()=>{
    // la pregunta también se escucha: Santino todavía no lee
    const dichas=[],hablaba=speechSynthesis.speak,conVoz=g.OP.voz;g.OP.voz=true;speechSynthesis.speak=u=>dichas.push(u.text);
    const fin=bosque.completarDiez();
    const ficha=n=>document.querySelector('#decena [data-n="'+n+'"]');
    ficha(2).click();
    const sigue=ficha(2).disabled;
    ficha(3).click();await esperar(1900);ficha(6).click();
    await fin;delete speechSynthesis.speak;if(speechSynthesis.speak!==hablaba)speechSynthesis.speak=hablaba;g.OP.voz=conVoz;
    const otro=bosque.completarDiez();document.querySelector("#decena .seguir").click();await otro;
    return [sigue&&!document.getElementById("decena")&&dichas.filter(q=>/Cuántas faltan/.test(q)).length===2&&dichas.length===5,dichas.join(" | ")];
  });
  await paso("El Gólem despierta y habilita la bajada",async()=>{
    P.numRobados=P.jefeMontana=true;g.aplicarActos2();
    const antes=P.monedas;
    const fin=g.finNumeros();await pasar();
    document.querySelector("#decena .seguir")?.click();
    for(let i=0;i<100&&!P.regla;i++)await esperar(110);
    await pasar();await fin;
    return P.regla&&P.monedas===antes+30&&!g.cine.activa;
  });
  await paso("Bajada desde la nieve hasta la pradera",async()=>{
    const {a,b}=bosque.PASARELA, x0=J.x,z0=J.z;
    let altura=g.suelo(...b);
    try{
      [J.x,J.z]=b;
      for(let j=1;j<=320;j++){
        const x=b[0]+(a[0]-b[0])*j/320,z=b[1]+(a[1]-b[1])*j/320;
        const [nx,nz]=bosque.MONTES.borde(x,z),y=g.suelo(nx,nz);
        if(Math.hypot(nx-x,nz-z)>.01||Math.abs(y-altura)>.26||g.bloqueAlto(nx,nz,altura))return [false,"Paso "+j];
        altura=y;J.x=nx;J.z=nz;
      }
      return [true,"320 pasos"];
    }finally{J.x=x0;J.z=z0}
  });
  const feria=bosque.RECREO;
  await paso("La llave abre las dos hojas del portón",async()=>{
    const v=g.VALLE;
    if(!feria.arcada||v.puertas.length!==2||!feria.escuela||feria.cabinas.length!==12)return false;
    await ir(...v.porton,62,-128,640);
    bosque.omitir();await esperar(300);
    return P.portonValle&&v.abierto===1&&!g.cine.activa&&v.cierre.every(c=>c.x>999);
  });
  await paso("Patio nivelado con once puestos accesibles",async()=>{
    for(const p of feria.puestos){
      if(!p.juego||g.colisiones.some(c=>Math.hypot(p.x-c.x,p.z-c.z)<c.r+.37)||Math.abs(g.suelo(p.x,p.z)-g.suelo(62,-128))>.01)return [false,p.nombre];
    }
    return new Set(feria.puestos.map(p=>p.clave)).size===11;
  });
  await paso("Tobías y la mancha sin repetir amigos",async()=>{
    await ir(57,-121,57,-122,440);await pasar();
    if(!P.tobiasHablo)return false;
    for(const i of [0,0,1,2]){
      if(i===2){P.trompoVisto=true;P.jefeValle=true;}
      const c=g.acto4.chicos[i];await ir(c.x,c.z,62,-128,330);
    }
    await pasar();P.campana=true;g.aplicarActos2();await esperar(300);
    return [P.mancha.length===3&&new Set(P.mancha).size===3,P.mancha.join(", ")];
  });
  const cartilla=()=>document.getElementById("feriaModal");
  await paso("La cartilla permite empezar y dejar el sapo",async()=>{
    await ir(62,-128,62,-133,350);
    document.getElementById("paseFeria").click();
    const btns=Array.from(cartilla().querySelectorAll(".rejilla button"));
    if(btns.length!==12)return [false,"Botones "+btns.length];
    btns.find(b=>b.textContent.includes("Sapo")).click();await pasar();
    const inicio=g.KER.juego==="sapo"&&!cartilla().open;
    if(inicio)g.KER.terminar();
    return inicio&&!g.KER.juego;
  });
  await paso("Las mesas de las veinte casas se juegan enteras y pagan una sola vez",async()=>{
    const {CASAS,MESAS}=g.bosqueTest,P=g.P,mal=[],vistos=new Set();
    const antes=[P.monedas,P.mesas];P.mesas=[];
    const jugar=async(casa,torpe)=>{
      let cerro=false;MESAS.abrir(casa,{add(){}},()=>cerro=true);
      for(let i=0;i<900&&!cerro;i++){
        MESAS.tick(.12,0,g.camera);await Promise.resolve();
        const s=MESAS.sesion;if(!s)break;
        const c=!s.fin&&s.piezas.length&&s.correcta?.();
        if(c&&s.piezas.includes(c)){const otra=torpe&&s.fallas<4&&s.piezas.find(p=>p!==c)||c;otra.fn(otra);}
        if(i%25===24)await esperar(0);
      }
      const bien=cerro&&!MESAS.activa;MESAS.cerrar();return bien;
    };
    for(const casa of CASAS.puertas){
      const id=MESAS.de(casa).id,m=P.monedas;vistos.add(id);
      if(!await jugar(casa,true)||P.monedas!==m+5||!MESAS.hecha(casa))mal.push(casa.id+" ("+id+")");
    }
    const m=P.monedas,otraVez=await jugar(CASAS.puertas[0],false)&&P.monedas===m;
    const todos=vistos.size===Object.keys(MESAS.JUEGOS).length;
    [P.monedas,P.mesas]=antes;
    return [!mal.length&&otraVez&&todos,mal.join(", ")||vistos.size+" juegos en "+CASAS.puertas.length+" casas"];
  });
  await paso("El botón rojo se vuelve puerta, juega en la mesa y deja salir",async()=>{
    const {CASAS,MESAS,palanca}=g.bosqueTest,b=document.getElementById("b-ataque"),J=g.J,mal=[];
    const casa=CASAS.puertas.find(c=>/Pap/.test(c.nombre)),tocar=async()=>{g.pulso.ataque=true;await esperar(350);};
    await ir(casa.x+.6,casa.z+.9,casa.x,casa.z,60);await esperar(300);
    if(b.dataset.m!=="puerta")mal.push("afuera dice "+b.dataset.m);
    if([...document.querySelectorAll("#hud button")].some(x=>/Entrar|Jugar|Salir\s*\[/.test(x.textContent)))mal.push("volvió un botón viejo");
    await tocar();if(!CASAS.activa)return [false,"no entró; "+mal.join(", ")];
    const hasta=async(x,y,m,t)=>{Object.assign(palanca,{id:99,x,y});for(let i=0;i<t&&b.dataset.m!==m;i++)await esperar(50);Object.assign(palanca,{id:null,x:0,y:0});await esperar(80);return b.dataset.m===m;};
    await hasta(0,-1,"nunca",16);
    if(!await hasta(1,0,"jugar",60))mal.push("sin botón de jugar");
    else{await tocar();if(!MESAS.activa)mal.push("no abrió la mesa");document.getElementById("visitar").click();await esperar(200);if(MESAS.activa)mal.push("no la dejó");}
    await hasta(-1,.1,"nunca",16);
    if(!await hasta(0,1,"salir",60))mal.push("sin botón de salir");else await tocar();
    if(CASAS.activa){mal.push("no salió");g.pulso.atras=true;await esperar(200);}
    return [!mal.length,mal.join(", ")||casa.nombre];
  });
  await paso("El botón de correr prende y apaga la carrera",async()=>{
    const {CORRER,palanca}=g.bosqueTest,J=g.J,b=CORRER.el,v=[];
    const toque=()=>{b.dispatchEvent(new PointerEvent("pointerdown",{pointerId:7,cancelable:true}));b.dispatchEvent(new PointerEvent("pointerup",{pointerId:7}));};
    CORRER.poner(false);await ir(0,5,0,-20,600);J.energia=1;J.cansado=false;
    for(let i=0;i<3;i++){Object.assign(palanca,{id:99,x:0,y:-1});await esperar(200);v.push(J.corre);Object.assign(palanca,{id:null,x:0,y:0});toque();}
    CORRER.poner(false);
    return [!v[0]&&v[1]&&!v[2],v.join(", ")];
  });
  await paso("En Fácil corre sin cansarse y la energía llena no se ve",async()=>{
    const antes=g.OP.dif,gasto=[];
    for(const d of [1,0]){g.OP.dif=d;J.energia=1;J.cansado=false;await ir(0,5,0,-20,500);g.teclas.add("KeyW");g.teclas.add("ShiftLeft");await esperar(1300);gasto.push(+(1-J.energia).toFixed(2));g.teclas.delete("KeyW");g.teclas.delete("ShiftLeft");await esperar(300);}
    const llena=document.getElementById("energia").classList.contains("llena");g.OP.dif=antes;J.energia=1;
    return [gasto[0]>.05&&gasto[1]===0&&llena,"Normal gasta "+gasto[0]+", Fácil "+gasto[1]];
  });
  await paso("Las estrellas de Chispa llegan sin ir y venir",async()=>{
    // camina solo hacia donde mandan las estrellas, como un nene que las sigue
    const {SENDEROS,alturas:{suelo}}=g.bosqueTest,x0=J.x,z0=J.z,fin1=P.fin1,mal=[];let peor=0;P.fin1=false;
    const {LUG}=g,desde=[[-2,-45],[3,-39],[16,-30],[0,5],[-20,-40],[28,-88],[42,-77],[-34,-76],[-31,-62],[9,-100],[45,-60],[20,-60]];
    for(const k of ["papa","mama","abuelo","abuela","tio"])for(const [x,z] of desde){
      const d=LUG[k],recto=Math.hypot(d[0]-x,d[1]-z);if(recto<6)continue;
      J.x=x;J.z=z;let camino=0;
      while(camino<recto*2.5+30&&Math.hypot(d[0]-J.x,d[1]-J.z)>3.2){
        const p=SENDEROS.rumbo(d,1.5),q=p?[p.x,p.z]:d,l=Math.hypot(q[0]-J.x,q[1]-J.z)||1;
        J.x+=(q[0]-J.x)/l*.7;J.z+=(q[1]-J.z)/l*.7;camino+=.7;
        for(const c of g.colisiones){const dx=J.x-c.x,dz=J.z-c.z,D=Math.hypot(dx,dz),R=c.r+.35;if(D<R&&D>.001){J.x=c.x+dx/D*R;J.z=c.z+dz/D*R;}}
      }
      const falta=Math.hypot(d[0]-J.x,d[1]-J.z);peor=Math.max(peor,camino/recto);
      if(falta>3.2)mal.push(k+" desde "+x+","+z+": quedó en "+J.x.toFixed(0)+","+J.z.toFixed(0));
    }
    P.fin1=fin1;J.x=x0;J.z=z0;
    return [!mal.length,mal.length?mal.slice(0,5).join(" | ")+" ("+mal.length+")":"peor vuelta "+peor.toFixed(2)+" veces el camino recto"];
  });
  await paso("El minimapa muestra el mundo y no deja pegados los planos de las islas",async()=>{
    const M=g.MINIMAPA,x=J.x,z=J.z,mapa=P.mapa,campana=P.campana,mal=[];P.mapa=P.campana=true;
    for(let i=0;i<80&&!M.mundo;i++)await esperar(100);
    const lienzos=[...document.querySelectorAll("#mapa canvas")],ve=()=>lienzos.filter(c=>getComputedStyle(c).display!=="none");
    for(const [nombre,px,pz,mundo] of [["pradera",0,-20,true],["pueblo",-200,-45,false],["laguna",228,-49,false],["valle",62,-110,true]]){
      J.x=px;J.z=pz;await esperar(420);const l=ve();
      if(l.length!==1||(l[0]===M.vista)!==mundo)mal.push(nombre+": "+l.length+" planos");
    }
    // en el camino el centro es claro; en el mar, azul
    const color=async(px,pz)=>{J.x=px;J.z=pz;await esperar(160);return [...M.vista.getContext("2d").getImageData(120,120,1,1).data];};
    const tierra=await color(0,0),agua=await color(-122,-148);
    if(!(tierra[0]>220&&tierra[1]>180))mal.push("camino "+tierra);if(!(agua[2]>agua[0]+60))mal.push("agua "+agua);
    P.mapa=mapa;P.campana=campana;J.x=x;J.z=z;await esperar(200);
    return [!mal.length,mal.join(" | ")];
  });
  await paso("Tocar el botón muchas veces no reabre la charla",async()=>{
    const e=g.MAS.ENC.find(q=>q.nombre==="Lucía"),x=J.x,z=J.z,antes=P.enc["Lucía"],campana=P.campana;
    P.campana=true;P.enc["Lucía"]={paso:2,tengo:[0]};J.x=e.x;J.z=e.z-1.7;J.vel=0;await esperar(500);
    let charlas=0,abierta=false;
    for(let i=0;i<32;i++){g.pulso.ataque=true;await esperar(220);const d=g.estado().dlg;if(d&&!abierta)charlas++;abierta=d;}
    await esperar(1300);const cerrada=!g.estado().dlg;
    g.pulso.ataque=true;await esperar(400);const vuelve=g.estado().dlg;
    for(let i=0;i<9&&g.estado().dlg;i++){g.pulso.ataque=true;await esperar(480);}
    if(antes)P.enc["Lucía"]=antes;else delete P.enc["Lucía"];P.campana=campana;J.x=x;J.z=z;await esperar(200);
    return [charlas===1&&cerrada&&vuelve,charlas+" charla con 32 toques, después vuelve: "+vuelve];
  });
  await paso("El último pedazo del mapa pide a Kira",async()=>{
    const c={mapa:P.mapa,cavado:P.cavado,ladron:P.ladron.slice(),espada:P.espada},x=J.x,z=J.z,kira=document.querySelector("#perras .btn");
    Object.assign(P,{espada:true,mapa:false,cavado:false,ladron:[0,1,2]});await ir(44,-80,48,-73,500);
    g.pintarEstrellas();const txt=document.getElementById("objetivo").textContent,d=g.destino(),titila=kira.classList.contains("titila");
    Object.assign(P,c);J.x=x;J.z=z;g.pintarEstrellas();await esperar(200);
    return [P.espada===c.espada&&titila&&!kira.classList.contains("titila")&&(g.P.papa&&g.P.mama?/Kira/.test(txt):true)&&Math.hypot(d[0]-48,d[1]+73)<1,txt+" "+titila];
  });
  await paso("Los pompones de un borrón se van solos",async()=>{
    const {flor,flores}=g.bosqueTest;for(let i=0;i<14;i++)flor(g.J.x+3,g.J.z);
    const hay=flores.length,grupos=flores.map(f=>f.g);await esperar(5200);
    return [hay===10&&!flores.length&&grupos.every(x=>!x.parent),hay+" → "+flores.length];
  });
  await paso("Las imágenes y las voces no se comen la memoria del celular",async()=>{
    const {imagenFirme,HABLA,cargarVoz,PANTALLA}=g.bosqueTest,mal=[];
    const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");x.fillStyle="#d04020";x.fillRect(0,0,256,256);
    const t={source:{data:await createImageBitmap(c)}};imagenFirme(t,false);await esperar(700);
    const im=t.source.data;
    if(!(im instanceof HTMLImageElement))mal.push("la imagen sigue siendo frágil");
    else{x.clearRect(0,0,256,256);x.drawImage(im,0,0);if(x.getImageData(99,99,1,1).data[0]<180)mal.push("la imagen quedó negra");}
    if(g.audio||HABLA.bufs.size){const l=[...new Set(Object.values(HABLA.mapa))].slice(0,30);for(const a of l)await cargarVoz(a);if(HABLA.bufs.size>24)mal.push(HABLA.bufs.size+" voces abiertas");}
    if(PANTALLA.perdidas)mal.push("se perdió la pantalla "+PANTALLA.perdidas+" veces");
    return [!mal.length,mal.join(", ")];
  });
  await paso("Los dibujos hechos con código se guardan comprimidos",async()=>{
    const {COMPACTAR,FIRMES}=g.bosqueTest;await COMPACTAR.todo();
    for(let i=0;i<40&&FIRMES.van;i++)await esperar(100);
    return [COMPACTAR.hechas>40&&!FIRMES.van&&!FIRMES.fallas,COMPACTAR.hechas+" dibujos, "+COMPACTAR.mb.toFixed(0)+" MB, fallas "+FIRMES.fallas];
  });
  await paso("Están todos los movimientos de Santino",async()=>{
    const faltan=g.bosqueTest.KAYKIT.map(k=>k[0]).filter(k=>!g.bosqueTest.acciones[k]);return [!faltan.length,faltan.join(", ")];
  });
  await paso("Junta una moneda con la mano sin quedarse trabado",async()=>{
    const antes=g.P.monedas;g.J.junta=0;g.bosqueTest.tirar("moneda",g.J.x+.5,g.J.z);let max=0;
    for(let i=0;i<150&&(g.P.monedas===antes||g.J.junta>0||!max);i++){max=Math.max(max,g.J.junta||0);await esperar(20);}
    return [max>.3&&g.P.monedas>antes&&g.J.junta===0,"gesto "+max.toFixed(2)+", monedas +"+(g.P.monedas-antes)];
  });
  await paso("Por fases: a pie no se llega al pueblo", async () => {
    const { hT } = g.bosqueTest.alturas, listo = new Set(["0,-30", "-150,-206"]), cola = [[0, -30], [-150, -206]];
    while (cola.length) {
      const [x, z] = cola.pop();
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + a, Z = z + b, k = X + "," + Z;
        if (!listo.has(k) && Math.hypot(X, Z) < 420 && hT(X, Z) > -6.9) { listo.add(k); cola.push([X, Z]); }
      }
    }
    const antes = P.campana; P.campana = false; const temprano = g.bosqueTest.lugarEstable(-190, -44);
    P.campana = true; const despues = g.bosqueTest.lugarEstable(-190, -44); P.campana = antes;
    return [listo.size > 50000 && !listo.has("-215,-45") && !listo.has("262,-48") && !temprano && despues, `${listo.size} m² recorridos, ${temprano} → ${despues}`];
  });
  await paso("Al pie de la montaña la roca frena a Santino", async () => {
    const antes = P.lapiz; P.lapiz = true; await ir(137, -160, 137, -190, 400); g.teclas.add("KeyW"); await esperar(2600); g.teclas.delete("KeyW");
    const r = Math.hypot(J.x - 142, J.z + 192), z = J.z; P.lapiz = antes; return [r > 27 && z < -162, `a ${r.toFixed(1)} m del centro`];
  });
  await paso("La capa va prendida al pecho y las luces no se arrastran", async () => {
    const { santino, CAPA, PART } = g.bosqueTest, pecho = santino.getObjectByName("Spine02"), V = santino.position.constructor;
    P.capa = true; await ir(-139, -209, -150, -206, 2500);
    const cuello = () => { santino.updateWorldMatrix(true, true); return pecho.worldToLocal(CAPA.malla.localToWorld(new V(0, 0.735, -0.02))); };
    const luces = () => { const q = PART.pts.position, r = []; for (let i = 0; i < PART.N; i++) r.push([PART.pos[i * 3] + q.x, PART.pos[i * 3 + 2] + q.z]); return r; };
    const c0 = cuello(), x0 = J.x, z0 = J.z; let capa = 0, luz = 0, a = luces(); g.teclas.add("KeyW");
    for (let i = 0; i < 45; i++) {
      await new Promise((r) => requestAnimationFrame(r)); capa = Math.max(capa, cuello().distanceTo(c0) * pecho.getWorldScale(new V()).x);
      const b = luces(); for (let k = 0; k < b.length; k++) { const d = Math.hypot(b[k][0] - a[k][0], b[k][1] - a[k][1]); if (d < 20) luz = Math.max(luz, d); } a = b;
    }
    g.teclas.delete("KeyW"); const camino = Math.hypot(J.x - x0, J.z - z0);
    return [camino > 1 && PART.modo === "luciernagas" && capa < 0.01 && luz < 0.15, `caminó ${camino.toFixed(1)} m, capa ${capa.toFixed(3)}, luces ${luz.toFixed(3)}`];
  });
  await paso("Todas las zonas llegaron completas",async()=>{
    const faltan=g.PORLUGAR.cola.map(e=>e.nombre), sin=g.companeros.filter(n=>!n.userData.modelo).map(n=>n.userData.nombre);
    const jefes=g.JEFE.lista.filter(b=>!b.vela.mats.size).map(b=>b.id);
    return [!faltan.length&&!sin.length&&!jefes.length,[...faltan,...sin,...jefes].join(", ")];
  });
  await paso("Una zona se carga al acercarse y se reintenta si falla",async()=>{
    let pedidos=0,x=5000;
    const e={nombre:"de prueba",r:50,lugares:()=>[[x,x]],cargar:async()=>{pedidos++;if(pedidos===1)throw new Error("sin señal");}};
    const llego=g.PORLUGAR.agregar(e);
    await esperar(1100);if(pedidos)return [false,"Se cargó estando lejos"];
    x=g.J.x;e.lugares=()=>[[g.J.x,g.J.z]];
    const ok=await Promise.race([llego.then(()=>true),esperar(6000)]);
    return [ok===true&&pedidos===2&&!g.PORLUGAR.cola.includes(e),pedidos+" pedidos"];
  });
  await paso("Los once juegos se pueden dejar con el botón Salir",async()=>{
    const boton=document.getElementById("k-salir");
    for(const p of feria.puestos){
      await ir(62,-128,62,-133,60);p.juego();await pasar();await esperar(120);
      if(g.KER.juego!==p.clave)return [false,"No empezó "+p.clave];
      const b=boton.getBoundingClientRect();
      const arriba=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
      if(b.height<30||arriba!==boton)return [false,`Salir tapado en ${p.clave} por ${arriba?.id||arriba?.className||arriba?.tagName} (alto ${b.height.toFixed(0)}) · dentro de ${arriba?.parentElement?.id||arriba?.parentElement?.className||arriba?.parentElement?.tagName}: ${arriba?.outerHTML?.slice(0,140)}`];
      boton.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,cancelable:true}));await esperar(120);
      const u=p.g.userData;
      if(g.KER.juego||document.body.dataset.ker||Math.hypot(u.x-p.x,u.z-p.z)>.01||g.KER.est.corridos.length)return [false,"Quedó abierto "+p.clave];
    }
    return true;
  });
  await paso("En pausa no corre el reloj de los juegos",async()=>{
    const p=feria.puestos.find(p=>p.clave==="barrilete"),tecla=()=>{dispatchEvent(new KeyboardEvent("keydown",{code:"KeyP"}));dispatchEvent(new KeyboardEvent("keyup",{code:"KeyP"}));};
    p.juego();await pasar();await esperar(300);
    tecla();await esperar(250);const t0=g.KER.est.t;await esperar(700);const t1=g.KER.est.t;
    tecla();await esperar(400);const t2=g.KER.est.t;g.KER.terminar();
    return [t0>0&&t0===t1&&t2>t1,`${t0.toFixed(2)} → ${t1.toFixed(2)} → ${t2.toFixed(2)}`];
  });
  await paso("Eco musical, reintento y premio único",async()=>{
    const antes=P.monedas;
    feria.abrir();
    cartilla().querySelector(".rejilla button:last-child").click();
    for(let n=2;n<=4;n++){
      let pasos=0,patron;
      do{
        await esperar(105);
        const txt=cartilla().querySelector(".secuencia").textContent;
        if(txt.length===n&&/^[123]+$/.test(txt))patron=txt;
        if(++pasos>61)return [false,"Ronda "+n];
      }while(!cartilla().querySelector(".pie").textContent.includes("Tu turno"));
      const teclas=cartilla().querySelectorAll(".sones button");
      if(n===2&&!cartilla().dataset.reintento){teclas[+patron[0]%3].click();n--;cartilla().dataset.reintento="si";
        if(n===1)continue;
      }
      for(const c of patron)teclas[+c-1].click();
    }
    cartilla().querySelector(".cerrar").click();
    return P.ecoPatio&&P.monedas===antes+15&&!g.estado().pausa;
  });
  await paso("Medallas y premios al ganar cinco y once",async()=>{
    const antes=P.monedas;
    for(const p of feria.puestos)g.KER.ganar(p.clave);
    g.KER.ganar("sapo");
    const q=JSON.parse(localStorage.getItem("santino-prueba"));
    return P.kermes.length===11&&q.kermes.length===11&&P.monedas===antes+268&&P.monedas===q.monedas;
  });
  const villa=bosque.PUEBLO,juana=g.MAS.ENC.find(e=>e.nombre==="Juana");
  const hablarJuana=async()=>{const fin=g.MAS.hablarCon(juana.npc);await pasar();await fin;};
  // ---------- kiosco ----------
  const K = g.bosqueTest, antesK = { monedas: P.monedas, figuMision: P.figuMision, capa: P.capa, cosas: P.cosas, puesto: P.puesto };
  const tocarK = (sel) => { const b = document.querySelector(sel); for (const e of ["pointerdown", "pointerup"]) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1 })); b.click(); };
  const caja = () => JSON.parse(localStorage.getItem("santino-prueba"));
  const hastaK = async (f, max = 12000) => { const t = performance.now(); while (performance.now() - t < max) { if (f()) return true; await esperar(120); } return false; };
  await paso("Kiosco: cada cosa tiene modelo, dibujo y voz", async () => {
    K.COSAS.bajar(); if (!await hastaK(() => K.COSAS.lista)) return [false, "no llegó kiosco.glb"];
    const mapa = await (await fetch("voces/mapa.json")).json(), mal = [];
    for (const a of K.ARTICULOS) {
      if (!K.COSAS.piezas.has(a.m)) mal.push(a.id + " sin modelo");
      if (!mapa["Kiosquero|" + a.texto]) mal.push(a.id + " sin voz");
      if (!(await fetch(`hud/k_${a.id}.webp`, { method: "HEAD" })).ok) mal.push(a.id + " sin dibujo");
    }
    return [!mal.length && new Set(K.ARTICULOS.map((a) => a.id)).size === K.ARTICULOS.length, mal.join(", ") || K.ARTICULOS.length + " cosas"];
  });
  await paso("Kiosco: tocar elige, el botón compra y se guarda", async () => {
    await libre(); P.monedas = 100; P.cosas = []; P.puesto = {};
    const casa = [K.santino.parent, K.santino.position.clone()];
    K.abrirTienda(); if (!await hastaK(() => K.KIOSCO.puestos.length)) return [false, "no se armó"];
    await esperar(400); K.elegirEstante(1); tocarK("#t-sig"); await esperar(250);
    const a = K.listaTienda()[K.tienda.sel]; if (a.id !== "gorra" || P.monedas !== 100 || P.cosas.length) return [false, "eligió " + a.id + ", monedas " + P.monedas];
    tocarK("#t-comprar"); await esperar(250);
    if (P.monedas !== 70 || P.puesto.cabeza !== "gorra" || !caja().cosas.includes("gorra") || caja().monedas !== 70) return [false, "compra " + JSON.stringify([P.monedas, P.puesto, P.cosas])];
    tocarK("#t-comprar"); await esperar(150); if (P.puesto.cabeza || P.monedas !== 70) return [false, "no se la sacó"];
    tocarK("#t-comprar"); await esperar(150); if (P.puesto.cabeza !== "gorra" || P.monedas !== 70) return [false, "no se la puso de nuevo"];
    K.elegirEstante(3); K.elegirTienda(4); tocarK("#t-comprar"); await esperar(150);
    if (P.cosas.includes("estela") || P.monedas !== 70) return [false, "vendió sin que alcance"];
    tocarK("#t-salir"); await esperar(400);
    return [!K.tienda.abierta && K.santino.parent === casa[0] && K.santino.position.distanceTo(casa[1]) < 0.5 && !document.body.classList.contains("enkiosco"), "quedan " + P.monedas];
  });
  await paso("Kiosco: lo probado no queda puesto si no se compra", async () => {
    P.capa = true; P.monedas = 0; K.abrirTienda(); await esperar(400); K.elegirEstante(1); K.elegirTienda(4); await esperar(200);
    const probando = K.COSAS.enUso("capa"); K.cerrarTienda(); await esperar(300);
    return [probando === "verde" && !K.COSAS.enUso("capa") && !P.puesto.capa, probando];
  });
  await paso("Kiosco: se abre hablando y Santino queda en el banquito", async () => {
    await libre(); P.figuMision = true; await ir(g.LUG.kiosco[0], g.LUG.kiosco[1] + 2.6, g.LUG.kiosco[0], g.LUG.kiosco[1], 900);
    for (let i = 0; i < 8 && !K.tienda.abierta; i++) { g.pulso.ataque = true; await esperar(500); }
    if (!K.tienda.abierta) return [false, "no abrió"];
    await hastaK(() => K.KIOSCO.puestos.length); K.elegirEstante(1); K.elegirTienda(0);
    const capucha = await hastaK(() => K.TRAJES.uno("dino").piezas.every((n) => K.TRAJES.puestas.get(n)?.visible)), donde = K.santino.position.clone(), en = donde.toArray().map((v) => v.toFixed(1)).join();
    K.cerrarTienda(); await esperar(300);
    return [capucha && Math.abs(donde.x + 1.78) < 0.05 && Math.abs(donde.z - 0.95) < 0.05, en + (capucha ? "" : " sin capucha")];
  });
  await paso("Pelota: Kira la busca y la trae", async () => {
    await ir(4, -14, 4, -20, 900); P.cosas = ["pelota"]; P.puesto = { juguete: "pelota" }; await esperar(300);
    if (document.getElementById("b-juguete").hidden) return [false, "sin botón"];
    K.COSAS.usar(); if (!await hastaK(() => K.COSAS.pel.boca, 16000)) return [false, "no la agarró"];
    const trajo = await hastaK(() => !K.COSAS.pel.boca, 9000), d = Math.hypot(K.COSAS.pel.x - J.x, K.COSAS.pel.z - J.z);
    P.puesto = {}; P.cosas = []; await esperar(200);
    return [trajo && d < 3, "a " + d.toFixed(1) + " m"];
  });
  Object.assign(P, antesK);
  await paso("El cartel del objetivo no tapa los corazones", async () => {
    await libre(); const antes = J.maxVidas, el = document.getElementById("corazones"), cartel = document.getElementById("objetivo"), perras = document.getElementById("perras"), malos = [];
    const vista = cartel.style.visibility; cartel.style.visibility = "visible";
    for (const n of [5, 6, 8]) {
      J.maxVidas = n; g.pintarVidas(); const c = cartel.getBoundingClientRect(), i = [...el.children].map((x) => x.getBoundingClientRect());
      if (i.length !== n || i.some((r) => r.right > c.left && r.left < c.right && r.bottom > c.top && r.top < c.bottom)) malos.push(n + " corazones");
      if (document.getElementById("figuritas").getBoundingClientRect().bottom > perras.getBoundingClientRect().top + 1) malos.push(n + ": toca a las perras");
    }
    J.maxVidas = antes; g.pintarVidas(); cartel.style.visibility = vista; return [!malos.length, malos.join(", ")];
  });
  await paso("Control: Start abre la pausa, la cruz elige y B cierra", async () => {
    await libre();
    const pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }, pan = document.getElementById("pausa-pan"), abierta = () => pan.classList.contains("abierta");
    const boton = async (i) => { pad.buttons[i].pressed = true; await esperar(160); pad.buttons[i].pressed = false; await esperar(160); }, elegido = () => document.querySelector("#p-botones .sel")?.dataset.a;
    navigator.getGamepads = () => [pad];
    try {
      await boton(9); if (!abierta()) return [false, "Start no la abre"];
      const antes = elegido(); await boton(15); const despues = elegido(); if (antes === despues) return [false, "la cruz no elige"];
      for (let i = 0; i < 9 && elegido() !== "opciones"; i++) await boton(15);
      await boton(0); const ajuste = () => document.querySelector("#p-ops .sel"); await boton(15);
      const texto = ajuste()?.textContent; await boton(0); const otro = ajuste()?.textContent; await boton(0);
      if (!texto || texto === otro || ajuste()?.textContent !== texto) return [false, "ajustes: " + [texto, otro, ajuste()?.textContent].join(" / ")];
      await boton(1); if (!abierta() || ajuste()) return [false, "B en los ajustes no vuelve a los botones"];
      await boton(1); if (abierta()) return [false, "B no la cierra"];
      return [J.alto < 0.1, antes + " → " + despues];
    } finally { delete navigator.getGamepads; }
  });
  await paso("Calles del pueblo sin obstáculos",async()=>{
    const marcas=new Set();let total=0;
    for(const tramo of villa.calles)for(let j=1;j<tramo.length;j++){
      const [a,b]=tramo[j-1],[u,v]=tramo[j],n=Math.ceil(Math.hypot(u-a,v-b)*4);
      for(let k=0;k<=n;k++){
        const x=a+(u-a)*k/n,z=b+(v-b)*k/n;
        total++;
        if(g.aguaEn(x,z)||g.suelo(x,z)<0)marcas.add("agua "+x+","+z);
        const c=g.colisiones.find(c=>Math.hypot(c.x-x,c.z-z)<c.r+.36);
        if(c)marcas.add(c.x.toFixed(1)+","+c.z.toFixed(1));
      }
    }
    return [!marcas.size&&bosque.lugarEstable(-176,-44),marcas.size?[...marcas].slice(0,6).join(" · "):total+" puntos"];
  });
  await paso("Escuela, fuente y tren en circuito cerrado",async()=>{
    if(!villa.escuela||!villa.fuente||villa.tren.filter(Boolean).length!==4)return false;
    for(let i=-4;i<=400;i++){
      const t=villa.L*i/400,[x,z]=villa.via(t),[a,b]=villa.via(t+.31);
      if(Math.abs(Math.hypot(a-x,b-z)-.31)>.0001)return false;
    }
    return true;
  });
  await paso("Los cuatro chicos del pueblo dan su premio una sola vez",async()=>{
    const antes=P.monedas;
    for(const v of [...g.PASO2.vecinos,g.PASO2.vecinos[0]]){
      await ir(v.x+1.6,v.z,v.x,v.z,310);
      const fin=bosque.hablarVecino(v);await pasar();await fin;
    }
    return [P.monedas===antes+20&&P.vecinos.length===4,P.vecinos.join(", ")];
  });
  await paso("Las pelotas se pueden juntar en cualquier orden",async()=>{
    P.campana=true;P.jefeValle=true;
    await ir(juana.x+1.6,juana.z,juana.x,juana.z,510);await hablarJuana();
    if(P.enc.Juana?.paso!==1)return false;
    for(const i of [1,1,2,0]){
      const c=juana.cosas[i];await ir(c.x,c.z,juana.x,juana.z,460);
    }
    return [P.enc.Juana.tengo.join()==="1,2,0"&&g.destino()?.[0]===juana.x&&g.destino()?.[1]===juana.z,[P.enc.Juana.tengo,g.destino(),villa.pista()].join(" · ")];
  });
  await paso("Llave azul, figurita y 15 monedas guardadas sin duplicar",async()=>{
    await ir(juana.x+1.6,juana.z,juana.x,juana.z,510);
    const antes=P.monedas;await hablarJuana();await hablarJuana();
    const q=JSON.parse(localStorage.getItem("santino-prueba"));
    return q.llavePueblo&&q.enc.Juana.paso===2&&q.figus.includes("abuela")&&P.monedas===antes+15&&P.monedas===q.monedas;
  });
  const lago=bosque.LAGUNA,lucia=g.MAS.ENC.find(e=>e.cosa==="gato");
  const conLucia=async()=>{const fin=g.MAS.hablarCon(lucia.npc);await pasar();await fin};
  await paso("Faro, muelle y encargo de Lucía",async()=>{
    await ir(228,-48,262,-48,500);await conLucia();
    return [!!lago.faro&&lago.peces.length===12&&lago.hojas.length===5&&!g.aguaEn(231,-48)&&bosque.lugarEstable(228,-48)&&P.enc["Lucía"]?.paso===1,lago.pista()];
  });
  const saltoLago=async()=>{
    g.pulso.salto=true;await esperar(240);let n=0;
    while(lago.saltando&&n++<65)await esperar(65);
    await esperar(170);
  };
  await paso("Chapuzón sin perder vidas y vuelta al nenúfar",async()=>{
    const vidas=J.vidas;
    await saltoLago();
    if(lago.hoja(J.x,J.z)!==0)return [false,"Primer salto "+[J.x,J.z]];
    J.x=237;J.z=-52;J.alto=0;J.vy=0;await esperar(450);
    return [vidas===J.vidas&&lago.hoja(J.x,J.z)===0,[J.x,J.z].join(", ")];
  });
  await paso("Cruce con el botón de salto hasta la isla",async()=>{
    for(let i=1;i<=5;i++){
      await saltoLago();
      if(i<5&&lago.hoja(J.x,J.z)!==i)return [false,"Hoja "+(i+1)+" · "+J.x+","+J.z];
    }
    return [Math.hypot(J.x-262,J.z+48)<5&&!g.aguaEn(J.x,J.z),lago.pista()];
  });
  await paso("Cofre con llave rosa y 40 monedas sin duplicar",async()=>{
    const antes=P.monedas;
    await ir(261.52,-48.6,263.5,-49,460);
    const q=JSON.parse(localStorage.getItem("santino-prueba"));
    await libre();await lago.abrir();
    return [q.cofreLaguna&&q.llaveLaguna&&q.monedas===antes+40&&P.monedas===q.monedas&&lago.tapa.rotation.x< -1.5&&lago.camino.count===49,"Premio "+(P.monedas-antes)];
  });
  await paso("Puente de colores y regreso de Michi con Lucía",async()=>{
    if(!lucia.siguiendo)return [false,"Michi quedó en la isla"];
    for(let i=0;i<=150;i++){
      const x=228+32*i/150;
      if(g.aguaEn(x,-48)||g.suelo(x,-48)<0||g.colisiones.some(c=>Math.hypot(x-c.x,-48-c.z)<c.r+.35))return [false,"Paso bloqueado en "+x];
    }
    await ir(228,-48,228,-49.32,650);
    const antes=P.monedas;await conLucia();await conLucia();
    const q=JSON.parse(localStorage.getItem("santino-prueba"));
    return q.enc["Lucía"].paso===2&&q.figus.includes("tobias")&&P.monedas===antes+15&&P.monedas===q.monedas;
  });
  await paso("Plaza · dos borrones por ronda y progreso guardado",async()=>{
    await libre();P.torre=true;P.notasTorre=0;
    const listo=async fn=>{for(let n=0;n<70;n++){if(fn())return true;await esperar(120)}return false};
    const avanzar=g.bosqueTest.siguiente;
    const batalla=g.finalTorre();
    if(!await listo(()=>g.estado().dlg))return [false,"Presentación"];
    for(let j=0;j<3;j++){avanzar();await esperar(120)}
    await batalla;
    for(let i=0;i<3;i++){
      const vivos=()=>g.acto5.finales.filter(b=>!b.dormido&&b.muere===0);
      if(!await listo(()=>vivos().length===2))return [false,"Ronda "+(i+1)];
      for(const b of vivos())g.golpear(b,99,true);
      if(!await listo(()=>cajaT().notasTorre===i+1))return [false,"Guardado de ronda "+(i+1)];
    }
    return !window.__batalla&&P.notasTorre===3;
  });
  await paso("Plaza · el timbre espera al jugador y abre el festejo",async()=>{
    for(let j=0;j<4;j++){
      if(!await esperarT(()=>g.estado().dlg))return [false,"Diálogo "+j];
      g.bosqueTest.siguiente();await esperar(180);
    }
    const boton=()=>[...document.querySelectorAll("button")].find(b=>b.getAttribute("aria-label")==="Tocar el timbre");
    if(!await esperarT(boton))return [false,"Campana"];
    boton().click();
    return await esperarT(()=>g.estado().dlg&&g.estado().quien==="Martina")&&!boton();
  });
  await paso("El adelanto no baja nada de más", async () => {
    const sobra = Object.entries(window.__ADELANTO).flatMap(([c, l]) => l.split(" ").filter((n) => !window.__PEDIDOS.has(new URL((c ? c + "/" : "") + n, location.href).href)));
    return [!sobra.length && window.__PEDIDOS.size > 20, sobra.length ? "no se usan: " + sobra.join(", ") : ""];
  });
  await paso("Sin internet: la lista tiene todo lo que se pidió", async () => {
    const lista = await (await fetch("archivos.json")).json(), hay = new Set(lista.archivos.map((a) => a[0])), raiz = new URL("../", location.href).href;
    const pedidos = new Set([...window.__PEDIDOS, ...performance.getEntriesByType("resource").map((e) => e.name)].filter((u) => u.startsWith(raiz)).map((u) => decodeURI(u.slice(raiz.length).split(/[?#]/)[0])));
    const faltan = [...pedidos].filter((r) => !hay.has(r) && !/^juego\/(|index\.html|prueba\.js|archivos\.json|sw\.js)$/.test(r));
    // las dos versiones de los perros y los árboles se bajan siempre: un celular nuevo usa las chicas y la compu las grandes
    for (const m of ["kira_tripo", "lola_tripo", "bosque_a_j", "bosque_b_j"]) for (const s of ["", "_m"]) if (!lista.archivos.some((a) => a[0] === `vista-previa/modelos/${m}${s}.glb` && a[3] === "")) faltan.push(m + s);
    return [!faltan.length && pedidos.size > 60 && document.querySelector('meta[name="version"]').content === lista.v, faltan.length ? "faltan: " + faltan.slice(0, 6).join(", ") + " (herramientas/sinred_modelos.txt)" : pedidos.size + " archivos"];
  });
  await paso("La partida de Santino quedó igual", async () => [localStorage.getItem("santino-aventura-v3") === deSantino && !!localStorage.getItem("santino-prueba"), ""]);
  await paso("Sin errores en toda la prueba", async () => [errores.length === 0, errores.slice(0, 2).join(" | ")]);

  const bien = resultados.filter((r) => r.ok).length;
  document.getElementById("prueba-fin").textContent = `${bien} de ${resultados.length} bien · ${((performance.now() - t0) / 1000).toFixed(0)} s`;
  window.__prueba.fin = true;
}
