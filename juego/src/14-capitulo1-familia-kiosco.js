// ---------- la familia: cada uno aparece al resolver su desafio ----------
const REGALOS = {
  papa: { clave: "espada", premio: "💭 ¡Tengo espada y escudo, como un caballero!",
    pista: "El taller de papá está vacío. Dejó una nota que dice: salí a buscar maderas. ¡Juntá tres maderas!",
    traer: "¡Ya tenés las tres maderas! Llevalas al taller de papá.",
    primero: [["Papá", "¡Las tres maderas! Bancame un minutito... ¡listo! Acá tenés tu espada y tu escudo."], ["Papá", "Con el botón rojo tirás espadazos. Si aparece algún borrón, lo limpiás así, ¿viste?"],
      ["Papá", "Mamá, los abuelos y el tío también andan por acá, pero lejos. Seguí las luces. ¡Suerte, campeón!"]],
    despues: [["Papá", "¡Vos podés, campeón! A los borrones se los limpia con la espada."]] },
  mama: { clave: "mochila", premio: "💭 ¡Mi mochila nueva, con la merienda adentro!", espada: true,
    pista: "Mamá quiere hacer la merienda, pero le faltan manzanas. ¡Pegale a los manzanos con la espada!",
    traer: "¡Tres manzanas! Llevalas a casa, con mamá.",
    primero: [["Mamá", "¡Mi amor, me trajiste las manzanas! Ya está lista la merienda."], ["Mamá", "Te la guardo en tu mochila nueva. En la primaria la vas a llevar todos los días, ¿eh?"],
      ["Mamá", "Y si te raspás, vení a casa que mamá te cura con un besito."]],
    despues: [["Mamá", "Una merienda rica, un besito, ¡y a seguir la aventura!"]] },
  abuelo: { clave: "mapa", premio: "💭 ¡Tengo el mapa del abuelo!", espada: true,
    pista: "Los borrones ladrones rompieron el mapa del abuelo. ¡Corré y atrapalos! Kira también puede buscar un pedazo.",
    traer: "¡Tenés los cuatro pedazos! Llevalos al mirador del abuelo.",
    primero: [["Abuelo", "¡Santino, pibe! Esos borrones atorrantes me rompieron el mapa en cuatro pedazos."], ["Abuelo", "¡Y vos me los trajiste todos! Mirá vos... los pego... ¡y listo!"],
      ["Abuelo", "Ahora lo tenés arriba, en la esquina. Ahí te fijás para dónde ir."]],
    despues: [["Abuelo", "Si te perdés, mirás el mapa y listo. La casita es nuestra casa."]] },
  abuela: { clave: "capa", premio: "💭 ¡Una capa de superhéroe! Y tengo un corazón más.",
    pista: "La lana de la abuela quedó adentro de la huerta. Vos no pasás... ¡pero Lola sí! Tocá el botón de Lola.",
    traer: "¡Lola tiene la lana! Llevásela a la abuela.",
    primero: [["Abuela", "¡Ay, mi cielo! ¡Lola me trajo la lana que había perdido!"], ["Abuela", "Con esta lana te termino la capa... ¡ya está, tesoro!"],
      ["Abuela", "Con la capa estás más fuerte. ¡Un corazón más para vos!"]],
    despues: [["Abuela", "¡Pero qué lindo que te queda la capa! Vení que te doy un beso."]] },
  tio: { clave: "reloj", premio: "💭 ¡El reloj del tío! Ahora sé cuándo es el recreo.",
    pista: "Las piedras tienen números. Pisalas en orden: uno, dos, tres y cuatro.",
    traer: "",
    primero: [["Tío", "¡Eeeh, Santi! ¡Contaste hasta cuatro y sonó el timbre! ¡Sos un crack!"], ["Tío", "Tomá, te regalo mi reloj. En la primaria hay horarios: hora de entrar, hora del recreo y hora de volver a casa."],
      ["Tío", "Y cuando suena el timbre... ¡es recreo!"]],
    despues: [["Tío", "¿Escuchaste el timbre? ¡A jugar al recreo, campeón!"]] },
};
const pistaDada = {};
function aplicarObjetos() {
  elMapa.classList.toggle("oculto", !P.mapa);
  espada.visible = escudo.visible = P.espada; MORRAL.ver();
  hoja.material = toon(P.crayon ? 0xff5a3c : 0xe8c07a); // hasta que llega el modelo del kiosco (27p-cosas.js)
  J.maxVidas = 5 + (P.capa ? 1 : 0) + P.corExtra;
  J.vidas = Math.min(J.vidas, J.maxVidas);
  for (const k in REGALOS) {
    if (NPC[k]) NPC[k].p.visible = P[REGALOS[k].clave] || k === "papa";
    faros[k].visible = !P[REGALOS[k].clave] && (k === "papa" ? P.tut : P.espada);
  }
  maderas.forEach((m, i) => { m.m.visible = m.faro.visible = P.papaHablo && !P.mad.includes(i); });
  manzanos.forEach((m, i) => m.frutas.forEach((f) => (f.visible = !P.manz.includes(i))));
  ovillos.forEach((o) => (o.m.visible = !P.lana));
  pozo.visible = !P.cavado && !P.mapa;
  piedras.forEach((p) => p.arriba.color.set(P.piedras ? 0x9dff8a : 0xffffff));
  pintarVidas(); pintarEstrellas();
}
function npcCerca() {
  if (Math.hypot(LUG.kiosco[0] - J.x, LUG.kiosco[1] - J.z) < 3.3) return "kiosco";
  let mejor = null, dMin = 2.4;
  for (const k in REGALOS) {
    const n = NPC[k]; if (!n || !P[n.clave]) continue;
    const d = Math.hypot(n.x - J.x, n.z - J.z);
    if (d < dMin) { dMin = d; mejor = n; }
  }
  for (const v of PASO2.vecinos) { const d = Math.hypot(v.x - J.x, v.z - J.z); if (d < dMin) { dMin = d; mejor = v; } }
  if (!JEFE.activo) for (const v of MAS.npcs) { if (!v.activo) continue; const d = Math.hypot(v.x - J.x, v.z - J.z); if (d < dMin) { dMin = d; mejor = v; } }
  if (!KER.juego && !JEFE.activo) for (const v of KER.puestos) { const d = Math.hypot(v.x - J.x, v.z - J.z); if (d < dMin) { dMin = d; mejor = v; } }
  return mejor;
}
async function conversar(n) {
  if (n.vecino) return hablarVecino(n);
  if (n.puesto && !P.jefeValle) { J.rumbo = Math.atan2(n.x - J.x, n.z - J.z); return hablar([[n.nombre, !P.tobiasHablo ? "¡Hola! Primero andá a saludar a Tobías, el grandote de sexto." : P.mancha.length < 3 ? "¡Ahora estamos jugando a la mancha con Tobías! Después jugamos, ¿dale?" : "¡Ojo con el trompo gigante! Cuando lo pares, jugamos."]]); }
  if (n.puesto) return n.juego();
  if (n.encargo) return MAS.hablarCon(n);
  J.rumbo = Math.atan2(n.x - J.x, n.z - J.z);
  await hablar(REGALOS[n.file].despues);
  if (n.file === "mama" && J.vidas < J.maxVidas) { J.vidas = J.maxVidas; pintarVidas(); sonido.estrella(); decir("💭 ¡Mamá me curó todos los corazones!"); }
}
// papa explica donde esta Santino y le pide las maderas
async function pedirMaderas() {
  const n = NPC.papa; if (!n || pausa) return;
  pausa = true;
  J.rumbo = Math.atan2(n.x - J.x, n.z - J.z);
  await hablar([
    ["Papá", "¡Santino! ¡Qué alegría verte, campeón! Estás en las Tierras de Primaria."],
    ["Papá", "Acá hay un bosque de letras, montañas de números y una torre con un timbre."],
    ["Papá", "Pero ojo: por acá anda la Nube de los Nervios, que tira borrones traviesos. Para defenderte te hace falta una espada."],
    ["Papá", "Traeme tres maderas y te la armo. ¡Buscalas donde veas una luz!"],
  ]);
  P.papaHablo = true; guardar(); aplicarObjetos(); sonido.estrella();
  pausa = false;
  decir("Buscá las tres maderas. Están donde hay una luz.");
}
// el familiar aparece con un puf, cuenta que paso y entrega su objeto
async function entregar(k) {
  const n = NPC[k], r = REGALOS[k];
  if (!n) return;
  pausa = true;
  J.rumbo = Math.atan2(n.x - J.x, n.z - J.z);
  n.p.rotation.y = Math.atan2(J.x - n.x, J.z - n.z);
  if (!n.p.visible) {
    n.p.visible = true; n.p.scale.setScalar(0.01);
    puf(n.x, suelo(n.x, n.z) + 0.9, n.z, 0xffffff, 14, 1.3); sonido.magia();
    await tw(0.6, (q) => n.p.scale.setScalar(Math.max(0.01, suave(q) * (1 + 0.25 * Math.sin(q * Math.PI)))));
    n.p.scale.setScalar(1);
  }
  await esperar(350);
  await hablar(r.primero);
  P[r.clave] = true; mostrarPremio(r.clave);
  if (r.clave === "capa") J.vidas++;
  guardar(); aplicarObjetos(); sonido.fiesta(); decir(r.premio);
  pausa = false; gesticular("festejo", 1.6);
  if (k === "papa" && !P.tormenta) { await esperar(2200); await tormenta(); }
  if (OBJETOS.every((o) => P[o]) && !P.fin1) { await esperar(2600); await lluviaDeEstrellas(); }
}

// ---------- kiosco: se compra con monedas ----------
// El primer toque elige y cuenta qué es; se compra con el botón grande. El local en 3D está en 27q-kiosco.js.
const tienda = { abierta: false, sel: 0, desde: 0, est: 0, mias: false, prueba: null, traje: "" };
const elTienda = document.getElementById("tienda"), elTMsg = document.getElementById("t-msg"), elTNom = document.getElementById("t-nom"), elTFoto = document.getElementById("t-foto");
const elComprar = document.getElementById("t-comprar"), elEstantes = [...document.querySelectorAll("#t-est button")];
const ESTANTES = ["Poderes y espadas.", "Ropa para vos.", "Cosas para Kira y Lola.", "¡Juguetes!"];
// est: estante. m: modelo de kiosco.glb. ranura: dónde se pone (una cosa por ranura, en P.puesto)
const cosa = (id, est, m, nombre, precio, texto, ranura, mas) => ({ id, est, m, nombre, precio, texto, ranura, agotado: () => P.cosas.includes(id), dar: () => { P.cosas.push(id); }, ...mas });
const conEspada = { nopuede: () => (P.espada ? "" : "Primero conseguí la espada de papá.") }, conCapa = { nopuede: () => (P.capa ? "" : "Primero conseguí la capa de la abuela.") };
const ARTICULOS = [
  { id: "alfajor", est: 0, m: "Alfajor", nombre: "Alfajor", precio: 5, texto: "Un alfajor. Te cura todos los corazones.", agotado: () => false,
    nopuede: () => (J.vidas >= J.maxVidas ? "Ya tenés todos los corazones." : ""), dar: () => { J.vidas = J.maxVidas; } },
  { id: "corazon", est: 0, m: "Corazon", nombre: "Corazón", precio: 25, texto: "Un corazón más, para siempre.", agotado: () => P.corExtra >= 2 + ((P.secretos || []).length >= 3 ? 1 : 0), dar: () => { P.corExtra++; J.vidas = 99; } },
  { id: "iman", est: 0, m: "Iman", nombre: "Imán", precio: 15, texto: "Con el imán, las monedas vienen solas.", agotado: () => P.iman, dar: () => { P.iman = true; } },
  { id: "zapas", est: 0, m: "Zapas", nombre: "Zapatillas", precio: 20, texto: "Con estas zapatillas corrés más rápido.", agotado: () => P.zapas, dar: () => { P.zapas = true; } },
  { id: "botas", est: 0, m: "Botas", nombre: "Botas saltarinas", precio: 25, texto: "Con las botas saltarinas saltás más alto.", agotado: () => P.botas, dar: () => { P.botas = true; } },
  { id: "brujula", est: 0, m: "Brujula", nombre: "Brújula", precio: 20, texto: "La brújula marca con una luz dónde están las figuritas.", agotado: () => P.brujula, dar: () => { P.brujula = true; } },
  { id: "crayon", est: 0, m: "EspCrayon", nombre: "Espada de crayón", precio: 30, texto: "La espada de crayón pega más fuerte y más lejos.", ranura: "espada", agotado: () => P.crayon, dar: () => { P.crayon = true; }, ...conEspada },
  cosa("madera", 0, "EspMadera", "Espada de colores", 60, "Una espada de madera pintada de colores.", "espada", conEspada),
  cosa("caramelo", 0, "EspCaramelo", "Espada de caramelo", 80, "La espada de caramelo. ¡Pero no la muerdas!", "espada", conEspada),
  cosa("estrellas", 0, "EspEstrellas", "Espada de estrellas", 120, "La espada de estrellas. Deja chispitas doradas.", "espada", conEspada),
  cosa("arco", 0, "EspArco", "Espada arcoíris", 150, "La espada arcoíris. ¡La más linda de todas!", "espada", conEspada),
  { id: "vender", est: 0, m: "Bolsa", nombre: "Vender estrellas", precio: 0, texto: "¿Me vendés estrellas? Te doy 50 monedas por 10 estrellas.", agotado: () => false,
    nopuede: () => (J.estrellas >= 10 ? "" : `Estrellas fugaces... ¡qué lindas! Pero te las compro de a diez, pibe. Tenés ${J.estrellas}.`),
    dar: () => { J.estrellas -= 10; P.nEst = J.estrellas; P.monedas += 50; }, hecho: "¡Trato hecho, maestro! Acá tenés 50 monedas." },
  { id: "dino", est: 1, m: "Dino", nombre: "Traje de dinosaurio", precio: 40, texto: "El traje de dinosaurio, con capucha y cola.", traje: "dino", agotado: () => !!P.dino, dar: () => { P.dino = true; } },
  cosa("gorra", 1, "Gorra", "Gorra", 30, "Una gorra azul con una estrella.", "cabeza"),
  cosa("lentes", 1, "Lentes", "Anteojos de estrella", 40, "Anteojos de sol con forma de estrella.", "ojos"),
  cosa("flores", 1, "Flores", "Corona de flores", 50, "Una corona de flores de la pradera.", "cabeza"),
  cosa("verde", 1, "CapaVerde", "Capa del bosque", 60, "Una capa verde, como el bosque.", "capa", conCapa),
  cosa("noche", 1, "CapaAzul", "Capa de la noche", 60, "Una capa azul, con la luna y las estrellas.", "capa", conCapa),
  cosa("iris", 1, "CapaArco", "Capa arcoíris", 80, "Una capa con todos los colores del arcoíris.", "capa", conCapa),
  { id: "hueso", est: 2, m: "Hueso", nombre: "Hueso", precio: 20, texto: "Un hueso. Con él, Kira y Lola pelean mejor.", agotado: () => P.hueso, dar: () => { P.hueso = true; } },
  cosa("panuelo", 2, "Panuelo", "Pañuelos rojos", 30, "Un pañuelo rojo para Kira y otro para Lola.", "cuello"),
  cosa("mono", 2, "Mono", "Moños", 35, "Un moño rosa para cada perrita.", "copete"),
  cosa("gorrito", 2, "Gorrito", "Gorritos de fiesta", 45, "Gorritos de cumpleaños para Kira y Lola.", "copete"),
  cosa("collar", 2, "Collar", "Collares de colores", 60, "Collares con bolitas de colores y un cascabel.", "cuello"),
  cosa("pelota", 3, "Pelota", "Pelota", 25, "Una pelota. La pateás, y Kira te la trae.", "juguete"),
  cosa("chasqui", 3, "Chasqui", "Chasquibum", 30, "Chasquibum. Lo tirás al piso y hace ¡pum!", "juguete"),
  cosa("burbujero", 3, "Burbujero", "Burbujero", 35, "Un burbujero, para llenar todo de burbujas.", "juguete"),
  cosa("barrilete", 3, "Barrilete", "Barrilete", 50, "Un barrilete. Si corrés, vuela más alto.", "juguete"),
  cosa("estela", 3, "Estela", "Estela arcoíris", 300, "El premio más grande del kiosco. ¡Cuando corrés, dejás un arcoíris!", "estela"),
];
const listaTienda = () => ARTICULOS.filter((a) => (tienda.mias ? a.ranura && a.agotado() : true) && a.est === tienda.est);
const elegidoTienda = () => listaTienda()[tienda.sel];
const puesta = (a) => a.id === "crayon" ? P.crayon && (!P.puesto.espada || P.puesto.espada === "crayon") : P.puesto[a.ranura] === a.id;
const misCosas = () => ARTICULOS.some((a) => a.ranura && a.agotado());
// lo que muestra la ficha de abajo; el estante en 3D se pinta solo
function pintarTienda() {
  const a = elegidoTienda(), l = listaTienda(); document.getElementById("t-monedas").innerHTML = `<i class="mon"></i> ${P.monedas}`;
  elEstantes.forEach((b, i) => { b.classList.toggle("sel", i === tienda.est); b.setAttribute("aria-selected", i === tienda.est); b.hidden = tienda.mias && !ARTICULOS.some((q) => q.est === i && q.ranura && q.agotado()); });
  if (!a) return;
  elTNom.textContent = a.nombre; elTFoto.style.backgroundImage = `url(hud/k_${a.id}.webp)`; elTFoto.hidden = COSAS.lista;
  const ya = a.agotado(), falta = a.precio - P.monedas, no = !ya && a.nopuede?.(); let clase = "", html;
  if (ya && a.ranura) { const si = puesta(a); clase = si ? "sacar" : "poner"; html = si ? (a.id === "crayon" ? "✔ En la mano" : "✔ Sacar") : a.ranura === "juguete" || a.ranura === "espada" ? "Usar" : "Poner"; if (si && a.id === "crayon") clase += " no"; }
  else if (ya) { clase = "ya no"; html = "✔ Ya es tuyo"; }
  else if (!a.precio) { clase = no ? "no" : ""; html = `<i class="estr"></i> 10 <b>➜</b> <i class="mon"></i> 50`; }
  else { clase = no || falta > 0 ? "no" : ""; html = `<i class="mon"></i> ${a.precio}`; }
  elComprar.className = clase; elComprar.innerHTML = html; elComprar.setAttribute("aria-label", ya ? elComprar.textContent : a.precio ? `Comprar por ${a.precio} monedas` : "Vender 10 estrellas");
  elComprar.style.setProperty("--va", !ya && a.precio ? Math.min(1, P.monedas / a.precio) : 1);
  document.getElementById("t-ant").hidden = document.getElementById("t-sig").hidden = l.length < 2;
}
function avisoTienda(texto) { elTMsg.textContent = texto; voz(texto, 0.85, 1, tienda.mias ? "Chispa" : "Kiosquero"); }
// lo elegido se prueba: lo usa Santino (o las perras) antes de comprarlo
function probar() { const a = elegidoTienda(); tienda.prueba = a?.ranura && a.ranura !== "juguete" && a.ranura !== "estela" ? { [a.ranura]: a.id } : null; tienda.traje = a?.traje || (a?.ranura && COSAS.choca(a.ranura, TRAJES.uno(P.traje)) ? "aventura" : ""); }
function elegirTienda(i, hablar = true) {
  const l = listaTienda(); if (!l.length) return; tienda.sel = (i + l.length) % l.length; probar(); pintarTienda();
  if (hablar) { tocarSon("ui_toque"); avisoTienda(elegidoTienda().texto); }
}
function elegirEstante(i) {
  const hay = elEstantes.map((b, k) => k).filter((k) => !elEstantes[k].hidden); if (!hay.includes(i)) return;
  tienda.est = i; tienda.sel = 0; probar(); pintarTienda(); KIOSCO.acomodar(true); tocarSon("ui_abrir"); avisoTienda(ESTANTES[i]);
}
const moverEstante = (d) => { const hay = [0, 1, 2, 3].filter((k) => !elEstantes[k].hidden); elegirEstante(hay[(hay.indexOf(tienda.est) + d + hay.length) % hay.length]); };
function abrirTienda(mias = false) {
  soltarControles(); tienda.mias = mias; tienda.abierta = true; tienda.desde = performance.now(); tienda.sel = 0;
  tienda.est = mias ? ARTICULOS.find((a) => a.ranura && a.agotado()).est : 0;
  document.body.classList.add("enkiosco"); elTienda.classList.add("abierta"); elTienda.classList.toggle("mias", mias); probar(); pintarTienda(); KIOSCO.abrir();
  avisoTienda(mias ? "¿Qué te ponés hoy? Elegí de tus cosas." : P.monedas ? "¡Buenas, Santino! ¿Qué vas a llevar?" : "¡Buenas, Santino! Acá se paga con monedas. Las conseguís limpiando borrones y sacudiendo arbustos.");
}
function cerrarTienda() {
  if (!tienda.abierta) return;
  KIOSCO.cerrar(); tienda.abierta = false; tienda.prueba = null; tienda.traje = ""; elTienda.classList.remove("abierta"); document.body.classList.remove("enkiosco"); callar(); COSAS.vestir(); pintarEstrellas(); pintarVidas(); soltarControles();
}
const GRACIAS = { espada: "¡Qué espada, maestro! ¡Cuidala!", cabeza: "¡Te queda bárbaro!", ojos: "¡Te queda bárbaro!", capa: "¡Te queda bárbaro!", cuello: "¡Mirá qué lindas quedaron!", copete: "¡Mirá qué lindas quedaron!",
  juguete: "¡A jugar! Usalo con el botón del juguete.", estela: "¡Nadie la había comprado nunca! ¡Salí a correr!" };
function ponerse(a, si) {
  P.puesto[a.ranura] = si ? a.id : ""; if (si && a.ranura === "juguete") P.usoJuguete = false;
  if (si && COSAS.choca(a.ranura, TRAJES.uno(P.traje))) TRAJES.elegir("aventura"); // un gorro reemplaza al del traje
}
function comprar(i = tienda.sel) {
  if (i !== tienda.sel) return elegirTienda(i);
  const a = elegidoTienda(); if (!a) return;
  const no = a.nopuede ? a.nopuede() : "";
  if (a.agotado()) {
    if (!a.ranura) { sonido.mal(); avisoTienda("Eso ya lo tenés, campeón."); }
    else if (puesta(a) && a.id === "crayon") avisoTienda(a.texto);
    else { const si = !puesta(a); ponerse(a, si); guardar(); tocarSon(si ? "ui_abrir" : "ui_cerrar"); if (si) KIOSCO.festejar(a.est !== 2); else tienda.prueba = null; avisoTienda(si ? "¡Listo!" : "Te lo guardo."); }
  } else if (no) { sonido.mal(); avisoTienda(no); }
  else if (P.monedas < a.precio) { sonido.mal(); elComprar.classList.remove("nones"); void elComprar.offsetWidth; elComprar.classList.add("nones"); avisoTienda("Todavía no te alcanza. ¡Juntá más monedas y volvé!"); }
  else {
    P.monedas -= a.precio; a.dar(); if (a.ranura) ponerse(a, true); guardar(); aplicarObjetos(); COSAS.vestir(); sonido.fiesta(); KIOSCO.festejar(a.est !== 2);
    avisoTienda(a.hecho || GRACIAS[a.ranura] || "¡Es tuyo! ¡Que lo disfrutes!");
  }
  pintarTienda(); KIOSCO.marcar();
}
{
  // deslizar cambia de objeto; tocar uno lo elige
  let baja = null;
  elTienda.addEventListener("pointerdown", (e) => { baja = e.target === elTienda ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
  elTienda.addEventListener("pointerup", (e) => {
    if (!baja || baja.id !== e.pointerId) return; const dx = e.clientX - baja.x; baja = null;
    if (Math.abs(dx) > 45) return elegirTienda(tienda.sel + (dx < 0 ? 1 : -1));
    const i = KIOSCO.tocado(e.clientX, e.clientY); if (i >= 0) elegirTienda(i);
  });
  const lista = () => performance.now() - tienda.desde > 350;
  alTocar(document.getElementById("t-salir"), () => cerrarTienda()); alTocar(elComprar, () => lista() && comprar());
  alTocar(document.getElementById("t-ant"), () => elegirTienda(tienda.sel - 1)); alTocar(document.getElementById("t-sig"), () => elegirTienda(tienda.sel + 1));
  elEstantes.forEach((b, i) => alTocar(b, () => elegirEstante(i)));
  addEventListener("keydown", (e) => { if (!tienda.abierta || e.repeat) return; if (e.code === "ArrowUp" || e.code === "KeyW") moverEstante(-1); else if (e.code === "ArrowDown" || e.code === "KeyS") moverEstante(1); });
}
function entradaTienda() {
  if (pulso.izq) elegirTienda(tienda.sel - 1);
  if (pulso.der) elegirTienda(tienda.sel + 1);
  if (pulso.kira) moverEstante(-1); else if (pulso.lola) moverEstante(1); // Q y E, o los gatillos del control
  if (performance.now() - tienda.desde > 350) {
    if (pulso.atras) cerrarTienda();
    else if (pulso.salto || pulso.ataque) comprar();
  }
}

// ---------- utileria del bosque: piezas de las planchas del usuario (aligeradas con herramientas/aligerar.py) ----------
// Cada tipo de pieza se dibuja de una sola vez para todo el mundo (InstancedMesh), asi no pesa en el celular.
const PIEZAS = {};
for (const hoja of ["bosque_a_j", "bosque_b_j"]) {
  const g = (await loader.loadAsync(archivo(hoja))).scene; g.updateMatrixWorld(true);
  let mat = null;
  g.traverse((o) => {
    if (!o.isMesh) return;
    mat = mat || acabado(new THREE.MeshToonMaterial({ map: o.material.map, gradientMap: gradSuave }));
    const geo = o.geometry.clone().applyMatrix4(o.matrixWorld); geo.computeBoundingBox();
    const b = geo.boundingBox, h = b.max.y - b.min.y;
    geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); geo.scale(1 / h, 1 / h, 1 / h);
    PIEZAS[(o.name || o.parent.name).replace("bosque_", "")] = { geo, mat };
  });
}
function sembrar(clave, lista, th = 0, sombra = false) {
  const p = PIEZAS[clave]; if (!p || !lista.length) return;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const im = new THREE.InstancedMesh(p.geo, p.mat, lista.length); im.castShadow = sombra; im.frustumCulled = false;
  lista.forEach((o, i) => { E.set(0, o.rot, 0); Q.setFromEuler(E); V.set(o.x, o.y, o.z); S.setScalar(o.alto); M.compose(V, Q, S); im.setMatrixAt(i, M); });
  scene.add(im);
  if (th) { const b = new THREE.InstancedMesh(p.geo, bordeInst(th), lista.length); b.instanceMatrix = im.instanceMatrix; b.frustumCulled = false; scene.add(b); }
}
{
  const especies=[[],[],[],[]];
  ARBOLES.forEach(({x,z,s,rot},i)=>{
    const k=z< -140&&x>70?2:x< -78&&z< -140?i%2:i%4;
    especies[k].push([x,hT(x,z)-.1,z,rot,s*[5.25,5.9,6.35,4.9][k]]);
  });
  especies.forEach((lista,k)=>plantarArboleda(scene,lista,k));
  // lo demas se riega por la pradera y el bosque, sin tapar el camino ni los lugares de los desafios
  const az = mulberry32(77), A = (a, b) => a + (b - a) * az();
  const LIBRES = [[6, -24], [-19.4, -35.4], [39, -79], [-35.2, -76.2], [8, -112], [10, -50], [62, -128, 20], [142, -192, 26], [-87, -169], [-113, -173], [-121, -178], [-46, -184]];
  const ocupado = (x, z, m) => hT(x, z) < -5.6 || enCamino(x, z, 2 + m * 6) || enClaro(x, z) || Math.hypot(x, z - 2) < 9
    || LIBRES.some(([a, b, r = 8]) => Math.hypot(x - a, z - b) < r + m * 6) || colisiones.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 0.9 + m * 3);
  const regar = (clave, n, alto, { th = 0, choque = 0, zona } = {}) => {
    const l = [];
    for (let i = 0, k = 0; i < n && k < n * 25; k++) {
      const x = zona ? zona[0] + A(-zona[2], zona[2]) : A(-150, 150), z = zona ? zona[1] + A(-zona[2], zona[2]) : A(-250, -8);
      if (ocupado(x, z, choque)) continue;
      const a = alto * A(0.8, 1.25); l.push({ x, y: hT(x, z) - 0.04, z, alto: a, rot: A(0, 6.28) });
      if (choque) colisiones.push({ x, z, r: choque * a / alto });
      i++;
    }
    sembrar(clave, l, th, !!choque);
  };
  const BOSQUE = [-150, -205, 55];
  regar("a_04", 34, 0.7); regar("a_07", 34, 0.7); regar("a_03", 22, 0.32); regar("a_11", 40, 0.42); regar("a_10", 16, 0.6); regar("b_09", 26, 0.8);
  regar("a_04", 22, 0.9, { zona: BOSQUE }); regar("a_07", 22, 0.9, { zona: BOSQUE }); regar("a_11", 14, 0.45, { zona: BOSQUE }); regar("a_08", 10, 0.7, { zona: BOSQUE, th: 0.03 });
  regar("a_00", 6, 0.75, { th: 0.03, choque: 0.55 }); regar("a_06", 6, 0.75, { th: 0.03, choque: 0.55 }); regar("b_12", 6, 0.65, { th: 0.03, choque: 0.5 });
  regar("a_01", 6, 0.85, { th: 0.03, choque: 0.5 }); regar("a_02", 6, 0.7, { th: 0.03, choque: 0.5 }); regar("b_04", 5, 0.6, { th: 0.03, choque: 0.5 }); regar("b_05", 5, 0.65, { th: 0.03, choque: 0.55 });
  regar("a_09", 9, 1.0, { th: 0.03, choque: 0.5 }); regar("b_11", 9, 1.0, { th: 0.03, choque: 0.5 }); regar("b_07", 8, 0.6, { th: 0.03, choque: 0.6 }); regar("b_06", 6, 2.3, { th: 0.02, choque: 0.6 });
  regar("b_08", 18, 0.35); regar("a_05", 4, 1.7, { th: 0.02 });
  regar("a_00", 4, 1.4, { zona: BOSQUE, th: 0.03, choque: 1.0 }); regar("b_06", 5, 3.4, { zona: BOSQUE, th: 0.02, choque: 0.9 });
}

// ---------- la Nube de los Nervios: la tormenta que trae a los borrones ----------
document.body.insertAdjacentHTML("beforeend", `<div id="tormenta"></div><div id="relampago"></div>`);
document.head.insertAdjacentHTML("beforeend", `<style>
  #tormenta, #relampago { position: fixed; inset: 0; pointer-events: none; z-index: 3; opacity: 0; }
  #tormenta { transition: opacity 1.4s, background 1.4s; background: linear-gradient(#2b2344ee 0%, #3b316088 55%, #3b316022 100%); }
  #tormenta.oscuro { opacity: 1; }
  #tormenta.noche { opacity: 1; background: linear-gradient(#12163fb0 0%, #2a2f7a77 50%, #2a2f7a11 100%); }
  #relampago { background: #fffbe0; transition: opacity .35s; }
  #relampago.ya { opacity: .45; transition: none; }
</style>`);
const elTormenta = document.getElementById("tormenta"), elRelampago = document.getElementById("relampago");
const trueno = () => { bip(150, 0.7, "sawtooth", 0.2, 0, 38); bip(70, 0.9, "square", 0.1, 0.04, 30); };
const nube = new THREE.Group();
{
  const m = copiaMolde("nube"); m.position.y = -7.5; nube.add(m);
  nube.visible = false; scene.add(nube);
}
const matRayo = new THREE.MeshBasicMaterial({ color: 0xfffbe0, fog: false }), matRayo2 = new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.4, depthWrite: false, fog: false });
function rayo(x, z, desde) {
  const y0 = suelo(x, z), pts = [];
  for (let i = 0; i <= 8; i++) { const k = i / 8, s = i % 8 ? 3.4 * (1 - k * 0.4) : 0; pts.push(new THREE.Vector3(x + (desde.x - x) * (1 - k) + (Math.random() - 0.5) * s, y0 + (desde.y - y0) * (1 - k), z + (desde.z - z) * (1 - k) + (Math.random() - 0.5) * s)); }
  const curva = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.05);
  const a = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, 0.22, 5), matRayo), b = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, 0.7, 6), matRayo2);
  a.frustumCulled = b.frustumCulled = false; scene.add(a, b);
  setTimeout(() => { scene.remove(a, b); a.geometry.dispose(); b.geometry.dispose(); }, 190);
  elRelampago.classList.add("ya"); requestAnimationFrame(() => requestAnimationFrame(() => elRelampago.classList.remove("ya")));
  trueno(); FX.sacudir(0.3); FX.anillo(x, y0 + 0.1, z, 0xfff3a0, 3.4, 0.45);
  for (let i = 0; i < 10; i++) { const an = i / 10 * 6.28; FX.gota(x, y0 + 0.3, z, Math.cos(an) * 3.5, 3 + Math.random() * 3, Math.sin(an) * 3.5, i % 2 ? 0x4a3f6e : 0xfff3a0, 0.14, 0.7); }
}
function despertar(b) { if (b.clase === "coraza") ponerCoraza(b, true); b.susto = 0; b.dormido = false; b.muere = 0; b.golpes = b.golpes0; b.dolor = 0.5; b.x = b.cx; b.z = b.cz; b.g.visible = true; }
async function tormenta() {
  const n = NPC.papa, y = suelo(n.x, n.z);
  pausa = true; cine.activa = true; cine.lugar = "mundo"; document.body.classList.add("cine"); cartel.style.opacity = 0;
  const alto = new THREE.Vector3(n.x + 20, y + 21, n.z - 12); // a un costado, donde no la tapa el taller
  nube.position.copy(alto); nube.visible = true; nube.scale.setScalar(0.01); nube.lookAt(J.x + 2.5, y + 1.3, J.z + 7);
  elTormenta.className = "oscuro"; trueno();
  toma(B0, [J.x + 2.5, y + 1.3, J.z + 7], [alto.x, alto.y - 3, alto.z]);
  await tw(1.6, (k) => nube.scale.setScalar(Math.max(0.01, suave(k) * (1 + 0.15 * Math.sin(k * Math.PI)))));
  await hablar([
    ["Santino", "¿Qué pasa? ¡Se nubló todo de repente!"],
    ["Papá", "¡Es la Nube de los Nervios! Aparece cuando algo nuevo nos da un poquito de miedo."],
    ["Nube de los Nervios", "¡Jua, jua, jua! ¿Primaria? ¡Uy, qué nervios! ¡Ahí van mis borrones!"],
  ]);
  // cada rayo deja un borron
  toma(B0, [n.x + 4, y + 40, n.z + 44], [n.x - 2, y, n.z - 40]);
  viaje(B0, [n.x + 2, y + 34, n.z + 26], [n.x - 2, y, n.z - 46], 4);
  const orden = borrones.filter((b) => b.dormido && !b.final).sort((p, q) => Math.hypot(p.cx - n.x, p.cz - n.z) - Math.hypot(q.cx - n.x, q.cz - n.z));
  for (const b of orden) {
    rayo(b.cx, b.cz, alto); despertar(b);
    b.g.position.set(b.cx, suelo(b.cx, b.cz), b.cz);
    await esperar(Math.hypot(b.cx - n.x, b.cz - n.z) < 120 ? 300 : 90);
  }
  await esperar(700);
  toma(B0, [J.x - 2.6, y + 1.6, J.z + 3.6], [n.x, y + 1.2, n.z]);
  await hablar([
    ["Papá", "¡Cada rayo dejó un borrón! Pero tranqui: con tu espada los limpiás."],
    ["Papá", "Cuantos más limpies, más chiquita se hace la Nube."],
    ["Santino", "¡No le tengo nada de miedo! ¡Vamos, Kira! ¡Vamos, Lola!"],
  ]);
  elTormenta.className = "";
  const va = new THREE.Vector3(pathX(-270), 70, -290);
  tw(3, (k) => { nube.position.lerpVectors(alto, va, suave(k)); nube.scale.setScalar(1 - 0.4 * k); }).then(() => (nube.visible = false));
  P.tormenta = true; guardar();
  cine.activa = false; cine.lugar = ""; document.body.classList.remove("cine");
  pausa = false; pintarEstrellas();
  pintarPerras();
  decir("¡Limpiá los borrones! Tocá tres veces el botón rojo para el combo, o dejalo apretado para el golpe giratorio.");
}

// ---------- estrellas fugaces: empiezan a caer cuando la familia ya te dio todo ----------
const fugaces = [];
function fugaz() {
  const d = new THREE.Vector3(); camera.getWorldDirection(d);
  const p = camera.position.clone().addScaledVector(d, 55); p.x += (Math.random() - 0.5) * 70; p.y += 14 + Math.random() * 16; p.z += (Math.random() - 0.5) * 30;
  fugaces.push({ p, v: new THREE.Vector3(-22 - Math.random() * 10, -20 - Math.random() * 8, (Math.random() - 0.5) * 8), vida: 1.3 });
  bip(1800 + Math.random() * 600, 0.25, "sine", 0.04, 0, 700);
}
function caerEstrella(s) {
  if (!s.fijo) for (let i = 0; i < 12; i++) {
    const a = Math.random() * 6.28, d = 12 + Math.random() * 18, x = J.x + Math.cos(a) * d, z = J.z + Math.sin(a) * d;
    if (hT(x, z) < -5.5 || colisiones.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 1)) continue;
    s.x = x; s.z = z; break;
  }
  s.fijo = false; s.y = suelo(s.x, s.z) + 1.15; s.cae = 1.2; s.tomada = 0;
}
async function lluviaDeEstrellas() {
  pausa = true; cine.activa = true; cine.lugar = "mundo"; document.body.classList.add("cine"); cartel.style.opacity = 0;
  const y = suelo(J.x, J.z);
  elTormenta.className = "noche";
  toma(B0, [J.x + 1.6, y + 1.2, J.z + 5.5], [J.x - 4, y + 13, J.z - 30]);
  viaje(B0, [J.x + 1.2, y + 1.6, J.z + 4.5], [J.x - 6, y + 15, J.z - 30], 7);
  sonido.magia();
  const lluvia = setInterval(fugaz, 230);
  await esperar(2600);
  await hablar([["Santino", "¡Miren el cielo! ¡Se está cayendo algo!"], ["Santino", "¿Qué será eso?"]]);
  await esperar(900); clearInterval(lluvia);
  P.fin1 = true; guardar(); aplicarActos();
  estrellas.forEach((s, i) => { s.fijo = true; s.tomada = 1; s.vuelve = 0.4 + i * 0.4; });
  elTormenta.className = "";
  // papa arregla el puente del arroyo, lapiz por lapiz
  const [pax, paz] = PUENTE.a, [pbx, pbz] = PUENTE.b, pmx = (pax + pbx) / 2, pmz = (paz + pbz) / 2;
  viajeAhora++; toma(B0, [pmx + 5, PUENTE.y + 4.5, pmz + 10], [pmx, PUENTE.y + 0.5, pmz]);
  const piezas = acto2.puente.children.slice(); piezas.forEach((q) => (q.visible = false));
  await esperar(500);
  for (let i = 0; i < piezas.length; i++) { piezas[i].visible = true; if (i % 3 === 0) sonido.raya(); await esperar(45); }
  sonido.timbre(); FX.brillo(pmx, PUENTE.y + 1, pmz);
  await hablar([
    ["Papá", "¡Santino! ¡Ya arreglé el puente del arroyo con lápices gigantes!"],
    ["Papá", "Ahora podés cruzar al Bosque de las Letras. ¡Martina te está esperando del otro lado!"],
  ]);
  await VIDEO.historia("familia"); // la familia lo despide
  elTormenta.className = "";
  cine.activa = false; cine.lugar = ""; document.body.classList.remove("cine");
  pausa = false; pintarEstrellas();
  decir("¡Cayeron por todos lados! Andá a ver qué es.");
}

// ---------- lugares: al entrar a cada uno, la camara lo recorre y lo presenta ----------
const ZONAS = [
  { id: "bosque", nombre: "El Bosque de las Letras", c: [-150, -205], r: 46, frase: "¡Cuántos lápices gigantes! Acá deben vivir las letras." },
  { id: "valle", nombre: "El Valle del Recreo", c: [62, -128], r: 26, frase: "¡Un tobogán y un arcoíris! Esto tiene que ser el recreo." },
  { id: "montes", nombre: "Las Montañas de los Números", c: [142, -196], r: 27, frase: "¡Qué números grandotes! Acá se aprende a contar." },
  { id: "pueblo", nombre: "El Pueblo del Guardapolvo", c: [-215, -45], r: 48, frase: "¡Chicos con guardapolvo blanco! Acá viven los de primaria." },
  { id: "laguna", nombre: "La Laguna de los Colores", c: [262, -48], r: 42, frase: "¡Hay un faro en la isla! Voy a probar esos nenúfares." },
  { id: "torre", nombre: "La Torre del Timbre", c: [pathX(-270), -300], r: 42, frase: "La torre del timbre... y allá arriba está la Nube de los Nervios." },
];
let zonaActual = "";
function presentar(z) { return LLEGADA.zona(z); }
