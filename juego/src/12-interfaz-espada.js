// ---------- interfaz ----------
const elVida = document.getElementById("corazones");
const elEnergia = document.querySelector("#energia i");
const elEstrellas = document.getElementById("figuritas");
const elObjetivo = document.getElementById("objetivo");
const pedazos = () => P.ladron.length + (P.cavado ? 1 : 0);
function pintarVidas() {
  const antes = pintarVidas.v === undefined ? J.vidas : pintarVidas.v; pintarVidas.v = J.vidas;
  elVida.innerHTML = "";
  if (J.medio && J.medioEn !== J.vidas) J.medio = false; // si se curó, el medio corazón ya no cuenta
  for (let i = 0; i < J.maxVidas; i++) elVida.insertAdjacentHTML("beforeend", `<i class="${i >= J.vidas ? "no" : J.medio && i === J.vidas - 1 ? "medio" : i >= 5 ? "oro" : ""}"></i>`);
  if (J.vidas < antes) latir(elVida, "pierde", 700);
  else if (J.vidas > antes) for (let i = antes; i < J.vidas; i++) elVida.children[i] && elVida.children[i].classList.add("gana");
}
// cada desafio esta listo cuando Santino junto lo que hacia falta
// atrapados los tres ladrones, el pedazo que falta está enterrado y lo encuentra Kira
const faltaKira = () => P.espada && !P.mapa && !P.cavado && P.ladron.length >= 3;
const LISTO = {
  papa: () => P.mad.length >= 3, mama: () => P.manz.length >= 3, abuelo: () => pedazos() >= 4, abuela: () => P.lana, tio: () => P.piedras,
};
function pintarEstrellas() {
  if (pintarEstrellas.m !== undefined && P.monedas > pintarEstrellas.m) latir(elEstrellas, "late", 420);
  pintarEstrellas.m = P.monedas;
  elEstrellas.innerHTML = `<i class="mon"></i> ${P.monedas}${P.fin1 ? ` &nbsp;<i class="estr"></i> ${J.estrellas}` : ""}`;
  pintarObjetivo(
    window.__DUN?.dentro ? window.__DUN.objetivo() : enCueva ? ["🕹️ Caminá hacia la luz", "⤴️ Saltá el tronco", "📦 Empujá la caja", "🐕 Llamá a Kira", "🐶 Llamá a Lola", "☀️ Salí de la cueva"][cueva.paso === 3 && cueva.kiraEmpujo ? 0 : cueva.paso]
    : !P.papaHablo ? "💬 Andá con papá: seguí la luz"
    : !P.espada ? (LISTO.papa() ? "🔨 Llevá las maderas al taller" : `🔨 Juntá maderas para papá: ${P.mad.length} de 3`)
    : !P.mochila ? (LISTO.mama() ? "🏠 Llevá las manzanas a casa" : `🍎 Pegale a los manzanos: ${P.manz.length} de 3`)
    : !P.mapa ? (LISTO.abuelo() ? "🔭 Llevá el mapa al mirador" : faltaKira() ? "🐕 Llamá a Kira: encuentra el último pedazo" : `🗺️ Pedazos del mapa: ${pedazos()} de 4`)
    : !P.capa ? (LISTO.abuela() ? "🧶 Llevale la lana a la abuela" : "🧶 Mandá a Lola a la huerta")
    : !P.reloj ? "🔢 Pisá las piedras: 1, 2, 3, 4"
    : !P.fin1 ? "🎉 ¡Tenés todo!"
    : !P.vioEstrella && !P.martinaHablo ? "⭐ ¿Qué cayó del cielo? Andá a ver"
    : !P.martinaHablo ? (J.x < -112 ? "✏️ Hablá con Martina" : "✏️ Cruzá el puente de lápices")
    : !P.lapiz ? (!P.martinaVocales ? (P.vocales.length >= 5 ? "✏️ Volvé con Martina" : `✏️ Buscá las vocales: ${P.vocales.length} de 5`)
      : !franHecho() ? (!(P.enc.Fran && P.enc.Fran.paso) ? "📄 Hablá con Fran, entre los lápices" : P.enc.Fran.tengo.length >= 4 ? "📄 Llevale las hojas a Fran" : `📄 Buscá las hojas de Fran: ${P.enc.Fran.tengo.length} de 4`)
      : !P.garabatoVisto ? "✏️ Volvé con Martina" : "⚔️ Ganale al Garabato, al sur del bosque")
    : !P.regla ? (!P.alenaHablo ? (Math.hypot(J.x-142,J.z+192)<27?"🔢 Hablá con Alena junto al refugio":"🔢 Subí por el puente de las Montañas") : P.nums.length >= 10 ? "🔢 Llevale los números a Alena"
      : P.numRobados && !P.jefeMontana ? "⚔️ Ganale al Borrón Gigante y recuperá los números" : `🔢 Juntá los números: ${P.nums.length} de 10`)
    : !P.jefeValle ? (!P.portonValle ? "🗝️ Abrí el portón del Valle del Recreo" : !P.tobiasHablo ? "🛝 Buscá a Tobías en el Valle del Recreo"
      : P.mancha.length < 3 ? `🏃 Jugá a la mancha: ${P.mancha.length} de 3` : "⚔️ Ganale al Trompo Loco")
    : P.campana&&(P.llaveLaguna||siguienteLlave()==="laguna")&&LAGUNA.pista() ? LAGUNA.pista()
    : DEMO_JUANA&&P.llavePueblo ? "🗝️ ¡Juana te dio la llave azul!"
    : siguienteLlave()==="pueblo"&&Math.hypot(J.x+215,J.z+45)<67 ? PUEBLO.pista()
    : !llavesTorre() && P.campana && window.__AVION?.parada(destino()) ? (siguienteLlave()==="laguna" ? "✈️ Volá a la Laguna en el avión de papel" : "✈️ Volá al Pueblo en el avión de papel")
    : !llavesTorre() && P.guiaLlave ? (siguienteLlave()==="laguna" ? "🗝️ Llave rosa · Buscá a Lucía en la Laguna" : "🗝️ Llave azul · Buscá a Juana en el Pueblo")
    : !llavesTorre() ? `🗝️ Llaves de la torre: ${P.llavePueblo ? "✅" : "⬜"} pueblo · ${P.llaveLaguna ? "✅" : "⬜"} laguna`
    : !P.final && !window.__batalla && !window.__DUN?.dentro && window.__AVION?.parada(destino()) ? "✈️ Volá a la Torre en el avión de papel"
    : !P.final ? (window.__batalla ? PLAZA.objetivo() : ((window.__DUN && window.__DUN.objetivo()) || "🔔 Cruzá el puente de arcoíris a la torre"))
    : window.__LETRAS?.objetivo() || window.__TRAJES?.falta() || `⭐ Juntá estrellas para el kiosco: ${J.estrellas}`);
}
// el cartel del objetivo muestra un dibujo de lo que hay que buscar
const ICONO_OBJ = [[/a Kira/, "ret_kira"], [/llave|Llaves|portón/, "llave"], [/puente de lápices/, "ic_puente"], [/vocales/, "ic_vocal"], [/Martina/, "ret_martina"], [/madera/, "ic_madera"], [/manzan/, "ic_manzana"],
  [/mapa|mirador/, "ic_mapa"], [/lana|Lola a la huerta/, "ic_lana"], [/piedras|números|Números/, "ic_piedra"], [/arcoíris/, "ic_arcoiris"], [/borrones|Nube/, "ic_nube"],
  [/Valle|mancha/, "lu_valle"], [/papá/, "ret_papa"], [/estrell|cayó del cielo/, "estrella"], [/Tenés todo/, "sig_medalla"]];
function pintarObjetivo(txt) {
  if (txt === pintarObjetivo.t) return;
  if (pintarObjetivo.t !== undefined) latir(elObjetivo, "nuevo", 560);
  pintarObjetivo.t = txt;
  if(txt.includes("Juntá los números")){
    const sellos=acto3.nums.map((o,i)=>'<i class="sello-vocal'+(P.nums.includes(i)?' lista':'')+'" style="--color:#087777">'+(i+1)+'</i>').join("");
    elObjetivo.innerHTML='<span class="fichero" style="font-size:min(.91em,3.7vw);gap:.15em" aria-label="'+txt+'">'+sellos+'</span>';
    return;
  }
  if(txt.includes("PRIMER GRADO:")){
    const L=window.__LETRAS,fichas=[...L.PALABRA].map((l,i)=>'<i class="sello-vocal'+(i<P.letras?' lista':'')+(i===5?' corte':'')+'" style="--color:'+L.COL[i%6]+'">'+l+'</i>').join("");
    elObjetivo.innerHTML='<span class="fichero letras" style="font-size:min(.86em,3.5vw);gap:.14em" aria-label="'+txt+'">'+fichas+'</span>';
    return;
  }
  if(txt.includes("Buscá las vocales")){
    const fichas=CUENTOS.map(([l,,,col])=>{
      const lista=P.vocales.includes(l);
      return '<i class="sello-vocal'+(lista?' lista':'')+'" style="--color:'+col+'">'+l+'</i>';
    }).join("");
    elObjetivo.innerHTML='<span class="fichero" aria-label="'+txt+'">Vocales '+fichas+'</span>';
    return;
  }
  // un objetivo muy largo se achica un poco para no llegar hasta los corazones
  elObjetivo.style.setProperty("--largo", Math.min(1, 41 / txt.length).toFixed(3));
  const hay = ICONO_OBJ.find(([re]) => re.test(txt));
  if (!hay) { elObjetivo.textContent = txt; return; }
  const resto = txt.replace(/^\S+\s/, "");
  elObjetivo.innerHTML = `<i class="obj-ic" style="background-image:url(hud/${hay[1]}.webp)"></i><span></span>`;
  elObjetivo.querySelector("span").textContent = resto;
}
// mapa: el norte va arriba y Santino queda en el centro
const elMapa = document.getElementById("mapa");
elMapa.innerHTML = `<span class="n">N</span><span class="yo"></span>`;
const elYo = elMapa.querySelector(".yo");
const lugaresMapa = [["lu_casa", -26, -34], ["ob_espada", ...LUG.papa], ["ob_mapa", ...LUG.abuelo], ["ob_capa", ...LUG.abuela], ["ob_reloj", ...LUG.tio], ["lu_kiosco", ...LUG.kiosco],
  ["ob_lapiz", -150, -215], ["lu_montes", 148, -181], ["lu_valle", 62, -128], ["lu_torre", pathX(-270), -300], ["lu_escuela", -215, -45], ["lu_cartel", 262, -48]].map(([ic, x, z]) => {
  const el = document.createElement("span"); el.className = "lu"; el.style.backgroundImage = `url(hud/${ic}.webp)`; elMapa.append(el); return { el, x, z, ic };
});
// en el mapa solo se ven la casa, el kiosco, lo que falta hacer y los lugares ya descubiertos (asi no se llena de iconos)
const FAMILIA_MAPA = { ob_espada: "espada", ob_mapa: "mapa", ob_capa: "capa", ob_reloj: "reloj" };
const ZONA_MAPA = { ob_lapiz: "bosque", lu_montes: "montes", lu_valle: "valle", lu_torre: "torre", lu_escuela: "pueblo", lu_cartel: "laguna" };
function verEnMapa(l, d) {
  if (FAMILIA_MAPA[l.ic]) return !P[FAMILIA_MAPA[l.ic]];
  if (ZONA_MAPA[l.ic]) return P.zonas.includes(ZONA_MAPA[l.ic]) || (d && Math.hypot(d[0] - l.x, d[1] - l.z) < 40);
  return true;
}
function pintarMapa() {
  const dst = destino(), enPueblo=PUEBLO.minimapa(dst),enLaguna=LAGUNA.minimapa(),enTorre=DUN.mapa();
  const V = MINIMAPA.pintar(enPueblo || enLaguna || enTorre); MINIMAPA.objetivo(enTorre ? null : dst, enPueblo || enLaguna ? 48 : V);
  for (const l of lugaresMapa) {
    const nover = enTorre || enPueblo || enLaguna || !verEnMapa(l, dst); l.el.classList.toggle("nover", nover); if (nover) continue;
    const R = elMapa.clientWidth / 2 || 50, borde = R * 0.76;
    let dx = (l.x - J.x) / V * R, dz = (l.z - J.z) / V * R;
    const m = Math.hypot(dx, dz); if (m > borde) { dx *= borde / m; dz *= borde / m; }
    l.el.style.left = R + dx + "px"; l.el.style.top = R + dz + "px";
    l.el.classList.toggle("lejos", m > borde);
  }
  elYo.style.left = "50%"; elYo.style.top = "50%";
  elYo.style.transform = `translate(-50%,-50%) rotate(${Math.PI - J.rumbo}rad)`;
}

// ---------- espada y escudo (los hace papa) ----------
const espada = new THREE.Group(), escudo = new THREE.Group();
let hoja;
{
  hoja = part(espada, new THREE.BoxGeometry(0.075, 0.5, 0.028), 0xe8c07a, [0, 0.36, 0]);
  part(espada, new THREE.BoxGeometry(0.22, 0.045, 0.05), 0x8a5a2b, [0, 0.1, 0]);
  part(espada, new THREE.CylinderGeometry(0.024, 0.024, 0.14, 10), 0x8a5a2b, [0, 0.02, 0]);
  part(escudo, new THREE.CylinderGeometry(0.19, 0.19, 0.035, 24), 0x3f7fd9, [0, 0, 0]);
  part(escudo, new THREE.CylinderGeometry(0.1, 0.1, 0.045, 5), 0xffd23a, [0, 0, 0], { outline: false });
  const manoD = santino.getObjectByName("R_Hand"), brazoI = santino.getObjectByName("L_Forearm");
  santino.updateWorldMatrix(true, true);
  if (manoD) { manoD.add(espada); espada.userData.base = 1 / manoD.getWorldScale(new THREE.Vector3()).x; espada.scale.setScalar(espada.userData.base); }
  if (brazoI) { brazoI.add(escudo); escudo.scale.setScalar(1 / brazoI.getWorldScale(new THREE.Vector3()).x); }
  // orientaciones calculadas con la pose de quieto: la espada apunta adelante y arriba, el escudo mira hacia afuera
  const ejeY = new THREE.Vector3(0, 1, 0);
  espada.quaternion.setFromUnitVectors(ejeY, new THREE.Vector3(-0.51, -0.392, 0.766).normalize());
  escudo.quaternion.setFromUnitVectors(ejeY, new THREE.Vector3(0.068, 0.298, 0.952).normalize());
  escudo.position.set(0.003, 0.06, 0.045);
  espada.userData.q0 = espada.quaternion.clone();
  espada.traverse((o) => (o.frustumCulled = false)); escudo.traverse((o) => (o.frustumCulled = false));
}

