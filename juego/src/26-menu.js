// ---------- menu principal: tablas de madera que se iluminan; se maneja con el dedo, el teclado o el control ----------
let iniciado = false;
async function arrancar() {
  if (iniciado) return;
  iniciado = true; enMenu = false;
  const m = document.getElementById("inicio"); m.classList.add("sale"); setTimeout(() => m.remove(), 650);
  hud.style.visibility = "visible";
  sonido.fiesta();
  // Continuar: se espera lo que rodea al lugar donde quedó Santino.
  if (P.intro && P.tut) await PORLUGAR.tapar(PORLUGAR.cerca(P.enTorre || P.torre && !P.final ? [TORRE] : [P.descanso ? [P.descanso.x, P.descanso.z] : [J.x, J.z]], 55));
  if (!P.intro) {
    await cinematica();
    P.intro = true; guardar();
    jugando = true;
  } else {
    if(P.tut&&P.torre&&!P.final&&!PRUEBA){
      jugando=true;PLAZA.ubicar();return;
    }
    if (P.tut&&DUN.retomar()){jugando=true;return}
    if (!P.tut) entrarCueva(); else volverAlLugar();
    jugando = true;
    if(P.tut && !PRUEBA && !P.fin1 && OBJETOS.every(k => P[k])) {
      // Había recibido el último regalo pero se cerró antes de reparar el puente.
      await lluviaDeEstrellas();
    } else if(DEMO_LAGUNA)decir("¡Lucía te espera en el muelle! Esta visita no se guarda.");
    else if(DEMO_JUANA)decir("¡Buscá a Juana! Esta visita no guarda la partida.");
    else if (P.tut) decir("¡A seguir la aventura, Santino!");
  }
}
const MENU = (() => {
  const raiz = document.getElementById("inicio"), cartel = document.getElementById("m-cartel");
  const pantallas = { principal: "m-principal", opciones: "m-opciones", confirmar: "m-confirmar", creditos: "m-creditos" };
  const NOMBRES = { musica: ["MÚSICA", "Música"], voz: ["VOCES", "Voces"], sonidos: ["SONIDOS", "Sonidos"] };
  let ahora = "principal", sel = 0;
  document.getElementById("m-continuar").disabled = !P.intro;
  if (P.intro) { const b = document.getElementById("m-jugar"); b.className = "tabla"; b.innerHTML = "NUEVA<small>DESDE EL PRINCIPIO</small>"; b.dataset.voz = "Empezar una aventura nueva"; }
  const botones = () => [...document.getElementById(pantallas[ahora]).querySelectorAll(".tabla")].filter((b) => !b.disabled && !b.hidden);
  const despertar = () => { if (!audio) try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} despertarAudio(); };
  function pintarOpciones() {
    for (const b of document.querySelectorAll("[data-op]")) {
      const k = b.dataset.op, si = OP[k];
      b.innerHTML = `${NOMBRES[k][0]}: ${si ? "SÍ" : "NO"}<small>${si ? "PRENDIDO" : "APAGADO"}</small>`;
      b.dataset.voz = `${NOMBRES[k][1]}: ${si ? "sí" : "no"}`;
    }
    for (const b of document.querySelectorAll("button[data-cal]")) { const n = NOMBRE_CALIDAD[OP.calidad]; b.innerHTML = `IMAGEN: ${OP.calidad === "auto" ? "AUTO" : n.toUpperCase()}<small>${{ auto: "SE ACOMODA SOLA", 0: "LA MÁS LINDA", 1: "EQUILIBRADA", 2: "LA MÁS RÁPIDA" }[OP.calidad]}</small>`; b.dataset.voz = `Imagen: ${n}`; }
    { const b = document.querySelector("[data-sinred]"), [a, c] = SINRED.cartel(); b.hidden = !SINRED.puede; b.innerHTML = `${a}<small>${c}</small>`; }
    for (const b of document.querySelectorAll("button[data-dif]")) { const d = DIFS[dificultad()]; b.innerHTML = `JUEGO: ${d[0]}<small>${["MÁS CORAZONES Y AYUDA", "COMO SIEMPRE", "PARA LOS MÁS GRANDES"][dificultad()]}</small>`; b.dataset.voz = `Juego: ${d[1]}`; }
  }
  SINRED.alCambiar(() => { if (ahora === "opciones" && !iniciado) pintarOpciones(); });
  function marcar(i, decirlo = true) {
    const bs = botones(); if (!bs.length) return;
    sel = (i + bs.length) % bs.length;
    document.querySelectorAll("#inicio .sel").forEach((b) => b.classList.remove("sel"));
    bs[sel].classList.add("sel");
    if (decirlo) { tocarSon("ui_toque") || bip(660, 0.06, "triangle", 0.08); if (bs[sel].dataset.voz) voz(bs[sel].dataset.voz); }
  }
  // flechas, cruz y palanca: a la tabla más cercana para ese lado; arriba y abajo dan la vuelta
  function mover(dx, dy) {
    const bs = botones(), a = bs[sel]?.getBoundingClientRect(); if (!a) return marcar(0);
    let mejor = -1, menos = 1e9;
    bs.forEach((b, i) => {
      if (i === sel) return; const r = b.getBoundingClientRect(), x = r.x + r.width / 2 - a.x - a.width / 2, y = r.y + r.height / 2 - a.y - a.height / 2, va = dx ? x * dx : y * dy, lado = Math.abs(dx ? y : x);
      if (va < 8 || (dy && lado > a.width * 0.6) || (dx && lado > va)) return;
      if (va + lado * 2 < menos) { menos = va + lado * 2; mejor = i; }
    });
    if (mejor >= 0) marcar(mejor); else if (dy) marcar(sel + dy);
  }
  function mostrar(nombre, texto = "") {
    ahora = nombre;
    for (const [k, id] of Object.entries(pantallas)) document.getElementById(id).classList.toggle("ver", k === nombre);
    cartel.style.display = texto ? "block" : "none"; cartel.innerHTML = texto;
    const lugar = { confirmar: "calc(var(--u) * 72)", creditos: "calc(var(--u) * 81)" }[nombre];
    document.getElementById("m-pie").style.display = nombre === "principal" ? "" : "none";
    document.getElementById(pantallas[nombre]).style.top = lugar || "";
    if (nombre === "opciones") pintarOpciones();
    marcar(0, false);
  }
  function activar(b) {
    if (!b || iniciado) return;
    if (b.id === "ver-galeria") { GALERIA.abrir(); return; }
    bip(880, 0.08, "triangle", 0.12); bip(1320, 0.12, "triangle", 0.1, 0.06);
    if (b.href) { location.href = b.href; return; }
    const acc = b.dataset.accion;
    if (b.dataset.cal) { const orden = ["auto", 0, 1, 2]; elegirCalidad(orden[(orden.indexOf(OP.calidad) + 1) % 4]); pintarOpciones(); marcar(sel, false); voz(b.dataset.voz); return; }
    if ("sinred" in b.dataset) { if (SINRED.est.fase !== "listo") SINRED.guardar(); return; }
    if (b.dataset.dif) { OP.dif = (dificultad() + 1) % 3; OP.difElegida = true; guardarOP(); pintarOpciones(); marcar(sel, false); voz(b.dataset.voz); return; }
    if (b.dataset.op) { OP[b.dataset.op] = !OP[b.dataset.op]; guardarOP(); pintarOpciones(); marcar(sel, false); voz(b.dataset.voz); return; }
    if (acc === "continuar") { voz("¡A jugar!"); arrancar(); }
    else if (acc === "jugar") {
      if (P.intro) { mostrar("confirmar", "¿Empezar una aventura nueva?<br>Se borra todo lo que juntaste."); voz("¿Empezar una aventura nueva? Se borra todo lo que juntaste."); }
      else { voz("¡A jugar!"); arrancar(); }
    }
    else if (acc === "si" && !VISITA) { try { localStorage.removeItem(GUARDADO); location.reload(); } catch { avisoDatos(false); } }
    else if (acc === "no" || acc === "volver") volver();
    else if (acc === "opciones") { mostrar("opciones"); marcar(0, true); }
    else if (acc === "creditos") {
      mostrar("creditos", "Una aventura hecha para Santino<br><small>Idea, dibujos y menú: el tío · Programación: Claude<br>Mundo low poly: KayKit (Kay Lousberg) · Personajes: Tripo</small>");
      voz("Una aventura hecha para Santino, con mucho cariño.");
    }
  }
  function volver() { const de = ahora; mostrar(de === "creditos" ? "opciones" : "principal"); marcar(botones().findIndex((b) => b.dataset.accion === { creditos: "creditos", opciones: "opciones", confirmar: "jugar" }[de]), true); }
  raiz.addEventListener("focusin", (e) => { const i = botones().indexOf(e.target.closest(".tabla")); if (i >= 0 && i !== sel) marcar(i, false); });
  // dedo y mouse: pasar por encima ilumina, tocar elige
  raiz.addEventListener("pointerover", (e) => { const b = e.target.closest(".tabla"); if (b && !b.disabled && e.pointerType === "mouse") { const i = botones().indexOf(b); if (i >= 0 && i !== sel) marcar(i); } });
  raiz.addEventListener("pointerdown", despertar);
  raiz.addEventListener("click", (e) => {
    const b = e.target.closest(".tabla"); if (!b || b.disabled) return;
    despertar(); const i = botones().indexOf(b); if (i >= 0) marcar(i, false);
    setTimeout(() => activar(b), 140);
  });
  // teclado
  addEventListener("keydown", (e) => {
    if (iniciado) return; despertar();
    if (e.code === "ArrowDown" || e.code === "KeyS") mover(0, 1);
    else if (e.code === "ArrowUp" || e.code === "KeyW") mover(0, -1);
    else if (e.code === "ArrowRight" || e.code === "KeyD") mover(1, 0);
    else if (e.code === "ArrowLeft" || e.code === "KeyA") mover(-1, 0);
    else if (e.code === "Enter" || e.code === "Space" || e.code === "KeyJ") { e.preventDefault(); activar(botones()[sel]); }
    else if (e.code === "Escape" || e.code === "Backspace") { if (ahora !== "principal") volver(); }
  });
  // control: cruz o palanca para moverse, A o Start para elegir, B para volver
  let antes = [], ejeY = 0, ejeX = 0;
  (function mirarControl() {
    if (iniciado) return;
    const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find((g) => g && g.connected);
    if (gp) {
      const libre = !VIDEO.activo && !window.__GALERIA?.abierta, b = gp.buttons.map((x) => x.pressed), eje = (v, viejo) => !libre ? viejo : v > 0.6 ? 1 : v < -0.6 ? -1 : 0, lado = eje(gp.axes[1] || 0, ejeY), costado = eje(gp.axes[0] || 0, ejeX);
      const recien = (i) => libre && b[i] && !antes[i];
      if (recien(13) || (lado === 1 && ejeY !== 1)) mover(0, 1);
      if (recien(12) || (lado === -1 && ejeY !== -1)) mover(0, -1);
      if (recien(15) || (costado === 1 && ejeX !== 1)) mover(1, 0);
      if (recien(14) || (costado === -1 && ejeX !== -1)) mover(-1, 0);
      if (recien(0) || recien(9)) activar(botones()[sel]);
      if (recien(1) && ahora !== "principal") volver();
      if (b.some((x) => x)) despertar();
      antes = b; ejeY = lado; ejeX = costado;
    }
    requestAnimationFrame(mirarControl);
  })();
  mostrar("principal");
  return { marcar, activar, mostrar, botones, despertar };
})();
// si venimos de saltar la escena inicial, seguimos jugando sin mostrar el menu
try {
  if (!PASEO && !VISITA && sessionStorage.getItem("santino-directo")) {
    sessionStorage.removeItem("santino-directo");
    arrancar();
    for (const ev of ["pointerdown", "keydown"]) addEventListener(ev, MENU.despertar, { once: true });
  }
} catch (e) {}
// la tapa se abre antes, en 07a-tapa.js

addEventListener("resize", () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
});

const solOff = sun.position.clone();
scene.add(sun.target);
// lo que esta adelante de Santino y al alcance de la espada
const alFrente = (x, z, alcance) => {
  const dx = x - J.x, dz = z - J.z, d = Math.hypot(dx, dz);
  return d < alcance && (d < 0.9 || (dx * Math.sin(J.rumbo) + dz * Math.cos(J.rumbo)) / d > 0.1);
};
function ganarMoneda(n = 1) {
  P.monedas += n; sonido.moneda(); pintarEstrellas();
  if (!P.vioMoneda) { P.vioMoneda = true; decir("¡Una moneda! Juntalas para comprar cosas en el kiosco."); }
}

function actualizar(dt, t) {
  let e = leerEntrada(dt);
  const quieto = { mx: 0, mz: 0, mag: 0, correr: false };
  if (tienda.abierta) { entradaTienda(); sinPulsos(); e = quieto; }
  else if (dlg.abierto) {
    // mientras alguien habla, Santino espera; saltar o espada pasan al texto siguiente
    if (pulso.salto || pulso.ataque) avanzarDlg();
    sinPulsos(); e = quieto;
  } else if (pausa) {
    if(PLAZA.boton&&(pulso.salto||pulso.ataque))PLAZA.boton.click();
    AVION.mando=e.mx;
    sinPulsos(); e = quieto;
  }
  else if (KER.juego) e = KER.entrada(e, dt, quieto);
  const libre = !dlg.abierto && !pausa && !tienda.abierta;
  // El botón rojo se transforma según lo que haya cerca: hablar, comprar o abrir una puerta.
  // Entre una persona y una puerta gana la que esté más cerca.
  let cerca = libre ? npcCerca() || AVION.cerca() : null;
  const entrada = libre ? CASAS.entrada() : Infinity;
  if (entrada < 3 && (!cerca || (cerca.x !== undefined && entrada < Math.hypot(cerca.x - J.x, cerca.z - J.z)))) cerca = "puerta";
  const dibujo = cerca === "kiosco" || cerca === "puerta" ? cerca : cerca ? "hablar" : "espada";
  if (elAtaque.dataset.m !== dibujo) { elAtaque.dataset.m = dibujo; elAtaque.textContent = ""; }
  elAtaque.classList.toggle("apagado", !cerca && !P.espada);

  if(batalla&&libre){
    cam.yaw=PLAZA.ang;
    if(e.mag<.15&&(pulso.ataque||e.tenAtaque)){
      const cerca=acto5.finales.filter(b=>!b.dormido&&!b.muere)
        .sort((a,b)=>Math.hypot(a.x-J.x,a.z-J.z)-Math.hypot(b.x-J.x,b.z-J.z))[0];
      if(cerca)J.rumbo=Math.atan2(cerca.x-J.x,cerca.z-J.z);
    }
  }
  if(DUN.subida){
    if(libre&&pulso.salto)DUN.saltar();
    sinPulsos();e=quieto;
  }
  if(libre&&pulso.salto&&!LAGUNA.saltando&&e.mag<.15&&LAGUNA.iniciar())pulso.salto=false;
  if(LAGUNA.saltando){e=quieto;pulso.salto=pulso.ataque=pulso.rodar=false;}
  // --- Santino ---
  let vel = 0;
  if (e.mag > 0.15) {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
    const dx = fx * e.mz + rx * e.mx, dz = fz * e.mz + rz * e.mx;
    const quiere = Math.atan2(dx, dz);
    J.rumbo += difAng(quiere, J.rumbo) * Math.min(1, dt * 12);
    const corre = e.correr && !J.cansado;
    vel = corre ? (P.zapas ? 7.8 : 6.4) : (P.zapas ? 3.3 : 2.7) * Math.max(0.5, e.mag);
    J.corre = corre;
    // la camara se acomoda sola detras cuando avanza
    if (!enCueva && cam.libre <= 0 && e.mz > 0.2) cam.yaw += difAng(J.rumbo + Math.PI, cam.yaw) * Math.min(1, dt * 1.3);
  } else J.corre = false;
  // Un salto desde parado junto al tronco también lo cruza. El jugador puede cancelar moviéndose.
  if (enCueva && libre && cueva.paso === 1 && pulso.salto && !J.alto && e.mag < 0.15 &&
      Math.abs(J.z - CUE.z - CZ.tronco - 0.65) < 0.45) cueva.impulso = 0.57;
  if (cueva.impulso > 0) {
    if (!libre || e.mag > 0.15 || !enCueva) cueva.impulso = 0;
    else { cueva.impulso -= dt; vel = 3.7; J.rumbo = Math.PI; }
  }
  // rodar: un impulso corto que esquiva golpes y bolas de tinta
  if (pulso.rodar && !enCueva && libre && J.alto === 0 && J.rueda <= 0 && J.giro <= 0 && J.energia > 0.12) { J.rueda = 0.45; J.energia -= 0.14; J.ataque = 0; J.cola = false; sonido.salto(); }
  if (J.rueda > 0) { J.rueda -= dt; vel = 9.5; }
  J.vel = vel;
  const y0 = enCueva ? 0 : suelo(J.x, J.z) + J.alto;
  let nx = J.x + (Math.sin(J.rumbo) * vel + J.ex) * dt, nz = J.z + (Math.cos(J.rumbo) * vel + J.ez) * dt;
  J.ex *= Math.exp(-6 * dt); J.ez *= Math.exp(-6 * dt);
  for (const c of colisiones) {
    if (c.montes && !P.lapiz)continue;
    if (c.tope !== undefined && y0 > c.tope - 0.25) continue; // arriba de algo alto (el crayon gigante) no choca con su costado
    const dx = nx - c.x, dz = nz - c.z, d = Math.hypot(dx, dz), min = c.r + 0.35;
    if (d < min && d > 0.0001) { nx = c.x + dx / d * min; nz = c.z + dz / d * min; if (vel > 1.5) J.toque = c; }
  }
  if(!enCueva && P.lapiz && J.x>100 && J.z<-110)[nx,nz]=MONTES.borde(nx,nz);
  if(!enCueva && P.fin1 && J.alto<.4 && enPuente(J.x,J.z,1.33)){
    const [ax,az]=PUENTE.a,[bx,bz]=PUENTE.b;
    const largo=Math.hypot(bx-ax,bz-az), ux=(bx-ax)/largo,uz=(bz-az)/largo;
    const avance=(nx-ax)*ux+(nz-az)*uz;
    if(avance>.35&&avance<largo-.35){
      const lateral=(nx-ax)*uz-(nz-az)*ux;
      const deMas=lateral-Math.max(-1.14,Math.min(1.14,lateral));
      nx-=uz*deMas;nz+=ux*deMas;
    }
  }
  if(!enCueva&&P.llaveLaguna&&J.alto<.3&&nx>231.35&&nx<257.5&&Math.abs(J.z+48)<1.71){
    nz=Math.max(-49.37,Math.min(-46.63,nz));
  }
  if (enCueva) { [J.x, J.z] = moverEnCueva(nx, nz, Math.cos(J.rumbo) * vel, dt); actualizarCueva(dt); }
  else if ((hT(nx, nz) > -6.9 || enPuente(nx, nz, 1.25) || pisoEn(nx, nz) > -90 || puenteEn(nx, nz, 1.4) > -90) && Math.hypot(nx, nz) < 420
    && !(J.alto < 0.3 && aguaEn(nx, nz) && !aguaEn(J.x, J.z)) && !bloqueAlto(nx, nz, y0)
    || (!enCueva && J.alto > 0.2 && enParque(nx, nz) && !bloqueAlto(nx, nz, y0))) { J.x = nx; J.z = nz; }
  // si el piso de abajo baja de golpe (borde de una plataforma, salto sobre el agua) cae en vez de teletransportarse
  if (!enCueva) { const sobra = y0 - suelo(J.x, J.z); if (J.alto > 0 || sobra > 0.35) J.alto = Math.max(0, sobra); }
  // salto
  // Recordar 130 ms una pulsación ligeramente anterior al aterrizaje.
  if (!libre) J.saltoPendiente = 0;
  else if (pulso.salto) J.saltoPendiente = 0.13;
  if (J.saltoPendiente > 0 && J.rueda <= 0) {
    J.saltoPendiente -= dt;
    if (J.alto === 0) { J.saltoPendiente = 0; J.vy = P.botas ? 7.6 : 6.6; sonido.salto(); }
    else if (P.capa && !J.doble) { J.saltoPendiente = 0; J.doble = true; J.vy = 6.3; sonido.salto(); bip(880, 0.12, "sine", 0.06, 0, 1500); FX.anillo(J.x, suelo(J.x, J.z) + J.alto, J.z, 0xffffff, 1.5, 0.3); }
  }
  // con la capa: doble salto y, dejando apretado, planeo
  // cuando la misión depende de una perra y está cerca del lugar, su botón titila
  if (!enCueva && !DUN.dentro) for (const [k, el, falta, lugar, r] of [[PK, elKira, faltaKira(), POZO, 40], [PL, elLola, P.mapa && !P.capa && !P.lana, PASO_LOLA[0], 9]]) {
    const ya = falta && !k.tarea && Math.hypot(lugar[0] - J.x, lugar[1] - J.z) < r;
    if (ya !== k.titila) { k.titila = ya; el.classList.toggle("titila", !!ya); }
  }
  CORRER.el.classList.toggle("titila", !P.corrio && libre && e.mag > 0.6 && P.tut);
  J.planea = P.capa && J.doble && e.tenSalto && J.vy < -1.6 && J.alto > 0;
  J.vy -= 19 * dt; if (J.planea) J.vy = Math.max(J.vy, -1.6);
  J.alto += J.vy * dt;
  if (J.alto <= 0) { J.alto = 0; J.vy = 0; J.doble = false; }
  if(LAGUNA.saltando)LAGUNA.volar(libre?dt:0);
  if(DUN.subida)DUN.moverSalto(libre?dt:0);
  // energia
  if (J.corre && dificultad() !== 0) { J.energia -= (P.zapas ? 0.07 : 0.11) * dt; if (J.energia <= 0) { J.energia = 0; J.cansado = true; } }
  else { J.energia = Math.min(1, J.energia + 0.3 * dt); if (J.energia > 0.35) J.cansado = false; }
  // boton rojo: hablar, comprar o dar un espadazo
  if (pulso.ataque && libre && !enCueva) {
    if (cerca === "kiosco") { if (!P.figuMision && P.espada) MAS.ofrecerAlbum(); else abrirTienda(); }
    else if (cerca === "avion") AVION.volar();
    else if (cerca === "puerta") CASAS.entrar();
    // al terminar una charla, los toques que siguen no la vuelven a abrir enseguida con la misma persona
    else if (cerca) { const quien = cerca, C = conversar; if (quien.puesto || C.quien !== quien || performance.now() > C.hasta) { C.quien = quien; C.hasta = Infinity; Promise.resolve(conversar(quien)).finally(() => { if (C.quien === quien) C.hasta = performance.now() + 1500; }); } else if (C.hasta < Infinity) C.hasta = Math.max(C.hasta, performance.now() + 900); }
    else if (!P.espada) { if (performance.now() > cartelHasta) decir(enCueva ? "Todavía no tenés espada." : "Todavía no tenés espada. Papá te la va a armar."); }
    else if (J.rueda <= 0 && J.giro <= 0) { if (J.ataque <= 0) empezarGolpe(); else J.cola = true; }
  }
  // golpe cargado: dejar apretado el boton rojo y soltar
  if (libre && P.espada && e.tenAtaque && !cerca && J.giro <= 0 && J.rueda <= 0) {
    J.carga += dt;
    if (J.carga > 0.4 && Math.random() < 0.5) { const a = Math.random() * 6.28; FX.gota(J.x + Math.cos(a) * 0.9, suelo(J.x, J.z) + J.alto + 0.2 + Math.random(), J.z + Math.sin(a) * 0.9, -Math.cos(a) * 2, 1, -Math.sin(a) * 2, 0xffe14a, 0.08, 0.3, 0); }
    if (J.carga >= 0.85 && !J.cargaLista) { J.cargaLista = true; bip(990, 0.1, "triangle", 0.1); bip(1480, 0.14, "triangle", 0.1, 0.08); FX.anillo(J.x, suelo(J.x, J.z) + J.alto + 0.2, J.z, 0xffe14a, 1.7, 0.3); }
  } else {
    if (J.cargaLista && libre && P.espada) giroCargado();
    J.carga = 0; J.cargaLista = false;
  }
  if (J.giro > 0) J.giro -= dt;
  if (pulso.kira && libre && (!enCueva || cueva.paso === 3) && !DUN.kira()) llamarKira();
  if (pulso.lola && libre && (!enCueva || cueva.paso === 4)) llamarLola();
  if (J.ataque <= 0) J.comboT = Math.max(0, J.comboT - dt);
  if (J.ataque > 0) {
    J.ataque -= dt;
    if (J.ataque <= 0) { J.comboT = 0.5; if (J.cola && libre) empezarGolpe(); }
    if (!J.pego && J.ataque > 0 && J.ataque < J.durAtq - 0.2) {
      J.pego = true;
      const remate = J.combo === 2, alcance = (P.crayon ? 3.0 : 2.3) + (remate ? 0.5 : 0);
      if (remate) FX.sacudir(0.12);
      for (const b of borrones) {
        if (b.dormido || b.muere || !alFrente(b.x, b.z, alcance + (b.s - 1) * 0.5)) continue;
        golpear(b, (P.crayon ? 2 : 1) + (remate ? 1 : 0), remate);
      }
      JEFE.espadazo(alcance, (P.crayon ? 2 : 1) + (remate ? 1 : 0), remate);
      for (const a of arbustos) {
        if (a.vuelve > 0 || !alFrente(a.x, a.z, alcance - 0.2)) continue;
        cortarArbusto(a);
      }
      manzanos.forEach((m, i) => {
        if (P.manz.includes(i) || !alFrente(m.x, m.z, alcance + 0.3)) return;
        P.manz.push(i); guardar(); m.tiembla = 0.5; sonido.puf(); FX.hojas(m.x, suelo(m.x, m.z) + 2.2, m.z); FX.frenar(0.05);
        m.frutas.forEach((f) => (f.visible = false));
        tirar("manzana", m.x, m.z, true, 2); tirar("moneda", m.x, m.z);
        decir(P.manz.length < 3 ? `💭 ¡Una manzana! Ya tengo ${P.manz.length} de 3.` : REGALOS.mama.traer);
        pintarEstrellas();
      });
    }
  }
  sinPulsos();
  // animacion
  if (gestoT > 0) gestoT -= dt;
  const conKay = !!acciones.golpe1;
  if (conKay && J.giro > 0) { if (animActual !== "giro") { aTiempo("giro", 0.5); animar("giro", true, 0.06); } }
  else if (conKay && J.rueda > 0) { if (animActual !== "rodar") { aTiempo("rodar", 0.45); animar("rodar", true, 0.06); } }
  else if (J.ataque > 0) { if (!conKay) animar(acciones.espada ? "espada" : "correr"); }
  else if (conKay && J.inmune > 1.3) { if (animActual !== "dolor") { aTiempo("dolor", 0.3); animar("dolor", true, 0.05); } }
  else if (AVION.volando) animar("quieto", false, 0.25);
  else if (conKay && (J.alto > 0.25 || (J.alto > 0.04 && J.vy > 0))) animar("saltar", false, 0.1); // las piernas las mueve enElAire (28)
  else if (conKay && J.carga > 0.2) animar("cargar", false, 0.12);
  else if (enCueva && cueva.empuja > 0 && acciones.empujar) {
    gestoT=0; animar("empujar", false, .13);
  }
  else if (vel > 0.1) { gestoT = 0; andar(vel,dt); }
  else if (gestoT > 0) animar(gesto);
  else if (acciones.charla && !cine.activa && dlg.abierto && elDlgQuien.textContent === "Santino") animar("charla", false, 0.25);
  else if (acciones.quieto) animar("quieto", false, 0.25);
  else { animar("caminar"); acciones.caminar.timeScale = 0; }
  // sin animaciones de KayKit, el esquive y el giro se hacen girando el cuerpo entero
  const kr = J.rueda > 0 && !conKay ? 1 - J.rueda / 0.45 : 0;
  santino.position.set(J.x, suelo(J.x, J.z) + J.alto + Math.sin(kr * Math.PI) * 0.35, J.z);
  santino.rotation.set(kr * Math.PI * 2, J.rumbo + (J.giro > 0 && !conKay ? (1 - J.giro / 0.45) * Math.PI * 2 : 0), 0);
  if (J.planea && Math.random() < 0.4) FX.gota(J.x, suelo(J.x, J.z) + J.alto + 0.9, J.z, 0, 0.3, 0, 0xffffff, 0.07, 0.4, 0);
  if (J.inmune > 0) { J.inmune -= dt; santino.visible = Math.floor(t * 14) % 2 === 0 || J.inmune <= 0; }

  // --- perras ---
  if(!DUN.subida)for (const k of perras) {
    let tx, tz, rapido = 8;
    if (k.tarea) {
      [tx, tz] = k.tarea.pts[k.tarea.i]; rapido = 6.5;
    } else {
      tx = J.x - Math.sin(J.rumbo) * k.atras + Math.cos(J.rumbo) * k.lado;
      tz = J.z - Math.cos(J.rumbo) * k.atras - Math.sin(J.rumbo) * k.lado;
    }
    if (enCueva && !k.tarea) { const r = pasoCueva(k.x, k.z, tx, tz); if (r) [tx, tz] = r; }
    const pelea = k.tarea ? null : combatePerra(k, dt, t, libre);
    if (pelea) [tx, tz, rapido] = pelea;
    const dx = tx - k.x, dz = tz - k.z, d = Math.hypot(dx, dz);
    let v = 0;
    if (k.tarea && k.tarea.espera > 0) {
      k.tarea.espera -= dt;
      if (!k.tarea.sinCavar && Math.floor(t * 8) % 3 === 0 && Math.random() < 0.3) puf(k.x, suelo(k.x, k.z) + 0.2, k.z, 0xb98450, 2, 0.5);
      if (k.tarea.espera <= 0) { const f = k.tarea.fin; k.tarea = null; if (f) f(); }
    } else if (k.tarea) {
      if (d < 0.35) {
        const i = k.tarea.i; k.tarea.i++;
        if (k.tarea.alLlegar) k.tarea.alLlegar(i);
        if (k.tarea && k.tarea.espera <= 0 && k.tarea.i >= k.tarea.pts.length) { const f = k.tarea.fin; k.tarea = null; if (f) f(); }
        else if (k.tarea && k.tarea.i >= k.tarea.pts.length) k.tarea.i = k.tarea.pts.length - 1;
      } else {
        v = rapido; const paso = Math.min(d, v * dt);
        k.x += dx / d * paso; k.z += dz / d * paso;
        k.rumbo += difAng(Math.atan2(dx, dz), k.rumbo) * Math.min(1, dt * 12);
      }
    } else if (d > 30) { k.x = tx; k.z = tz; }
    else if (d > 0.45) {
      v = Math.min(rapido, d * 2.6);
      k.x += dx / d * v * dt; k.z += dz / d * v * dt;
      k.rumbo += difAng(Math.atan2(dx, dz), k.rumbo) * Math.min(1, dt * 10);
    } else k.rumbo += difAng(J.rumbo, k.rumbo) * Math.min(1, dt * 3);
    if (enCueva && !k.tarea) [k.x, k.z] = fueraCueva(k.x, k.z);
    else if (!enCueva && d < 30 && !k.tarea) [k.x, k.z] = fueraDeCol(k.x, k.z, 0.3); // en una mision siguen su ruta (huecos y tuneles)
    k.gesto = Math.max(0, k.gesto - dt);
    const cava = k.tarea && k.tarea.espera > 0 && !k.tarea.sinCavar;
    // patas, cola y orejas (11b-perras-cuerpo.js); el cuerpo sube y baja al ritmo de las patas
    // Acompañar el frenado con las patas y la cola, sin cambiar el recorrido de la misión.
    const velocidad=dt>0&&k.ultimoX!==undefined?Math.hypot(k.x-k.ultimoX,k.z-k.ultimoZ)/dt:0;
    k.ultimoX=k.x;k.ultimoZ=k.z;
    const real=velocidad>12||cava ? 0 : Math.min(v,velocidad);
    k.trote=(k.trote||0)+(real-(k.trote||0))*(1-Math.exp(-dt*16));
    if(k.trote<.025||cava)k.trote=0;
    const atenta=dlg.abierto&&d<2&&!k.tarea;
    if(atenta)k.rumbo+=difAng(Math.atan2(J.x-k.x,J.z-k.z),k.rumbo)*(1-Math.exp(-dt*7));
    const fase = CUERPO_PERRA.tick(k, k === PK ? "kira" : "lola", k.trote, dt, t, k.gesto > 0 ? 1 : atenta ? .78 : k.trote < 0.3 && d < 1.6 ? 0.35 : 0, cava);
    const mueve = Math.min(1, k.trote / 2), galopa = Math.max(0, Math.min(1, (k.trote - 4.5) / 2.5));
    const trote = Math.abs(Math.sin(fase)) * mueve;
    k.p.position.set(k.x, suelo(k.x, k.z) + trote * 0.035 + Math.abs(Math.sin(k.gesto * 10)) * 0.18 * Math.min(1, k.gesto * 3), k.z);
    k.p.rotation.set(cava ? 0.3 : k.huele > 0 ? 0.22 + Math.sin(t * 22) * 0.07 : mueve * (Math.sin(fase * 2) * 0.025 + Math.sin(fase) * 0.09 * galopa), k.rumbo, mueve ? Math.sin(fase) * 0.035 * mueve : Math.sin(t * 2 + k.paso) * 0.015);
  }

  // --- estrellas ---
  for (const s of estrellas) {
    if (s.cae > 0) {
      s.cae -= dt; const k = Math.max(0, s.cae / 1.2);
      s.m.visible = true; s.m.scale.setScalar(1);
      s.m.position.set(s.x + k * 16, s.y + k * 38, s.z + k * 6); s.m.rotation.y = t * 9;
      FX.gota(s.m.position.x, s.m.position.y, s.m.position.z, 0, 0, 0, 0xfff3a0, 0.2, 0.5, 0);
      if (s.cae <= 0) { FX.anillo(s.x, s.y - 1, s.z, 0xffe14a, 2.8, 0.5); FX.brillo(s.x, s.y, s.z); if (Math.hypot(s.x - J.x, s.z - J.z) < 40) { FX.sacudir(0.14); bip(220, 0.25, "triangle", 0.12, 0, 90); } }
      continue;
    }
    if (s.tomada === 1) { if (P.fin1 && (s.vuelve -= dt) <= 0) caerEstrella(s); continue; }
    if (s.tomada > 0) {
      s.tomada = Math.min(1, s.tomada + dt * 2.2);
      s.m.position.y = s.y + s.tomada * 1.6; s.m.rotation.y += dt * 18; s.m.scale.setScalar(1 - s.tomada);
      if (s.tomada === 1) { s.m.visible = false; s.vuelve = 120 + Math.random() * 80; /* se venden a 5 monedas: si caen seguido, el kiosco se vacía en un rato */ }
      continue;
    }
    s.m.rotation.y = t * 1.6; s.m.position.y = s.y + Math.sin(t * 2 + s.x) * 0.1;
    if (Math.hypot(s.x - J.x, s.z - J.z) < 1.1 && J.alto < 1.6) {
      s.tomada = 0.001; J.estrellas++; P.nEst = J.estrellas; sonido.estrella(); FX.brillo(s.x, s.m.position.y, s.z, 0xffd84a); FX.anillo(s.x, s.m.position.y - 0.4, s.z, 0xffe14a, 1.6, 0.4);
      if (!P.vioEstrella) { P.vioEstrella = true; decir("💭 ¡Una estrella fugaz! ¿Se la podré vender al del kiosco?"); }
      else if (J.estrellas === 10) decir("¡Diez estrellas! Llevalas al kiosco.");
      guardar(); pintarEstrellas();
    }
  }

  // --- cosas sueltas ---
  for (let i = sueltos.length - 1; i >= 0; i--) {
    const s = sueltos[i]; s.edad += dt;
    const dx = J.x - s.x, dz = J.z - s.z, d = Math.hypot(dx, dz) || 0.001;
    const viene = s.directo ? s.edad > 0.6 : s.edad > 0.5 && d < (P.iman ? 6 : 1.7);
    // el gesto de juntar arranca cuando ya casi lo tiene; si llegan varios juntos no vuelve a empezar
    if (viene && d < 1.5 && !s.mano) { s.mano = true; if (!(J.junta > 0.12)) J.junta = 0.55; }
    if (viene) {
      const paso = Math.min(d, (s.directo ? 13 : 8) * dt);
      s.x += dx / d * paso; s.z += dz / d * paso; s.y += (0.55 + J.alto - s.y) * Math.min(1, dt * 8);
    } else {
      s.x += s.vx * dt; s.z += s.vz * dt; s.vy -= 14 * dt; s.y += s.vy * dt;
      if (s.y < 0) { s.y = 0; s.vy *= -0.45; s.vx *= 0.5; s.vz *= 0.5; }
    }
    s.m.position.set(s.x, suelo(s.x, s.z) + 0.3 + s.y, s.z); s.m.rotation.y = t * 4 + i;
    let fuera = !s.directo && s.edad > 30;
    if (viene && d < 0.5) {
      fuera = true; FX.brillo(s.x, s.m.position.y, s.z, s.tipo === "corazon" ? 0xff6a7a : 0xffd84a);
      if (s.tipo === "moneda") { ganarMoneda(); guardar(); }
      else if (s.tipo === "corazon") { if (J.vidas < J.maxVidas) J.vidas++; pintarVidas(); sonido.estrella(); }
      else sonido.estrella();
    }
    if (fuera) { scene.remove(s.m); sueltos.splice(i, 1); }
  }

  // --- arbustos y manzanos ---
  for (const a of arbustos) {
    if (a.vuelve > 0) { a.vuelve -= dt; if (a.vuelve <= 0) { a.g.visible = true; a.crece = 0.01; } }
    else if (a.crece < 1) { a.crece = Math.min(1, a.crece + dt * 1.5); a.g.scale.setScalar(a.crece); }
  }
  for (const m of manzanos) if (m.tiembla > 0) { m.tiembla -= dt; m.g.rotation.z = Math.sin(t * 40) * 0.06 * m.tiembla * 2; }

  // --- borrones ---
  // cerca de los desafios, del kiosco y del comienzo los borrones no molestan
  const tranquilo = Math.hypot(J.x, J.z - 2) < 9 || Object.values(LUG).some(([lx, lz]) => Math.hypot(lx - J.x, lz - J.z) < 7.5);
  for (const b of borrones) {
    if (b.dormido) continue;
    if (b.muere === -1) {
      // los comunes vuelven a aparecer despues de un rato, cuando Santino esta lejos
      if (b.tipo !== "ladron" && !b.final && !b.hijo) {
        b.vuelve -= dt;
        if (b.vuelve <= 0 && Math.hypot(b.cx - J.x, b.cz - J.z) > 16) { if (b.clase === "coraza") ponerCoraza(b, true); b.alerta = false; b.muere = 0; b.golpes = b.golpes0; b.x = b.cx; b.z = b.cz; b.g.visible = true; }
      }
      continue;
    }
    if (b.muere > 0) {
      b.muere -= dt;
      const k = Math.max(0, b.muere / 0.45);
      b.g.scale.set(b.s * (1 + (1 - k) * 0.8), b.s * k, b.s * (1 + (1 - k) * 0.8));
      if (b.muere <= 0) {
        b.muere = -1; b.g.visible = false; b.vuelve = b.s >= 1.4 ? 70 : 45;
        flor(b.x, b.z);
        if (b.tipo === "ladron") {
          P.ladron.push(b.idLadron); guardar();
          tirar("pedazo", b.x, b.z, true); tirar("moneda", b.x, b.z);
          decir(pedazos() < 4 ? `💭 ¡Un pedazo del mapa! Ya tengo ${pedazos()} de 4.` : REGALOS.abuelo.traer);
        } else {
          const n = b.s >= 1.4 ? 5 : b.clase === "comun" ? 2 : 3;
          for (let i = 0; i < n; i++) tirar("moneda", b.x, b.z);
          if (b.s >= 1.4 && !b.hijo && !b.final) partir(b);
          if (J.vidas < J.maxVidas && (b.s >= 1.4 || Math.random() < 0.35)) tirar("corazon", b.x, b.z);
        }
        pintarEstrellas();
      }
      continue;
    }
    const dx = J.x - b.x, dz = J.z - b.z, d = Math.hypot(dx, dz) || 0.001;
    let salto = 0;
    b.dolor = Math.max(0, b.dolor - dt);
    if (b.tipo === "ladron") {
      // el ladron no pega: se escapa corriendo, pero no se aleja mucho de su lugar
      if (P.espada && libre && d < 7.5) {
        let ex = b.x - dx / d * 4.3 * dt, ez = b.z - dz / d * 4.3 * dt;
        const lejos = Math.hypot(ex - b.cx, ez - b.cz);
        if (lejos > 9) { ex = b.cx + (ex - b.cx) / lejos * 9; ez = b.cz + (ez - b.cz) / lejos * 9; }
        [b.x, b.z] = fueraDeCol(ex, ez, 0.5);
        b.g.rotation.y = Math.atan2(-dx, -dz);
        salto = Math.abs(Math.sin(t * 11 + b.fase)) * 0.3;
      } else {
        b.g.rotation.y += dt * 0.8;
        salto = Math.abs(Math.sin(t * 3 + b.fase)) * 0.1;
      }
    } else if (b.susto > 0) {
      // asustado por Lola o aturdido por Kira: tiembla y no ataca
      b.susto -= dt; salto = Math.abs(Math.sin(t * 30)) * 0.06; b.g.rotation.y += Math.sin(t * 40) * 0.08;
    } else if (b.aire > 0 || (P.espada && libre && !tranquilo && d < 9.5 && b.dolor <= 0 && Math.hypot(b.x - b.cx, b.z - b.cz) < 14)) {
      salto = moverHostil(b, dx, dz, d, dt, t); if (!b.vuela) [b.x, b.z] = fueraDeCol(b.x, b.z, 0.4 * b.s);
    } else if (b.dolor <= 0) {
      const hx = b.cx - b.x, hz = b.cz - b.z, hd = Math.hypot(hx, hz);
      if (hd > 0.3) { b.x += hx / hd * 1 * dt; b.z += hz / hd * 1 * dt; } else b.alerta = false;
      salto = Math.abs(Math.sin(t * 2.5 + b.fase)) * 0.08;
    }
    b.g.position.set(b.x, suelo(b.x, b.z) + salto, b.z);
    const aplasta = 1 + Math.sin(t * 6 + b.fase) * 0.06 - b.dolor * 0.8;
    b.g.scale.set(b.s / aplasta, b.s * aplasta, b.s / aplasta);
    if (b.tipo !== "ladron" && P.espada && libre && !tranquilo && b.susto <= 0 && salto < 0.9 && d < 0.85 * b.s + 0.25 && J.alto < 0.7) herir(dx, dz, d);
  }
  tickCombate(dt, t, libre);

  // --- desafios de la familia ---
  if (libre) {
    // maderas del taller
    maderas.forEach((m, i) => {
      if (!P.papaHablo || P.mad.includes(i) || Math.hypot(m.x - J.x, m.z - J.z) > 1.2) return;
      P.mad.push(i); guardar(); m.m.visible = m.faro.visible = false; sonido.estrella();
      tirar("madera", m.x, m.z, true);
      decir(P.mad.length < 3 ? `💭 ¡Una madera! Ya tengo ${P.mad.length} de 3.` : REGALOS.papa.traer);
      pintarEstrellas();
    });
    // piedras con numeros
    if (!P.piedras) {
      let sobre = -1;
      piedras.forEach((p, i) => { if (Math.hypot(p.x - J.x, p.z - J.z) < 0.85 && J.alto < 0.3) sobre = i; });
      if (sobre !== piedraAhora) {
        piedraAhora = sobre;
        if (sobre === sigPiedra) {
          piedras[sobre].arriba.color.set(0x9dff8a); sonido.nota(sobre); sigPiedra++;
          voz(["Uno", "Dos", "Tres", "Cuatro"][sobre], 1.9, 1);
          if (sigPiedra === 4) { P.piedras = true; guardar(); sonido.timbre(); pintarEstrellas(); }
        } else if (sobre > sigPiedra) {
          sigPiedra = 0; piedras.forEach((p) => p.arriba.color.set(0xffffff)); sonido.mal();
          decir("¡Uy! Arrancá otra vez desde el uno.");
        }
      }
    }
    for (const k in REGALOS) {
      const r = REGALOS[k], d = Math.hypot(LUG[k][0] - J.x, LUG[k][1] - J.z);
      if (P[r.clave] || enCueva) continue;
      if (k === "papa" && !P.papaHablo) { if (d < 4) pedirMaderas(); continue; }
      if (LISTO[k]() && d < (k === "tio" ? 5 : 3.3)) { entregar(k); break; }
      // la pista se dice al acercarse
      if (d < 7 && !LISTO[k]() && (pistaDada[k] || 0) < t && performance.now() > cartelHasta) {
        pistaDada[k] = t + 40;
        decirUnaVez(r.espada && !P.espada ? "Para esto hace falta la espada. Primero ayudá a papá en el taller." : r.pista);
      }
    }
  }
  matFaro.opacity = 0.16 + Math.sin(t * 3) * 0.06;
  for (const k in faros) faros[k].visible = !cine.activa && !enCueva && !P[REGALOS[k].clave] && (k === "papa" ? P.tut : P.espada) && Math.hypot(LUG[k][0] - J.x, LUG[k][1] - J.z) > 9;
  for (const k in REGALOS) {
    const n = NPC[k]; if (!n || !n.p.visible || pausa) continue;
    if (Math.hypot(n.x - J.x, n.z - J.z) < 9) n.p.rotation.y += difAng(Math.atan2(J.x - n.x, J.z - n.z), n.p.rotation.y) * Math.min(1, dt * 4);
  }
  kiosquero.userData.cabeza.rotation.z = Math.sin(t * 1.5) * 0.06;
  kiosquero.userData.brazos[0].rotation.x = Math.hypot(LUG.kiosco[0] - J.x, LUG.kiosco[1] - J.z) < 6 ? -2.6 + Math.sin(t * 8) * 0.3 : 0;

  // --- interfaz ---
  elEnergia.style.setProperty("--e", J.energia.toFixed(3));
  elEnergia.parentElement.classList.toggle("llena", J.energia > 0.985);
  elEnergia.style.filter = J.cansado ? "hue-rotate(-70deg)" : "";
  if (P.mapa && !enCueva && t >= (pintarMapa.proximo || 0)) {
    pintarMapa.proximo = t + 1/18;
    pintarMapa();
  }
  if (cartelHasta && performance.now() > cartelHasta) { cartel.style.opacity = 0; cartelHasta = 0; }
}

