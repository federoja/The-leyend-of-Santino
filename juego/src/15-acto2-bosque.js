// ---------- acto 2: el puente de lapices y el Bosque de las Letras ----------
const acto2 = { puente: new THREE.Group(), martina: null, letras: [], faroPuente: null };
{
  const [ax, az] = PUENTE.a, [bx, bz] = PUENTE.b, L = Math.hypot(bx - ax, bz - az), g = acto2.puente;
  PUENTE.y = Math.min(hT(ax, az), hT(bx, bz)) + 0.25;
  const cols = [0xf4c430, 0xe8553f, 0x4a9fe0, 0x58b85c, 0xb06fd8, 0xf08a3c], n = Math.round(L / 0.62);
  for (let i = 0; i < n; i++) {
    const lap = new THREE.Group();
    part(lap, new THREE.CylinderGeometry(0.27, 0.27, 3.0, 6), cols[i % 6], [0, 0, 0], { r: [0, 0, Math.PI / 2] });
    part(lap, new THREE.ConeGeometry(0.27, 0.5, 6), 0xf1d2a4, [1.75, 0, 0], { r: [0, 0, -Math.PI / 2], outline: false });
    part(lap, new THREE.ConeGeometry(0.1, 0.2, 6), 0x3a3a3a, [1.95, 0, 0], { r: [0, 0, -Math.PI / 2], outline: false });
    lap.position.set(0, -0.26, -L / 2 + (i + 0.5) * (L / n)); lap.rotation.y = i % 2 ? Math.PI : 0; g.add(lap);
  }
  for (const s of [-1, 1]) {
    part(g, new THREE.CylinderGeometry(0.07, 0.07, L, 8), 0xfff4dc, [s * 1.55, 0.95, 0], { r: [Math.PI / 2, 0, 0], outline: false });
    for (let i = 0; i <= 6; i++) part(g, new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), 0xe8553f, [s * 1.55, 0.4, -L / 2 + i * L / 6]);
  }
  g.position.set((ax + bx) / 2, PUENTE.y, (az + bz) / 2); g.rotation.y = Math.atan2(bx - ax, bz - az); scene.add(g);
  acto2.faroPuente = faro(ax + 3, az + 1);
  // Martina espera del otro lado
  const m = acto2.martina = nene({ nombre: "Martina", piel: 0xf6cfae, pelo: 0x5a3320, remera: 0xff7fb0, pantalon: 0x7b5cc9, peinado: "colitas", nena: true, altura: 0.96 });
  m.userData.x = -121; m.userData.z = -178; m.position.set(-121, hT(-121, -178), -178); m.rotation.y = 1.2;
  const cart = etiqueta("Martina"); cart.position.y = 1.35; m.add(cart);
  // las cinco vocales, escondidas entre los lapices
  const tex = (ch, col) => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); x.fillStyle = col; x.fillRect(0, 0, 128, 128); x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 10; x.strokeRect(9, 9, 110, 110);
    x.fillStyle = "#fff"; x.font = "900 92px 'Arial Rounded MT Bold', Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  [["A", -128, -196, "#e8553f", "A, de árbol"], ["E", -150, -206, "#4a9fe0", "E, de estrella"], ["I", -172, -199, "#58b85c", "I, de imán"], ["O", -160, -232, "#f08a3c", "O, de oso"], ["U", -126, -228, "#b06fd8", "U, de uva"]].forEach(([l, x, z, col, dicho]) => {
    for (let i = 0; i < 8 && (hT(x, z) < -5 || colisiones.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 1.6)); i++) x += 2.5;
    const cubo = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshToonMaterial({ map: tex(l, col), gradientMap }));
    cubo.add(new THREE.Mesh(cubo.geometry, outlineMat(0.04))); cubo.castShadow = true; cubo.position.set(x, hT(x, z) + 1.3, z); scene.add(cubo);
    acto2.letras.push({ l, x, z, dicho, m: cubo, y: hT(x, z) + 1.3, faro: faro(x, z) });
    borron(x + 3.2, z + 2.4, 1.0); if (l === "O" || l === "U") borron(x - 3, z - 2.5, 1.6);
  });
}
// antes de que papa lo arregle, el puente del arroyo esta roto (con un cartel)
const puenteRoto = new THREE.Group();
{
  const [ax, az] = PUENTE.a, [bx, bz] = PUENTE.b, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
  for (const [ex, ez, s] of [[ax, az, 1], [bx, bz, -1]]) for (let i = 0; i < 3; i++) {
    const t = new THREE.Group(); part(t, new THREE.BoxGeometry(2.8, 0.18, 0.5), 0x8a5a2b, [0, 0, 0]);
    const d = 0.6 + i * 0.55; t.position.set(ex + ux * s * d, PUENTE.y - 0.05 - i * 0.12, ez + uz * s * d); t.rotation.set(0, Math.atan2(ux, uz), (i - 1) * 0.12 + (i === 2 ? 0.35 * s : 0)); puenteRoto.add(t);
  }
  const c = new THREE.Group(); part(c, new THREE.CylinderGeometry(0.08, 0.08, 1.6, 8), 0x8a5a2b, [0, 0.8, 0]); part(c, new THREE.BoxGeometry(1.1, 0.7, 0.08), 0xf4c430, [0, 1.45, 0]);
  const x = icono("🚧", 0.6); x.position.set(0, 1.45, 0.08); c.add(x);
  c.position.set(ax - ux * 1.2 + uz * 2, hT(ax, az), az - uz * 1.2 - ux * 2); c.rotation.y = Math.atan2(-ux, -uz); puenteRoto.add(c);
  scene.add(puenteRoto);
}
function aplicarActos() {
  puenteRoto.visible = !P.fin1;
  acto2.puente.visible = acto2.martina.visible = P.fin1;
  acto2.faroPuente.visible = P.fin1 && !P.martinaHablo;
  for (const o of acto2.letras) { const ver = P.martinaHablo && !P.vocales.includes(o.l); o.m.visible = ver; o.faro.visible = ver; }
}
// el bosque: vocales -> hojas de Fran -> aparece el Garabato -> al ganarle devuelve el lapiz magico
const franHecho = () => !!(P.enc && P.enc.Fran && P.enc.Fran.paso >= 2);
const martinaTiene = () => !P.martinaHablo || (!P.lapiz && ((P.vocales.length >= 5 && !P.martinaVocales) || (P.martinaVocales && franHecho() && !P.garabatoVisto)));
async function hablarConMartina() {
  const m = acto2.martina;
  pausa = true; J.rumbo = Math.atan2(m.userData.x - J.x, m.userData.z - J.z); m.rotation.y = Math.atan2(J.x - m.userData.x, J.z - m.userData.z);
  if (!P.martinaHablo) {
    await hablar([
      ["Martina", "¡Santi! ¡Viniste al Bosque de las Letras!"],
      ["Martina", "La Nube de los Nervios desparramó las vocales por todo el bosque. ¡Sin vocales no se puede leer!"],
      ["Martina", "Son cinco: A, E, I, O, U. Están donde hay una luz. ¿Me las traés?"],
    ]);
    P.martinaHablo = true; guardar(); aplicarActos(); sonido.estrella();
    decirUnaVez("Buscá las cinco vocales. Están donde hay una luz.");
  } else if (P.vocales.length >= 5 && !P.martinaVocales && !P.lapiz) {
    await hablar([
      ["Martina", "¡A, E, I, O, U! ¡Las encontraste todas! ¡Sos un genio!"],
      ["Martina", "Con las vocales ya podés leer palabras. Mirá: SAN-TI-NO. ¡Ese sos vos!"],
      ["Martina", "Ay, mirá: mi amigo Fran está re triste. El viento le voló las hojas del cuaderno."],
      ["Martina", "Está ahí abajo, entre los lápices. ¿Le das una mano?"],
    ]);
    P.martinaVocales = true; P.monedas += 30; guardar(); sonido.estrella(); FX.brillo(J.x, suelo(J.x, J.z) + 1.4, J.z);
    decir("¡30 monedas! Ahora ayudá a Fran.");
  } else if (P.martinaVocales && franHecho() && !P.garabatoVisto && !P.lapiz) {
    await hablar([
      ["Martina", "¡Fran ya tiene sus hojas! Sos un amigazo, Santi."],
      ["Martina", "Ahora tendrías que ir a las Montañas de los Números, al este. Mi lápiz mágico te podría dibujar el camino..."],
      ["Martina", "Pero... ¡mi lápiz no está! ¿Y ese ruido?"],
    ]);
    await presentarGarabato();
  } else await hablar([["Martina", P.lapiz ? "¡Qué bien que leés, Santi! Seguí el camino a las Montañas." : !P.martinaVocales ? `Te faltan vocales. Tenés ${P.vocales.length} de 5. ¡Buscá las luces!`
    : !franHecho() ? "Fran está entre los lápices, al sur. ¡Ayudalo con sus hojas!" : "¡Ganale al Garabato y recuperá el lápiz de Martina!"]]);
  pausa = false; pintarEstrellas();
}
// escena: el Garabato se presenta con el lapiz robado, y Martina explica que hay que ganarle
async function presentarGarabato() {
  const b = JEFE.lista.find((q) => q.id === "jefeBosque"), m = acto2.martina;
  cine.activa = true; cine.lugar = "mundo"; document.body.classList.add("cine"); cartel.style.opacity = 0;
  P.garabatoVisto = true; guardar();
  const y = suelo(b.x, b.z);
  viajeAhora++; toma(B0, [b.x + 2, y + 9, b.z + 16], [b.x, y + 1.5, b.z]);
  sonido.mal(); FX.sacudir(0.2);
  await viaje(B0, [b.x + 1.5, y + 2.8, b.z + 6.5], [b.x, y + 1.8, b.z], 2.2);
  await tw(0.5, (k) => (b.g.position.y = y + Math.sin(k * Math.PI) * 1.4));
  await hablar([
    ["Garabato", "¡Jijiji! ¡Soy el Garabato! ¡Me llevé el lápiz mágico de Martina! ¡Es mío, mío, mío!"],
    ["Garabato", "Sin el lápiz nadie dibuja el camino a las Montañas. ¡Vení a buscarlo si te animás!"],
  ]);
  const my = suelo(m.userData.x, m.userData.z), mdx = J.x - m.userData.x, mdz = J.z - m.userData.z, md = Math.hypot(mdx, mdz) || 1;
  m.rotation.y = Math.atan2(mdx, mdz);
  toma(B0, [m.userData.x + mdx / md * 2.6 - mdz / md * 1.4, my + 1.3, m.userData.z + mdz / md * 2.6 + mdx / md * 1.4], [m.userData.x, my + 0.95, m.userData.z]);
  await hablar([
    ["Martina", "¡Es el Garabato! Antes de ir a las Montañas, tenés que ganarle."],
    ["Martina", "Está en el claro del sur del bosque. Cuando se maree, ¡pegale con la espada!"],
  ]);
  cine.activa = false; cine.lugar = ""; document.body.classList.remove("cine");
}
function tickActos(dt, t) {
  // estrellas fugaces en el cielo
  for (let i = fugaces.length - 1; i >= 0; i--) {
    const f = fugaces[i]; f.vida -= dt; f.p.addScaledVector(f.v, dt);
    FX.gota(f.p.x, f.p.y, f.p.z, 0, 0, 0, 0xffffff, 0.95 * Math.min(1, f.vida * 2), 0.55, 0);
    if (f.vida <= 0) fugaces.splice(i, 1);
  }
  if (pausa || cine.activa || enCueva || dlg.abierto || tienda.abierta || !P.tut) return;
  // cambio de lugar
  let aca = "";
  for (const z of ZONAS) if (Math.hypot(J.x - z.c[0], J.z - z.c[1]) < z.r) aca = z.id;
  if (aca !== zonaActual) {
    zonaActual = aca;
    const z = ZONAS.find((o) => o.id === aca);
    if (z && !P.zonas.includes(aca)) { P.zonas.push(aca); guardar(); presentar(z); return; }
    rotulo(z ? z.nombre : "La Pradera"); setTimeout(() => rotulo(""), 2600);
  }
  if (!P.fin1) { if (Math.hypot(J.x - PUENTE.a[0], J.z - PUENTE.a[1]) < 9) decirUnaVez("El puente está roto. Primero ayudá a tu familia: ¡papá lo puede arreglar!"); return; }
  // Martina y las vocales
  const m = acto2.martina, dm = Math.hypot(m.userData.x - J.x, m.userData.z - J.z);
  m.position.y = hT(m.userData.x, m.userData.z) + Math.abs(Math.sin(t * 5)) * (dm < 9 && !P.lapiz ? 0.08 : 0);
  if (dm < 7) m.rotation.y += difAng(Math.atan2(J.x - m.userData.x, J.z - m.userData.z), m.rotation.y) * Math.min(1, dt * 5);
  m.userData.brazos[1].rotation.z = dm < 9 ? 2.6 + Math.sin(t * 9) * 0.3 : 0.22;
  if (dm < 3 && martinaTiene()) { hablarConMartina(); return; }
  if (P.martinaHablo) for (const o of acto2.letras) {
    if (!o.m.visible) continue;
    o.m.rotation.y = t * 1.2; o.m.position.y = o.y + Math.sin(t * 2 + o.x) * 0.15;
    if (Math.hypot(o.x - J.x, o.z - J.z) < 1.5) {
      P.vocales.push(o.l); guardar(); aplicarActos(); sonido.estrella(); FX.brillo(o.x, o.y, o.z); FX.anillo(o.x, o.y - 1, o.z, 0xffe14a, 2.2, 0.45);
      decir(`¡La ${o.dicho}! ${P.vocales.length < 5 ? "Van " + P.vocales.length + " de 5." : "¡Ya tenés las cinco! Volvé con Martina."}`);
      pintarEstrellas();
    }
  }
}

