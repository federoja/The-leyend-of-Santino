// ---------- paso 2 (segunda parte): pradera con piezas KayKit, kermes en el Valle, plataformas en las Montañas, cuevas secretas y musica ----------
for (const [k, v] of Object.entries({ cofreMontes: false, secretos: [] })) if (P[k] === undefined) P[k] = v;
if (P.chispa === undefined) P.chispa = !!P.tut;
const KKR2 = { recursos: "KayKit_ResourceBits_1.0_FREE/Assets/gltf/", platN: "KayKit_Platformer_Pack_1.0_FREE/Assets/gltf/neutral/" };
const ponerCol = (pl, x, z, esc, giro, r) => { const g = ponerKK(pl, x, z, esc, giro); if (g && r) colisiones.push({ x, z, r }); return g; };
const haciaCamino = (x, z) => Math.atan2(pathX(z) - x, 0);

// --- la pradera: casas y talleres de KayKit para cada familiar, cercas, banderas y mas plantas
(async () => {
  const edificio=nombre=>ALDEA.ok?null:kk(nombre);
  const C = (n, col) => KKR.casa + (col ? `${col}/building_${n}_${col}.gltf` : `neutral/building_${n}.gltf`);
  const [casa, taller, mirador, granja, casaAbu, reloj, troncos, tablas, barril, cajon, bolsa, cerca] = await Promise.all([
    edificio(C("home_B", "red")), edificio(C("lumbermill", "yellow")), edificio(C("tower_A", "yellow")), edificio(C("grain")), edificio(C("home_A", "green")), edificio(C("tower_A", "blue")),
    kk(KKR2.recursos + "Wood_Log_Stack.gltf"), kk(KKR2.recursos + "Wood_Planks_Stack_Medium.gltf"),
    kk(KKR.deco + "props/barrel.gltf"), kk(KKR.deco + "props/crate_A_big.gltf"), kk(KKR.deco + "props/sack.gltf"), kk(KKR.casa + "neutral/fence_wood_straight.gltf"),
  ]);
  // la casa de la familia: la de KayKit reemplaza a la vieja hecha con cajas
  const F = [];
  if (!ALDEA.ok) {
  if (casa) { if (globalThis.casaVieja) globalThis.casaVieja.visible = false; F.push(ponerKK(casa, -26, -34, 9.5, haciaCamino(-26, -34))); colisiones.push({ x: -26, z: -34, r: 4.6 }); }
  F.push(ponerCol(taller, 4, -35, 6.5, haciaCamino(4, -35) + 0.3, 4.2));

  F.push(ponerCol(mirador, 46, -86, 5.5, -0.6, 3.6));
  F.push(ponerCol(granja, -50, -66, 3.6, 0.8, 3.6), ponerCol(casaAbu, -31, -86.5, 8, haciaCamino(-31, -86.5), 3.2));
  F.push(ponerCol(reloj, 14.5, -118.5, 5.5, -0.4, 3.6));
  }
  F.push(ponerCol(troncos, 12.5, -29, 2.2, 0.4, 1.1), ponerCol(tablas, -1.5, -29.5, 2.2, -0.3, 1.0)); // al costado del taller, sin tapar a papá
  // cosas del kiosco y de la casa
  [[barril, 13.5, -52.5, 4.5], [cajon, 12.2, -54, 4.5], [bolsa, 7.2, -47.6, 4.5], [barril, -20.5, -38.5, 4.5], [cajon, -31.5, -29.5, 4.5]].forEach(([pl, x, z, e]) => F.push(ponerCol(pl, x, z, e, x * 0.3, 0.6)));
  // cerca alrededor del jardin de casa
  if (cerca) for (let i = 0; i < 9; i++) { const a = 0.6 + i * 0.42, x = -26 + Math.cos(a) * 10.5, z = -34 + Math.sin(a) * 10.5; if (Math.abs(x - pathX(z)) > 3) F.push(ponerKK(cerca, x, z, 3.2, -a)); }
  fundir(F, 0, -60);
  // banderines del camino y plantas de KayKit en toda la pradera
  const [f1, f2, f3, f4, b1, b2, b3, r1, r2, pasto1] = await Promise.all([
    kk(KKR.plat + "red/flag_A_red.gltf"), kk(KKR.plat + "yellow/flag_A_yellow.gltf"), kk(KKR.plat + "blue/flag_A_blue.gltf"), kk(KKR.plat + "green/flag_A_green.gltf"),
    ...["Bush_1_C_Color1", "Bush_2_C_Color1", "Bush_3_A_Color1", "Rock_1_C_Color1", "Rock_2_B_Color1", "Grass_2_C_Color1"].map((n) => kk(KKR.bosque + n + ".gltf"))]);
  const banderas = [[], [], [], []];
  for (let z = -6, i = 0; z > -118; z -= 14, i++) for (const s of [-1, 1]) { const x = pathX(z) + s * 2.6; banderas[(i * 2 + (s > 0 ? 1 : 0)) % 4].push([x, z, 1.1, s > 0 ? Math.PI : 0]); }
  [f1, f2, f3, f4].forEach((pl, i) => sembrarKK(pl, banderas[i], 0.02, true));
  const az = mulberry32(303), L = [[], [], [], [], [], []];
  for (let i = 0; i < 520; i++) {
    const x = -55 + az() * 115, z = 8 - az() * 125;
    if (enCamino(x, z, 2) || hT(x, z) < -5.5 || enClaro(x, z) || Math.hypot(x + 26, z + 34) < 12) continue;
    if (Object.values(LUG).some(([lx, lz]) => Math.hypot(x - lx, z - lz) < 7)) continue;
    if (Math.hypot(x - VALLE.porton[0], z - VALLE.porton[1]) < 8) continue; // el camino al portón del Valle queda libre
    if (colisiones.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 1.2)) continue;
    const k = Math.floor(az() * 6), s = k === 5 ? 1.4 + az() : k >= 3 ? 0.8 + az() * 0.9 : 0.65 + az() * 0.5;
    L[k].push([x, z, s, az() * 6.3]); if (k === 3 || k === 4) colisiones.push({ x, z, r: 0.6 * s, tipo: "roca", s });
  }
  [b1, b2, b3, r1, r2, pasto1].forEach((pl, i) => sembrarKK(pl, L[i], i === 5 ? 0.012 : 0.03, true));
})();

// Globos de la feria.
{
  const [px,pz]=PATIO,Y=NIVEL_PATIO+1.4,c=new THREE.Color();
  const colT=[0xe8553f,0xf4c430,0x4a9fe0,0x58b85c,0xff7fb0,0xb06fd8];
  const enAro=(a,r)=>[px+Math.sin(a*Math.PI/180)*r,pz-Math.cos(a*Math.PI/180)*r];
  // globos que flotan: todos juntos en tres mallas (globo, contorno e hilo)
  const bola = sph(0.42), hilo = new THREE.CylinderGeometry(0.01, 0.01, 1.8, 4); hilo.translate(0, -1.3, 0);
  const gl = new THREE.InstancedMesh(bola, toon(0xffffff), 12), gb = new THREE.InstancedMesh(bola, bordeInst(0.035), 12), gh = new THREE.InstancedMesh(hilo, new THREE.MeshBasicMaterial({ color: 0xffffff }), 12);
  gl.castShadow = true; gl.frustumCulled = gb.frustumCulled = gh.frustumCulled = false; scene.add(gl, gb, gh); lejano(gl, px, pz); lejano(gb, px, pz); lejano(gh, px, pz);
  PASO2.globos = { gl, gb, gh, lista: [] };
  for (let i = 0; i < 12; i++) {
    const [x, z] = enAro(i * 30 + 15, 16.6 + (i % 2) * 0.6);
    PASO2.globos.lista.push({ x, z, y: Y + 5 + (i % 3) * 0.6, f: i }); gl.setColorAt(i, c.set(colT[i % 6]));
  }
}

// --- la muralla del Valle del Recreo: un aro de piedra con un portón que abre la llave del Gólem
const VALLE = (() => {
  const [px, pz] = PATIO, R = 19.8, enA = (ang, r = R) => [px + Math.sin(ang * Math.PI / 180) * r, pz - Math.cos(ang * Math.PI / 180) * r];
  const v = { porton: enA(150, R + 2.5), puertas: [], cierre: [], multitud: false, ocultos: [], antes: null, enA, abierto: 0 };
  // choques: la muralla, las patas del arcoíris (que tapan dos huecos) y el portón
  for (let i = colisiones.length - 1; i >= 0; i--) if (colisiones[i].r < 1.5 && Math.hypot(colisiones[i].x - v.porton[0], colisiones[i].z - v.porton[1]) < 6) colisiones.splice(i, 1); // el camino al portón queda libre
  const huecos = [[150, 9.5]];
  for (let a = 0; a < 360; a += 4.3) { if (huecos.some(([h, w]) => Math.abs(((a - h + 540) % 360) - 180) < w)) continue; const [x, z] = enA(a); colisiones.push({ x, z, r: 1.0 }); }
  for(const a of [140,160]){const [x,z]=enA(a);colisiones.push({x,z,r:.72});}
  for (const da of [-6, -2, 2, 6]) { const [x, z] = enA(150 + da); const c = { x, z, r: 1.3, x0: x }; v.cierre.push(c); colisiones.push(c); }
  v.cerrar = (si) => { for (const c of v.cierre) c.x = si ? c.x0 : c.x0 + 1e5; gridCol.n = -1; };
  v.abrir = (k) => { v.abierto = k; v.puertas.forEach(([o, s, r0]) => (o.rotation.y = r0 + s * 1.85 * k)); };
  v.cerrar(!P.portonValle);
  // Las dos hojas comparten sus bisagras con el arco de la feria.
  return v;
})();
const VALLE_PORTON = VALLE.porton;
async function abrirPorton() {
  const [gx,gz]=VALLE.enA(150),y=suelo(gx,gz);
  J.rumbo=Math.atan2(-.5,-.866);
  await LLEGADA.rodar(async({paso,arco,esperarPlano})=>{
    toma(B0,[gx+7,y+4.2,gz+10],[gx,y+3.44,gz]);
    await esperarPlano(.48);sonido.magia();FX.brillo(gx,y+2.2,gz,0xffe14a);
    await paso(tw(1.19,k=>{if(!P.portonValle)VALLE.abrir(suave(k))}));
    await arco(3.45,[[gx+4,y+2.5,gz+7],[gx,y+2.1,gz],[66,y+3.67,-118],[60,y+2.26,-118]],
      [[gx,y+2.4,gz],[62,y+1.7,-128],[57,y+1.6,-122],[57,y+1.25,-122]]);
    await paso(hablar([["Chispa","¡El patio está abierto! Buscá a Tobías, el chico de azul."]]));
  });
  P.portonValle=true;VALLE.abrir(1);VALLE.cerrar(false);guardar();aplicarActos2();
  cam.yaw=Math.atan2(J.x-gx,J.z-gz);CAMS.ok=false;pintarEstrellas();SENDEROS.mostrar();
}

// mientras se pelea con el Trompo, los chicos se van a la puerta y la tapan; los puestos y el metegol se guardan
function multitudValle(si) {
  if (si === VALLE.multitud) return;
  VALLE.multitud = si; VALLE.cerrar(si || !P.portonValle);
  const [px, pz] = PATIO;
  if (si) {
    VALLE.ocultos = [];
    for (const L of LEJANOS) { const o = L.o; if (!o.parent || o.userData.oculto || JEFE.lista.some((b) => b.g === o)) continue; if (Math.hypot(o.position.x - px, o.position.z - pz) < 15.5) { ver(o, false); VALLE.ocultos.push(o); } }
    VALLE.antes = [[acto4.tobias.userData.x, acto4.tobias.userData.z], ...acto4.chicos.map((c) => [c.x, c.z])];
    [0, -6, 6, -12].forEach((da, i) => { const [x, z] = VALLE.enA(150 + da, 18.2); if (!i) { acto4.tobias.userData.x = x; acto4.tobias.userData.z = z; } else { acto4.chicos[i - 1].x = x; acto4.chicos[i - 1].z = z; } });
  } else {
    for (const o of VALLE.ocultos) ver(o, true); VALLE.ocultos = [];
    if (VALLE.antes) { [acto4.tobias.userData.x, acto4.tobias.userData.z] = VALLE.antes[0]; acto4.chicos.forEach((c, i) => ([c.x, c.z] = VALLE.antes[i + 1])); VALLE.antes = null; }
  }
}
// el Trompo Loco cae del cielo girando cuando termina la mancha
let trompoCayendo = false;
async function caeTrompo() {
  if (trompoCayendo || P.trompoVisto) return; trompoCayendo = true;
  const b = JEFE.lista.find((q) => q.id === "jefeValle"), [px, pz] = PATIO, y = suelo(px, pz);
  cineOn(); toma(B0, [px + 9, y + 5, pz + 15], [px, y + 4, pz]);
  b.cae = 28; P.trompoVisto = true;
  for (let i = 0; i < 6; i++) bip(900 - i * 120, 0.12, "sine", 0.06, i * 0.18);
  await tw(1.7, (k) => (b.cae = 28 * (1 - k * k)));
  b.cae = 0; FX.sacudir(0.6); sonido.puf(); FX.anillo(px, y + 0.2, pz, 0xffffff, 9, 0.6); FX.brillo(px, y + 1, pz);
  await esperar(500);
  toma(B0, [px + 4, y + 3, pz + 9], [px, y + 2, pz]);
  await hablar([["Tobías", "¡La Nube de los Nervios embrujó el trompo gigante del recreo!"], ["Tobías", "¡Chicos, todos a la puerta! Santi, esquivalo y cuando se maree, ¡pegale!"]]);
  guardar(); cineOff(); trompoCayendo = false;
  JEFE.pelear("jefeValle");
}
// al ganarle al Trompo: se abren los juegos, la campana, el puente a la torre y los candados
async function finValle() {
  multitudValle(false);
  const u = acto4.tobias.userData, y = suelo(u.x, u.z);
  cineOn(); J.rumbo = Math.atan2(u.x - J.x, u.z - J.z);
  toma(B0, [u.x + 2.6, y + 1.8, u.z + 5.4], [u.x, y + 1.2, u.z]);
  await hablar([["Tobías", "¡Bien ahí, ahijado! ¡Paraste al trompo gigante!"], ["Tobías", "Ahora sí: ¡todos los juegos de la kermés están abiertos! Hablá con los chicos para jugar."], ["Tobías", "Y tomá esta campanita: con ella vas a hacer sonar el timbre de la Torre."]]);
  const yaTenia = P.campana; P.campana = true; if(!yaTenia)P.monedas += 30; guardar(); aplicarActos2(); mostrarPremio("campana"); sonido.timbre();
  await esperar(1200);
  // la torre: aparece el puente de arcoiris
  const A = acto5.A, B = acto5.B, mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, ym = suelo(A[0], A[1]), dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz);
  toma(B0, [mx - dz / L * 48 - dx / L * 10, ym + 20, mz + dx / L * 48 - dz / L * 10], [mx + dx * 0.2, ym + 6, mz + dz * 0.2]);
  if (!yaTenia) { const pt = acto5.puente; pt.scale.z = 0.01; await tw(1.6, (k) => { pt.scale.z = Math.max(0.01, k); if (Math.random() < 0.3) FX.brillo(mx + dx * (k - 0.5) * Math.random(), ym + 2, mz + dz * (k - 0.5) * Math.random()); }); pt.scale.z = 1; }
  await hablar([["Chispa", "¡Mirá! ¡Apareció el puente de arcoíris a la Torre del Timbre!"]]);
  const [qx, qz] = DUN.PUERTA, ux = qx - TORRE[0], uz = qz - TORRE[1], ul = Math.hypot(ux, uz);
  toma(B0, [qx + ux / ul * 8, 5.5, qz + uz / ul * 8], [qx, 3.6, qz]);
  await hablar([["Chispa", "Pero la Nube cerró la puerta con dos candados..."], ["Chispa", "Las llaves están en el Pueblo del Guardapolvo y en la Laguna de los Colores."]]);
  for (const pt of PUENTES_TIERRA) {
    const [cx, cz] = pt.medio, yy = Math.max(-6.9, suelo(cx, cz));
    toma(B0, [cx + pt.n[0] * 14, yy + 7, cz + pt.n[1] * 14], [cx, yy, cz]);
    if (pt.medio0 === undefined) await tw(1.3, (k) => pt.armar(k)); else await esperar(600);
    pt.armar(1); await esperar(400);
  }
  await hablar([["Tobías", "¡Y los de sexto arreglamos los puentes al pueblo y a la laguna! ¡Suerte, ahijado!"]]);
  const yj = suelo(J.x, J.z); toma(B0, [J.x + Math.sin(J.rumbo) * -6, yj + 3, J.z + Math.cos(J.rumbo) * -6], [J.x, yj + 1, J.z]);
  cineOff();
}
