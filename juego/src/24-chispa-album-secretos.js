// --- paso 5: álbum de figuritas, encargos de los chicos y ayudas del kiosco
// ---------- Chispa: la estrellita del dibujo que acompaña a Santino y le explica las cosas ----------
document.head.insertAdjacentHTML("beforeend", `<style>
  #mensaje { top: calc(var(--k) * 58px) !important; bottom: auto !important; max-width: min(46%, calc(var(--k) * 440px)) !important; padding-left: calc(var(--k) * 46px) !important; text-align: left !important; }
  #mensaje::before { content: ""; position: absolute; left: calc(var(--k) * -30px); top: 50%; width: calc(var(--k) * 64px); height: calc(var(--k) * 64px); transform: translateY(-50%); background: url(hud/ret_chispa.webp) center / contain no-repeat; animation: chispaSalta .5s infinite alternate; }
  @keyframes chispaSalta { to { transform: translateY(-58%) rotate(-8deg); } }
  #mensaje.piensa { font-style: italic; }
  #mensaje.piensa::before { background-image: url(hud/ret_santino.webp); animation: santinoPiensa 1.4s ease-in-out infinite alternate; }
  @keyframes santinoPiensa { to { transform: translateY(-54%) rotate(4deg); } }
  body:not(.cine) #dialogo { box-sizing: border-box; bottom: calc(var(--k) * 6px + env(safe-area-inset-bottom)); left: 27.5%; transform: none; width: min(47%, calc(var(--k) * 520px)); font-size: calc(var(--k) * 15px); } /* abajo, entre la palanca y los botones */
  #b-ayuda { left: calc(var(--k) * 44px); top: calc(var(--k) * 206px); width: calc(var(--k) * 48px); height: calc(var(--k) * 48px); background: url(hud/ret_chispa.webp) center / contain no-repeat; border: 0; box-shadow: none; filter: drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
  /* en la compu, cada boton muestra su tecla */
  body.compu #perras div::before, body.compu #b-ataque::before, body.compu #b-salto::before, body.compu #b-escudo::before, body.compu #b-correr::before { position: absolute; left: 50%; top: calc(var(--k) * -7px); transform: translateX(-50%); padding: 0 calc(var(--k) * 6px); border-radius: calc(var(--k) * 6px); background: #fff6dc; border: 1px solid #7a5a2c; color: #4a2a10; font: bold calc(var(--k) * 12px)/calc(var(--k) * 17px) "Trebuchet MS", sans-serif; white-space: nowrap; pointer-events: none; }
  body.compu #perras div::before { content: "Q"; } body.compu #perras div + div::before { content: "E"; }
  body.compu #b-ataque::before { content: "Click"; } body.compu #b-salto::before { content: "Espacio"; } body.compu #b-escudo::before { content: "C"; } body.compu #b-correr::before { content: "Shift"; }
  #b-ayuda::after { content: "?"; position: absolute; right: calc(var(--k) * -4px); bottom: calc(var(--k) * -4px); width: calc(var(--k) * 20px); height: calc(var(--k) * 20px); border-radius: 50%; background: #3f7fd9; color: #fff; font: bold calc(var(--k) * 14px)/calc(var(--k) * 20px) "Trebuchet MS", sans-serif; text-align: center; border: 2px solid #fff; }
</style>`);
document.getElementById("hud").insertAdjacentHTML("beforeend", `<div class="btn" id="b-ayuda"></div>`);
const elAyuda = document.getElementById("b-ayuda");
const CHISPA = (() => {
  const g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  // las alas vienen sueltas en el modelo, con el eje en el borde de adentro, para que aleteen
  const m = MOLDES.chispa.clone(true); m.position.y = -1.15; cuerpo.add(m);
  m.traverse((o) => { if (o.isMesh && o.userData.cuerpo) { o.castShadow = false; o.material.emissive = new THREE.Color(0xffffff); o.material.emissiveMap = o.material.map; o.material.emissiveIntensity = 0.3; } });
  // las alas son una lamina fina: se ven de los dos lados y sin contorno, que tapaba el celeste de negro
  for (const k of ["ala_i", "ala_d"]) m.getObjectByName(k).traverse((o) => { if (!o.isMesh) return; if (o.userData.cuerpo) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } else o.visible = false; });
  const alas = [m.getObjectByName("ala_i"), m.getObjectByName("ala_d")].map((o) => ({ o, s: Math.sign(o.position.x) || 1, y0: o.rotation.y }));
  const cBr = document.createElement("canvas"); cBr.width = cBr.height = 64; { const x = cBr.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,200,240,.5)"); gr.addColorStop(1, "rgba(255,200,240,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
  const brillo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cBr), color: 0xffe0f4, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
  brillo.scale.setScalar(2.4); g.add(brillo);
  g.scale.setScalar(0.11); // chiquita, como un hada: entra en la mano de Santino
  g.visible = false; scene.add(g);
  const pos = new THREE.Vector3(), meta = new THREE.Vector3();
  let habla = 0, primera = true, quieto = 0, ultimoObj = "";
  chispaHabla = () => { habla = 1.6; };
  function tick(dt, t) {
    const hay = (jugando || cine.activa) && santino.visible && cine.lugar !== "sala" && (P.tut || enCueva || cine.lugar === "cueva") && !!P.chispa && !KER.juego;
    { const mj = !!KER.juego; if (mj !== document.body.classList.contains("minijuego")) document.body.classList.toggle("minijuego", mj); }
    g.visible = hay; elAyuda.style.display = jugando && !cine.activa && (P.chispa || enCueva) ? "" : "none";
    if (!hay) { primera = true; return; }
    if (api.libre) return;
    // vuela al lado del hombro derecho de Santino, un poquito adelante
    const r = santino.rotation.y, h = habla > 0;
    meta.set(santino.position.x - Math.cos(r) * 0.6 + Math.sin(r) * (h ? 0.7 : 0.15), santino.position.y + 1.5 + Math.sin(t * 2.2) * 0.1 + (h ? 0.15 : 0), santino.position.z + Math.sin(r) * 0.6 + Math.cos(r) * (h ? 0.7 : 0.15));
    if(apertura.paso===4)meta.set(santino.position.x+.85,santino.position.y+1.18+.065*Math.sin(t*3)+(h?.07:0),santino.position.z+.1);
    if (primera || pos.distanceTo(meta) > 12) { pos.copy(meta); primera = false; }
    pos.lerp(meta, Math.min(1, dt * 4)); g.position.copy(pos);
    g.rotation.y = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z) + Math.sin(t * 1.3) * 0.3;
    cuerpo.rotation.z = Math.sin(t * 3) * 0.15 + (h ? Math.sin(t * 14) * 0.12 : 0);
    cuerpo.position.y = h ? Math.abs(Math.sin(t * 9)) * 0.5 : 0;
    for (const a of alas) a.o.rotation.y = a.y0 + a.s * (Math.sin(t * 22) * 0.32 + 0.1);
    brillo.material.opacity = 0.35 + Math.sin(t * 5) * 0.1 + (h ? 0.2 : 0);
    if (h) { habla -= dt; if (Math.random() < dt * 6) FX.gota(pos.x, pos.y, pos.z, (Math.random() - 0.5) * 0.6, 0.6, (Math.random() - 0.5) * 0.6, 0xfff07a, 0.06, 0.6, -0.5); }
    // si pasa un rato sin avanzar, el boton de ayuda titila (sin hablar)
    const obj = elObjetivo.textContent;
    if (obj !== ultimoObj) { ultimoObj = obj; quieto = 0; }
    if (jugando && !cine.activa && !dlg.abierto) quieto += dt;
    elAyuda.classList.toggle("titila", quieto > 40);
    if (quieto > 40 && !pausa) decirUnaVez("Si no sabés qué hacer, tocá mi botón y te doy una mano.");
  }
  const api = { tick, g, libre: false, reset: () => (quieto = 0) };
  return api;
})();
// a donde hay que ir ahora (para que Chispa lo muestre)
function destino() {
  if(window.__batalla)return null;
  if(window.__DUN?.dentro)return window.__DUN.destino();
  if (enCueva||(DEMO_JUANA&&P.llavePueblo)) return null;
  if (P.final) return window.__LETRAS?.destino() || null; // terminada la aventura, solo quedan las letras
  const cerca = (lista) => { let b = null, bd = 1e9; for (const o of lista) { const d = Math.hypot(o.x - J.x, o.z - J.z); if (d < bd) { bd = d; b = [o.x, o.z]; } } return b; };
  const xz = (o) => ({ x: o.userData.x ?? o.position.x, z: o.userData.z ?? o.position.z });
  if (!P.papaHablo) return LUG.papa;
  if (!P.espada) return LISTO.papa() ? LUG.papa : cerca(maderas.filter((m, i) => !P.mad.includes(i)));
  if (!P.mochila) return LISTO.mama() ? LUG.mama : cerca(manzanos.filter((m, i) => !P.manz.includes(i)));
  if (faltaKira()) return POZO;
  if (!P.mapa) return LISTO.abuelo() ? LUG.abuelo : cerca(borrones.filter((b) => b.tipo === "ladron" && !P.ladron.includes(b.idLadron) && b.muere !== -1)) || LUG.abuelo;
  if (!P.capa) return LUG.abuela;
  if (!P.reloj) return LUG.tio;
  if (!P.fin1) return null;
  if (!P.vioEstrella && !P.martinaHablo) {
    const est = cerca(estrellas.filter(s=>s.m.visible && !s.tomada).map(s=>s.m.position));
    if(est)return est;
  }
  if (!P.martinaHablo) return [acto2.martina.userData.x, acto2.martina.userData.z];
  if (!P.lapiz) {
    const mt = [acto2.martina.userData.x, acto2.martina.userData.z];
    if (!P.martinaVocales) return P.vocales.length >= 5 ? mt : cerca(acto2.letras.filter((o) => !P.vocales.includes(o.l)));
    if (!franHecho()) { const e = MAS.ENC.find((q) => q.nombre === "Fran"), st = P.enc.Fran; if (!st || !st.paso || st.tengo.length >= 4) return [e.x, e.z]; return cerca(e.cosas.filter((c) => !st.tengo.includes(c.i))); }
    return P.garabatoVisto ? [-150, -237] : mt;
  }
  if (!P.regla) {
    if (!P.alenaHablo || P.nums.length >= 10) return [148, -181];
    if (P.numRobados && !P.jefeMontana) return [141, -199];
    return cerca(acto3.nums.filter((o, i) => !P.nums.includes(i))) || [148, -181];
  }
  if(P.portonValle&&P.tobiasHablo&&P.mancha.length<3)return cerca(acto4.chicos.filter(c=>!P.mancha.includes(c.nombre)));
  if (!P.jefeValle) return !P.portonValle ? VALLE_PORTON : P.tobiasHablo ? PATIO : [acto4.tobias.userData.x, acto4.tobias.userData.z];
  const llave=siguienteLlave();
  // Al volver de la isla se mantiene la guía del rescate de Michi hasta el muelle.
  const local=(P.llaveLaguna||llave==="laguna") && LAGUNA.destinoLocal();
  if(local)return local;
  if(DEMO_LAGUNA)return P.enc?.["Lucía"]?.paso===2?null:[228,-49.32];
  if (!llavesTorre()) {
    if (llave==="pueblo") { const e = MAS.ENC.find((q) => q.nombre === "Juana"), st = P.enc.Juana; if (!st || !st.paso || st.tengo.length >= 3) return [e.x, e.z]; return cerca(e.cosas.filter((c) => !st.tengo.includes(c.i))) || [e.x, e.z]; }
    return [228,-49.32];
  }
  return DUN.PUERTA;
}
function textoAyuda() {
  if (enCueva) return cueva.paso === 3 && cueva.kiraEmpujo ? "¡Seguí hacia la luz!" : PISTAS_CUEVA[cueva.paso];
  for (const k in REGALOS) { const r = REGALOS[k]; if (!P[r.clave] && (k === "papa" ? P.papaHablo : P.espada) && k === ["papa", "mama", "abuelo", "abuela", "tio"].find((q) => !P[REGALOS[q].clave])) return LISTO[k]() ? r.traer || r.pista : r.pista; }
  return elObjetivo.textContent.trim() + ".";
}
// boton de ayuda: Chispa lo dice otra vez y, si queda lejos, la camara muestra a donde ir
let ayudando = false;
async function ayuda() {
  if (ayudando || !jugando || cine.activa || dlg.abierto || pausa || PAUSA.abierta || tienda.abierta) return;
  ayudando = true; CHISPA.reset(); elAyuda.classList.remove("titila");
  const txt = textoAyuda(), d = SENDEROS.guia();
  if (d && Math.hypot(d[0] - J.x, d[1] - J.z) > 14) {
    pausa = true; cine.activa = true; cine.lugar = "mundo"; document.body.classList.add("cine");
    const y = Math.max(suelo(d[0], d[1]), hT(d[0], d[1])), py = suelo(J.x, J.z);
    toma(B0, [camera.position.x, camera.position.y, camera.position.z], [J.x, py + 1.2, J.z]);
    const dx = d[0] - J.x, dz = d[1] - J.z, L = Math.hypot(dx, dz);
    await viaje(B0, [d[0] - dx / L * 10, y + 9, d[1] - dz / L * 10], [d[0], y + 1, d[1]], 1.4);
    decir(txt, 1.6, true); FX.anillo(d[0], y + 0.2, d[1], 0xffe14a, 3, 0.8);
    await esperar(Math.min(4200, 1600 + txt.length * 45));
    await viaje(B0, [J.x - Math.sin(J.rumbo) * 4.3, py + 2.2, J.z - Math.cos(J.rumbo) * 4.3], [J.x, py + 1.2, J.z], 0.9);
    cine.activa = false; cine.lugar = ""; document.body.classList.remove("cine"); pausa = false;
  } else decir(txt, 1.6, true);
  // Al volver de la pista, el camino que acaba de mostrar Chispa queda de frente.
  if (enCueva) { cam.yaw = 0; cam.pitch = 0.29; cam.libre = 0; }
  else if (d && !KER.juego && !DUN.dentro && Math.hypot(d[0] - J.x, d[1] - J.z) > 1) {
    cam.yaw = Math.atan2(J.x - d[0], J.z - d[1]); cam.pitch = 0.29; cam.libre = 1.5;
  }
  if(!enCueva)SENDEROS.mostrar();
  ayudando = false;
}
alTocar(elAyuda, ayuda);
addEventListener("keydown", (e) => { if (e.key === "h" || e.key === "H") ayuda(); });
const MAS = (() => {
  const texRet = {}, tex = (f) => { if (!texRet[f]) { const t = new THREE.TextureLoader().load(`hud/${f}.webp`); t.colorSpace = THREE.SRGBColorSpace; texRet[f] = t; } return texRet[f]; };
  // --- el álbum: 12 figuritas, 9 escondidas por el mundo y 3 que regalan los chicos de los encargos
  const FIGUS = [
    ["santino", "Santino", [3, -9]], ["kira", "Kira", [-27, -22]], ["lola", "Lola", [45, -70]], ["papa", "Papá", [17, -57]],
    ["mama", "Mamá", [19.6, -117.1]], ["abuelo", "el abuelo", [-199.5, -31.7]], ["tio", "el tío", [234.2, -35.2]], ["alena", "Alena", [145, -173]],
    ["kiosquero", "el kiosquero", [12.3, -294]], ["abuela", "la abuela", "Juana"], ["martina", "Martina", "Fran"], ["tobias", "Tobías", "Lucía"],
  ];
  for (const [k, n] of FIGUS) PREMIOS["figu_" + k] = [["ret_" + k], `¡La figurita de ${n}!`];
  PREMIOS.album = [["sig_medalla"], "¡Completaste el álbum!"];
  if (!Array.isArray(P.figus)) P.figus = [];
  const marco = new THREE.MeshToonMaterial({ color: 0xffd24a, gradientMap });
  const sueltas = FIGUS.filter((f) => Array.isArray(f[2])).map(([k, nombre, pos]) => {
    const [x, z] = pos, g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.22, 0.06), marco));
    const cara = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.08), new THREE.MeshBasicMaterial({ map: tex("ret_" + k), color: 0xffffff }));
    cara.position.z = 0.035; g.add(cara); const atras = cara.clone(); atras.rotation.y = Math.PI; atras.position.z = -0.035; g.add(atras);
    g.position.set(x, suelo(x, z) + 1.3, z); scene.add(g); lejano(g, x, z);
    const fr = faro(x, z, 0.35, 12); fr.visible = false; if(k==="alena")fr.position.y=COTA+6;
    return { k, nombre, x, z, g, faro: fr };
  });
  function ganarFigu(k) {
    if (P.figus.includes(k)) return;
    P.figus.push(k); guardar(); mostrarPremio("figu_" + k); sonido.estrella();
    const n = P.figus.length, f = FIGUS.find((q) => q[0] === k);
    decir(n >= FIGUS.length ? "¡Completaste el álbum de figuritas! ¡50 monedas de premio!" : `💭 ¡La figurita de ${f[1]}! Ya tengo ${n} de ${FIGUS.length}.`);
    if (n >= FIGUS.length) { P.monedas += 50; guardar(); setTimeout(() => { mostrarPremio("album"); sonido.fiesta(); gesticular("festejo", 1.6); }, 3300); }
    pintarEstrellas();
  }

  // --- encargos: chicos que perdieron algo. Aparece un "!" arriba hasta que se termina
  const ENC = [
    { nombre: "Juana", donde: [-184, -44], o: { piel: 0xf0c8a0, pelo: 0x8a4a20, remera: 0xff7fb0, pantalon: 0x3b4f7a, peinado: "colitas", nena: true, altura: 0.98 }, figu: "abuela",
      puede: () => !!P.campana, cosa: "pelotitas", lugares: [[-204,-66],[-244,-45],[-193,-25]],
      pide: [["Juana", "¡Hola! Se me escaparon mis tres pelotitas de colores por el pueblo."], ["Juana", "Buscá la rosa en la panadería, la azul en la librería y la amarilla en la juguetería."]],
      falta: () => PUEBLO.pista(),
      gracias: [["Juana", "¡Mis pelotitas! ¡Gracias, Santi, sos un sol!"], ["Juana", "Tomá, te regalo una figurita para tu álbum."]] },
    { nombre: "Fran", donde: [-133.8, -215.8], o: { piel: 0xe2b48c, pelo: 0x2a1c12, remera: 0x58b85c, pantalon: 0x2d3a66, peinado: "corto", altura: 1.0 }, figu: "martina",
      puede: () => !!P.martinaVocales, cosa: "hojas", lugares: [[-125.5, -228.3], [-158, -222], [-149.2, -204.2], [-176, -206]],
      pide: [["Fran", "¡Uy, Santino! El viento me voló las hojas de mi cuaderno."], ["Fran", "Son cuatro. Quedaron entre los lápices del bosque."]],
      falta: (n) => `Te faltan ${n} hojas. ¡Están entre los lápices!`,
      gracias: [["Fran", "¡Mis dibujos! ¡Están todos!"], ["Fran", "Gracias. Tomá esta figurita, ¡es de Martina!"], ["Fran", "Andá a contarle a Martina, que te estaba buscando."]] },
    { nombre: "Lucía", donde: [228, -49.32], o: { piel: 0xfad9bd, pelo: 0xe0b45a, remera: 0x4a9fe0, pantalon: 0x7b5cc9, peinado: "largo", nena: true, altura: 0.96 }, figu: "tobias",
      puede: () => !!P.campana, cosa: "gato", lugares: [[260.79,-48.55]],
      pide: [["Lucía", "¡Santino! Mi gatito Michi se fue a la isla de la laguna y no puede volver."], ["Lucía", "Desde el muelle, tocá saltar sin moverte. Abrí el cofre del faro y volvé con Michi por el puente."]],
      falta: () => "Buscá a Michi en la isla y traelo hasta Lucía.",
      gracias: [["Lucía", "¡Michi! ¡Volviste!"], ["Lucía", "Gracias, Santino. Tomá, una figurita de Tobías, el de sexto."]] },
  ];
  if (!P.enc || typeof P.enc !== "object") P.enc = {};
  const COLS = [0xff7fb0, 0x4aa8ef, 0xf4c430, 0x58b85c];
  // Cuatro dibujos de Fran en papel de cuaderno, visibles desde ambos lados.
  function hojaTex(i){
    const c=document.createElement("canvas"); c.width=192;c.height=256;
    const x=c.getContext("2d");
    x.fillStyle="#fffae6";x.fillRect(0,0,192,256);x.lineCap=x.lineJoin="round";
    function linea(col,grosor,...p){
      x.strokeStyle=col;x.lineWidth=grosor;x.beginPath();x.moveTo(p[0],p[1]);
      for(let j=2;j<p.length;j+=2)x.lineTo(p[j],p[j+1]);x.stroke();
    }
    for(let y=28;y<256;y+=22)linea("#bfdbef",2,0,y,192,y);
    linea("#ed9588",3,22,0,22,256);
    function circulo(a,b,r,col){x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fill();}
    const rojo="#e85249",verde="#24b673",azul="#3596ed",oro="#ffae22";
    if(i===0){
      for(let j=0;j<12;j++){const a=j*Math.PI/6;linea(oro,9,104+51*Math.cos(a),120+51*Math.sin(a),104+70*Math.cos(a),120+70*Math.sin(a));}
      circulo(104,120,43,"#ffcf42");circulo(89,112,5,"#503353");circulo(119,112,5,"#503353");
      linea(rojo,5,88,129,96,137,110,137,120,129);
    }else if(i===1){
      linea(azul,9,55,117,55,190,151,190,151,117,55,117);linea(rojo,13,40,117,102,61,165,117);
      linea(oro,13,94,184,94,150,118,150,118,184);linea(verde,9,42,194,167,194);
    }else if(i===2){
      linea(verde,10,109,120,99,196,134,161);
      for(let j=0;j<6;j++)circulo(104+41*Math.sin(j*Math.PI/3),109+41*Math.cos(j*Math.PI/3),24,"#ea4f80");
      circulo(104,109,25,oro);
    }else{
      [rojo,oro,verde,azul,"#925cd5"].forEach((col,j)=>{
        x.strokeStyle=col;x.lineWidth=11;x.beginPath();x.arc(105,159,69-11*j,Math.PI,Math.PI*2);x.stroke();
      });circulo(60,164,23,"#abd4f2");circulo(150,164,23,"#abd4f2");
    }
    x.fillStyle="#4079ac";x.font="bold 23px Trebuchet MS";x.fillText("Fran",111,234);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
  }
  function gatito() {
    const poses = {}, poner = (k) => { for (const q in poses) poses[q].visible = q === k; };
    const g = copiaMolde("michi", (m) => { for (const k of ["parado", "sentado", "corriendo", "dormido"]) poses[k] = m.getObjectByName(k); poner(m.userData.ahora || "sentado"); });
    g.userData.pose = (k) => { if (g.userData.ahora === k) return; g.userData.ahora = k; poner(k); };
    g.userData.pose("sentado");g.scale.multiplyScalar(1.44);g.rotation.y=-1.27;return g;
  }
  const npcs = [], ayudas = [];
  for (const e of ENC) {
    const [x, z] = e.donde; e.x = x; e.z = z;
    e.g = chico({ nombre: e.nombre, ...e.o }, x, z); lejano(e.g, x, z);
    e.npc = { encargo: true, nombre: e.nombre, x, z, g: e.g, e }; npcs.push(e.npc);
    e.cosas = e.lugares.map(([lx, lz], i) => {
      const cx = lx, cz = lz;
      let m;
      if (e.cosa === "pelotitas") { m = PUEBLO.pelota(i,cx,cz); }
      else if (e.cosa === "hojas") { m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.1), new THREE.MeshBasicMaterial({ map: hojaTex(i), side: THREE.DoubleSide })); m.position.set(cx, suelo(cx, cz) + 1.2, cz); scene.add(m); }
      else { m = gatito(); m.position.set(cx, suelo(cx, cz), cz); scene.add(m); }
      lejano(m, cx, cz); const fr = e.cosa === "gato" ? null : faro(cx, cz, e.cosa==="pelotitas"?.18:.3, e.cosa==="pelotitas"?4:10); if (fr) fr.visible = false; return { x: cx, z: cz, y: m.position.y, m, i, faro: fr };
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texAviso, transparent: true })); s.scale.set(0.62, 0.58, 1); s.visible = false; s.renderOrder = 5; scene.add(s); e.signo = s;
  }
  const estado = (e) => P.enc[e.nombre] || { paso: 0, tengo: [] };
  const fijar = (e, o) => { P.enc[e.nombre] = o; guardar(); };
  async function hablarCon(n) {
    const e = n.e, s = estado(e); if(!e.puede()||dlg.abierto)return; pausa = true; J.rumbo = Math.atan2(e.x - J.x, e.z - J.z); e.g.rotation.y = Math.atan2(J.x - e.x, J.z - e.z);
    if (s.paso === 0) { await hablar(e.pide); fijar(e, { paso: 1, tengo: [] }); sonido.estrella(); decir(e.nombre==="Juana"?"¡Seguí las estrellas! Podés empezar por cualquier color.":e.falta(e.lugares.length)); }
    else if (s.paso === 1) {
      const listo = e.cosa === "gato" ? !!e.siguiendo && Math.hypot(e.cosas[0].x - e.x, e.cosas[0].z - e.z) < 4 : s.tengo.length >= e.lugares.length;
      if (listo) {
        await hablar(e.gracias);
        e.siguiendo = false; P.monedas += 15;
        if(e.nombre==="Juana")P.llavePueblo=true;
        fijar(e, { paso: 2, tengo: s.tengo });
        if (e.nombre === "Juana") { ganarFigu(e.figu);await hablar([["Juana", "¡Ah! Y esta llave azul la encontré en la plaza. ¡Dicen que abre un candado de la Torre!"]]); await VIDEO.historia("pueblo"); mostrarPremio("llavePueblo"); sonido.magia(); await esperar(1800); }
        if (e.cosa === "gato") { const c = e.cosas[0]; c.x = e.x + 1; c.z = e.z + 0.6; }
        gesticular("festejo", 1.4); if(e.nombre!=="Juana")ganarFigu(e.figu);
      } else await hablar([[e.nombre, e.falta(e.lugares.length - s.tengo.length)]]);
    } else await hablar([[e.nombre, "¡Gracias otra vez, Santi! Sos un genio."]]);
    pausa = false; pintarEstrellas(); if(e.nombre==="Juana"||e.cosa==="gato")SENDEROS.mostrar();
  }
  // --- cada frame
  const _p = new THREE.Vector3();
  function tick(dt, t) {
    // figuritas sueltas
    for (const f of sueltas) {
      const tiene = P.figus.includes(f.k), busca = !!P.figuMision && !tiene && (f.k!=="alena"||P.lapiz); ver(f.g, busca); f.faro.visible = busca && !!P.brujula;
      if (!busca) continue;
      f.g.rotation.y = t * 1.6; f.g.position.y = suelo(f.x, f.z) + 1.3 + Math.sin(t * 2 + f.x) * 0.15;
      if (jugando && !enCueva && Math.hypot(J.x - f.x, J.z - f.z) < 1.4 && J.alto < 2) { FX.brillo(f.x, f.g.position.y, f.z); ganarFigu(f.k); }
    }
    // encargos
    for (const e of ENC) {
      const s = estado(e), puede = e.puede();
      ver(e.g, puede); e.npc.activo = puede;
      saludar(e.g, t, dt, puede && s.paso < 2 && !dlg.abierto);
      e.signo.visible = puede && jugando && !cine.activa && !dlg.abierto && (s.paso === 0 || (s.paso === 1 && (e.cosa === "gato" ? !!e.siguiendo : s.tengo.length >= e.lugares.length)));
      if (e.signo.visible) { e.g.getWorldPosition(_p); e.signo.position.set(_p.x, _p.y + (e.o.altura || 1) + 0.95 + Math.sin(t * 3) * 0.08, _p.z); }
      for (const c of e.cosas) {
        const juntada = s.tengo.includes(c.i);
        if (e.cosa === "gato") {
          ver(c.m, puede);
          if (s.paso === 1 && !e.siguiendo && Math.hypot(J.x - c.x, J.z - c.z) < 1.8 && !J.alto) { e.siguiendo = true; s.rescatado=true; fijar(e,s);sonido.estrella(); bip(1200, 0.1, "sine", 0.08); bip(1500, 0.12, "sine", 0.06, 0.1); decir("¡Miau! Michi te va a seguir. ¡Llevalo con Lucía!"); }
          if(s.paso===1&&s.rescatado&&!e.siguiendo){
            e.siguiendo=true;c.x=J.x;c.z=J.z;
          }
          if (e.siguiendo) { // camina detras de Santino
            const dx = J.x - c.x, dz = J.z - c.z, d = Math.hypot(dx, dz);
            if (d > 25) { c.x = J.x - Math.sin(J.rumbo) * 1.5; c.z = J.z - Math.cos(J.rumbo) * 1.5; }
            else if (d > 1.6) { const v = Math.min(d * 2.2, 8); c.x += dx / d * v * dt; c.z += dz / d * v * dt; [c.x, c.z] = fueraDeCol(c.x, c.z, 0.25); c.m.rotation.y = Math.atan2(dx, dz); }
            const corre = Math.hypot(c.x - (c.xa ?? c.x), c.z - (c.za ?? c.z)) > 0.6 * dt; c.xa = c.x; c.za = c.z; if (corre) c.corre = 0.25; else c.corre = Math.max(0, (c.corre || 0) - dt);
            c.m.userData.pose(c.corre > 0 ? "corriendo" : "parado");
            c.m.rotation.x = c.corre > 0 ? Math.sin(t * 15) * 0.16 : 0;
            c.m.position.set(c.x, Math.max(AGUA+.16,suelo(c.x, c.z)) + (c.corre > 0 ? Math.abs(Math.sin(t * 7.5)) * 0.14 : 0), c.z);
          } else if (s.paso === 2) { // ya volvio: duerme la siesta al lado de Lucia
            c.x = e.x + 1; c.z = e.z + 0.6; c.m.userData.pose("dormido"); c.m.position.set(c.x, suelo(c.x, c.z), c.z);
            c.m.rotation.set(0, 0.5, 0); c.m.scale.y = c.m.scale.x*(1+Math.sin(t*1.8)*.025);
          } else { c.m.userData.pose("sentado"); c.m.position.set(c.x, suelo(c.x, c.z), c.z); c.m.rotation.set(0, -1.36+Math.sin(t*.7)*.43,0); }
          continue;
        }
        ver(c.m, puede && s.paso === 1 && !juntada); if (c.faro) c.faro.visible = c.m.visible;
        if (!c.m.visible) continue;
        c.m.position.y = c.y + Math.sin(t * 2.5 + c.i) * 0.15; if(e.cosa==="hojas"){
          c.m.rotation.y=Math.atan2(camera.position.x-c.x,camera.position.z-c.z)+Math.sin(t*1.94+c.i)*.31;
          c.m.rotation.z=.19*Math.cos(t*2.6+c.i);
        }else if(e.cosa==="pelotitas"){
          c.m.rotation.y=t*1.28+c.i;c.m.rotation.z=.33*Math.cos(t*1.2);
        }else c.m.rotation.y=0;
        if (Math.hypot(J.x - c.x, J.z - c.z) < 1.3) {
          s.tengo.push(c.i); fijar(e, s); sonido.moneda(); FX.brillo(c.x, c.y, c.z); pintarEstrellas();
          if(e.nombre==="Juana"){SENDEROS.mostrar();FX.anillo(c.x,c.y-.81,c.z,COLS[c.i],1.86,.52);bip([523,659,784][c.i],.28,"sine",.12);}
          const faltan = e.lugares.length - s.tengo.length;
          decir(faltan ? (e.nombre==="Juana"?["¡Una más y listo!","¡La primera! Quedan dos."][faltan-1]:e.falta(faltan)) : `¡Las encontraste todas! Volvé con ${e.nombre}.`);
        }
      }
    }
  }
  // el kiosquero da la mision del album: recien ahi aparecen las figuritas por el mundo
  async function ofrecerAlbum() {
    pausa = true;
    await hablar([
      ["Kiosquero", "¡Buenas, Santino! Mirá lo que tengo para vos: ¡un álbum de figuritas!"],
      ["Kiosquero", "Pero el viento de la Nube me desparramó las figuritas por todas las Tierras."],
      ["Kiosquero", "Algunas quedaron tiradas por ahí, y otras las tienen chicos que necesitan ayuda."],
      ["Kiosquero", "¿Me das una mano a juntar las doce? ¡Si llenás el álbum, te ganás un premio!"],
      ["Santino", "¡Sí! ¡Me re encantan las figuritas!"],
    ]);
    P.figuMision = true; guardar(); sonido.estrella(); rotulo("Misión nueva: el álbum de figuritas"); setTimeout(() => rotulo(""), 2800);
    pausa = false; pintarEstrellas();
  }
  const api = { tick, hablarCon, npcs, ENC, FIGUS, sueltas, ganarFigu, ofrecerAlbum };
  return api;
})();

// --- las Montañas de los Numeros: bloques y plataformas que se mueven hasta una isla en el aire con un cofre
const PARQUE = { x0: 165, x1: 199, z0: -200, z1: -182, Y: COTA };
const enParque = (x, z) => P.lapiz && x > PARQUE.x0 && x < PARQUE.x1 && z > PARQUE.z0 && z < PARQUE.z1;
(async () => {
  const Y = PARQUE.Y, act = () => P.lapiz;
  const [bloqueA, bloqueB, movil, isla, bandera, cofre] = await Promise.all([kk(KKR.plat + "blue/platform_4x4x4_blue.gltf"), kk(KKR.plat + "green/platform_4x4x4_green.gltf"),
    kk(KKR.plat + "yellow/platform_4x4x1_yellow.gltf"), kk(KKR.plat + "red/platform_6x6x1_red.gltf"), kk(KKR.plat + "red/flag_A_red.gltf"), kk(KKR.mazmo + "chest_gold.gltf")]);
  const grupo = new THREE.Group(); scene.add(grupo); PASO2.parque = grupo;
  // columna maciza desde el agua hasta "arriba" (se puede pisar; desde abajo no se trepa sin saltar)
  const columna = (pl, x, z, arriba) => {
    const g = ponerKK(pl, x, z, 1, 0, -9); if (!g) return; grupo.add(g); g.scale.set(1, (arriba + 9) / 4, 1);
    PISOS.push({ x, z, r: 2.05, y: arriba, activo: act, salto: true });
  };
  columna(bloqueA, 168.6, -192, Y + 1.0); columna(bloqueB, 173.9, -191.5, Y + 2.0); columna(bloqueA, 186, -191.5, Y + 2.0);
  // plataforma que va y viene (de costado) y ascensor (sube y baja)
  const movilEn = (x, z, y, eje, amp, vel, esc = 0.8) => {
    const g = ponerKK(movil, x, z, esc, 0, y - esc); if (g) grupo.add(g);
    const p = { x, z, y, r: 2.1 * esc, activo: act, salto: true, mueve: true, pausa: true, g, eje, base: eje === "y" ? y : eje === "x" ? x : z, amp, vel };
    PISOS.push(p); PASO2.plataformas.push(p);
  };
  movilEn(179.95, -191.5, Y + 2.0, "x", 2.2, 0.55, 1);
  movilEn(189.5, -191.5, Y + 4.0, "y", 2.0, 0.5);
  { const g = ponerKK(isla, 194, -191.5, 1, 0, Y + 5.0); if (g) grupo.add(g); PISOS.push({ x: 194, z: -191.5, r: 3.0, y: Y + 6.0, activo: act, salto: true }); }
  { const g = ponerKK(bandera, 196, -189.6, 1.4, Math.PI, Y + 6.0); if (g) grupo.add(g); }
  const c = PASO2.cofreM = ponerKK(cofre, 194.8, -192.6, 1.0, -Math.PI / 2, Y + 6.0);
  if (c) { grupo.add(c); c.traverse((o) => { if (o.isMesh && /lid/i.test(o.name)) PASO2.tapaM = o; }); if (P.cofreMontes && PASO2.tapaM) PASO2.tapaM.rotation.x = -1.2; }
  grupo.visible = P.lapiz;
  PASO2.carteM = poste(165.5, -195.5, "⭐");
})();
async function abrirCofreMontes() {
  P.cofreMontes = true; guardar(); pausa = true; sonido.magia(); SENTIR.cofre(194.8, PARQUE.Y + 6, -192.6, true); await manosAlCofre(194.8, -192.6);
  await tw(0.5, (q) => { if (PASO2.tapaM) PASO2.tapaM.rotation.x = -1.2 * suave(q); });
  for (let i = 0; i < 8; i++) setTimeout(() => FX.brillo(194.8, PARQUE.Y + 7.4, -192.6, [0xffe14a, 0xffffff, 0x7fd8ff][i % 3]), i * 110);
  ganarMoneda(50); pausa = false; gesticular("festejo", 1.6);
  decir("💭 ¡Llegué a la cima! ¡Un cofre dorado con 50 monedas!");
}

// --- tres cuevas secretas: una grieta que se rompe con el golpe cargado, una roca que empuja Kira y un tunelito para Lola
const SECRETOS = [
  { id: "grieta", x: 45, z: -40, mira: [0, -40], tipo: "giro", pista: "💭 Esta roca tiene una grieta... ¿Y si le doy un golpe cargado?", ya: "¡Necesitás un golpe más fuerte! Dejá apretada la espada." },
  { id: "roca", x: -262, z: -92, mira: [-215, -45], tipo: "kira", pista: "💭 ¡Qué roca pesada! Atrás se ve un hueco... ¡Kira es fuertísima, la llamo!", ya: "" },
  { id: "tunel", x: 302, z: -78, mira: [262, -48], tipo: "lola", pista: "💭 Hay un agujerito chiquito en la roca... ¡Lola entra por lugares así!", ya: "" },
];
(async () => {
  const [roca1, roca2, roca3, diaA, diaB, diaC] = await Promise.all([kk(KKR.bosque + "Rock_1_J_Color1.gltf"), kk(KKR.bosque + "Rock_2_A_Color1.gltf"), kk(KKR.bosque + "Rock_3_C_Color1.gltf"),
    kk(KKR.plat + "blue/diamond_blue.gltf"), kk(KKR.plat + "red/diamond_red.gltf"), kk(KKR.plat + "yellow/diamond_yellow.gltf")]);
  const negro = new THREE.MeshBasicMaterial({ color: 0x120c18 });
  for (const s of SECRETOS) {
    const y = suelo(s.x, s.z), giro = Math.atan2(s.mira[0] - s.x, s.mira[1] - s.z), sx = Math.sin(giro), sz = Math.cos(giro);
    s.hecho = P.secretos.includes(s.id);
    // el cerro de piedra (7 m de ancho) con la boca de la cueva mirando hacia su zona
    ponerTam(roca1, s.x, s.z, 7, giro + Math.PI, y - 0.5);
    const d = 2.9; colisiones.push({ x: s.x, z: s.z, r: d });
    const fx = s.x + sx * (d + 0.8), fz = s.z + sz * (d + 0.8); s.fx = fx; s.fz = fz;
    const boca = new THREE.Mesh(new THREE.CircleGeometry(s.tipo === "lola" ? 0.5 : 1.4, 24, 0, Math.PI), negro);
    boca.position.set(s.x + sx * (d + 0.15), suelo(s.x + sx * (d + 0.15), s.z + sz * (d + 0.15)) - 0.05, s.z + sz * (d + 0.15)); boca.rotation.y = giro; scene.add(boca); lejano(boca, s.x, s.z);
    // lo que tapa la entrada: una roca con grieta o una piedra grande que Kira empuja
    s.tapa = s.tipo === "lola" ? null : ponerTam(s.tipo === "kira" ? roca3 : roca2, fx, fz, s.tipo === "kira" ? 2.8 : 2.5, giro, suelo(fx, fz) - 0.15);
    if (s.tapa) { s.col = { x: fx, z: fz, r: 1.2 }; if (!s.hecho) colisiones.push(s.col); ver(s.tapa, !s.hecho); }
    // la grieta: un zigzag oscuro en la cara de la roca
    if (s.tipo === "giro" && s.tapa) {
      const gr = new THREE.Group(), oscuro = new THREE.MeshBasicMaterial({ color: 0x1c1420 });
      [[0, 1.75, 0.5, 0.5], [0.16, 1.3, 0.45, -0.6], [-0.02, 0.85, 0.5, 0.55], [0.15, 0.42, 0.42, -0.5]].forEach(([x, y, l, r]) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, l, 0.05), oscuro); m.position.set(x, y, 0); m.rotation.z = r; gr.add(m);
      });
      gr.position.set(fx + sx * 1.3, suelo(fx, fz) - 0.15, fz + sz * 1.3); gr.rotation.y = giro; scene.add(gr); lejano(gr, s.x, s.z);
      s.tapa.userData.grieta = gr; ver(gr, !s.hecho);
    }
    // el tesoro: diamantes que giran delante de la cueva
    const tx = s.x + sx * (d + 1.6), tz = s.z + sz * (d + 1.6);
    s.joyas = [diaA, diaB, diaC].map((pl, i) => ponerKK(pl, tx + sz * (i - 1) * 0.8, tz - sx * (i - 1) * 0.8, 0.7, 0, suelo(tx, tz) + 0.6 + (i === 1 ? 0.3 : 0)));
    s.joyas.forEach((g) => g && ver(g, false));
  }
})();
async function abrirSecreto(s) {
  if (s.hecho) return;
  s.hecho = true; P.secretos.push(s.id); guardar();
  if (s.col) { const i = colisiones.indexOf(s.col); if (i >= 0) colisiones.splice(i, 1); }
  if (s.tapa) { puf(s.fx, suelo(s.fx, s.fz) + 1, s.fz, 0x9aa0a8, 14, 1.6); FX.sacudir(0.3); sonido.puf(); ver(s.tapa, false); if (s.tapa.userData.grieta) ver(s.tapa.userData.grieta, false); }
  s.joyas.forEach((g) => g && ver(g, true));
  await esperar(500); sonido.magia(); FX.brillo(s.fx, suelo(s.fx, s.fz) + 1.2, s.fz, 0x7fd8ff);
  ganarMoneda(30); s.joyas.forEach((g) => g && setTimeout(() => ver(g, false), 2500));
  const n = P.secretos.length;
  if (n >= 3) { P.corExtra++; guardar(); aplicarObjetos(); J.vidas = J.maxVidas; pintarVidas(); decir("¡Encontraste las tres cuevas secretas! Ganaste un corazón más."); gesticular("festejo", 1.8); }
  else decir(`💭 ¡Una cueva secreta! 30 monedas. Ya encontré ${n} de 3.`);
}
// ganchos para las perras y el golpe cargado
function secretoCerca(tipo, r = 7) { return SECRETOS.find((s) => s.tipo === tipo && !s.hecho && Math.hypot(s.fx - J.x, s.fz - J.z) < r); }
function secretoKira() {
  const s = secretoCerca("kira", 9); if (!s || PK.tarea) return false;
  sonido.guau(); PK.gesto = 0.6; decir("💭 ¡Dale, Kira! ¡Empujá esa roca!");
  mandar(PK, [[s.fx + Math.sin(Math.atan2(J.x - s.fx, J.z - s.fz)) * 2, s.fz + Math.cos(Math.atan2(J.x - s.fx, J.z - s.fz)) * 2], [s.fx, s.fz]], () => {}, () => abrirSecreto(s));
  return true;
}
function secretoLola() {
  const s = secretoCerca("lola", 8); if (!s || PL.tarea) return false;
  sonido.guau(); PL.gesto = 0.6; decir("💭 ¡Lola, entrá al tunelito!");
  const afuera = [s.fx, s.fz], adentro = [s.x, s.z];
  mandar(PL, [afuera, adentro, afuera], (i) => { if (i === 1) { PL.p.visible = false; setTimeout(() => (PL.p.visible = true), 1400); } }, () => abrirSecreto(s));
  return true;
}

