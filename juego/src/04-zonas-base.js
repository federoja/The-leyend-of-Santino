// ---------- Bosque de las Letras (izquierda) ----------
{
  const cx = -150, cz = -215, lapices = new THREE.Group(); scene.add(lapices);
  const cols = [0xf4c430, 0xe8553f, 0x4a9fe0, 0x58b85c, 0xb06fd8, 0xf08a3c];
  // Los lápices altos recortan el horizonte. El paso de Martina queda libre.
  const cerco=[[-118,-194],[-113,-206],[-115,-215],[-119,-239],[-132,-242],[-140,-253],[-154,-259],[-168,-251],[-181,-241],[-190,-226],[-195,-209],[-189,-195],[-181,-188],[-158,-191],[-138,-187]];
  cerco.forEach(([x,z],i)=>{
    const h=14+((i*17)%21),r=h*.059;
    const g=new THREE.Group(), color=cols[i%cols.length];
    part(g,new THREE.CylinderGeometry(r,r,h,6),color,[0,h/2,0],{outline:false});
    part(g,new THREE.CylinderGeometry(r*.32,r,r*1.96,6),0xffd499,[0,h+r*.98,0],{outline:false});
    part(g,new THREE.ConeGeometry(r*.32,r*.94,6),color,[0,h+r*2.43,0],{outline:false});
    for(const y of [1.16,1.83,h-.87])part(g,new THREE.CylinderGeometry(r+.03,r+.03,.24,6),0xffcb55,[0,y,0],{outline:false});
    g.position.set(x,hT(x,z)-.26,z);g.rotation.z=Math.sin(i*3.81)*.068;
    colisiones.push({x,z,r});lapices.add(g);
  });
  fundirColor(lapices);
  const bosqueAzar=mulberry32(732);
  for(let j=0,n=0;j<360&&n<29;j++){
    const x=-198+bosqueAzar()*85,z=-254+bosqueAzar()*76,s=1.52+bosqueAzar()*1.49;
    if(hT(x,z)<-5.8||enClaro(x,z)||enCamino(x,z,4.6)||colisiones.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+4.25))continue;
    tree(x,z,s,0x2f8a5a,0x49a86e);n++;
  }
  block("A", "#e8553f", 20, cx - 12, Math.max(hT(cx - 12, cz + 60), -7), cz + 60, 0.4);
  block("B", "#4a9fe0", 18, cx + 14, Math.max(hT(cx + 14, cz + 64), -7), cz + 64, -0.3);
  block("C", "#58b85c", 16, cx - 2, Math.max(hT(cx - 2, cz + 60), -7) + 19, cz + 61, 0.1);
}

// ---------- Montanas de los Numeros (derecha) ----------
{
  block("1","#f08a3c",14,161,-7,-228,.25);
  block("2","#4785bd",14,176,-7,-229,-.24);
  block("3","#e8553f",13,169,7,-229,.14);

}

// La escuela, los juegos y el patio se construyen en 21b-recreo.js.
// ---------- Torre del Timbre (al fondo) ----------
{
  const cx = pathX(-270), cz = -300;
  const g = new THREE.Group();
  part(g, new THREE.ConeGeometry(70, 46, 48), 0x6fbf4f, [0, 6, 0], { outline: false });
  // Fachada animada en 23-torre.
  // nube del Rey Borron
  const dark = toon(0x51437a);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    const m = new THREE.Mesh(sph(1), dark);
    m.position.set(Math.cos(a) * R(22, 34), 168 + R(-7, 9), Math.sin(a) * R(14, 24) - 4);
    m.scale.set(R(11, 18), R(7, 11), R(10, 15)); g.add(m);
  }
  for (const sx of [-7, 7]) {
    const e = new THREE.Mesh(sph(1), new THREE.MeshBasicMaterial({ color: 0xffe14a, fog: false }));
    e.position.set(sx, 176, 20); e.scale.set(3.600, 2.200, 1); e.rotation.z = sx > 0 ? 0.35 : -0.35; g.add(e);
  }
  scene.userData.tormentaTorre=g;g.position.set(cx, -8, cz); g.scale.setScalar(0.660); scene.add(g);
}

// ---------- casa de la familia ----------
{
  const x = -26, z = -34, g = new THREE.Group();
  part(g, new THREE.BoxGeometry(8, 4.200, 6.500), 0xfff1d6, [0, 2.100, 0], { outline: false });
  part(g, new THREE.ConeGeometry(6.600, 3.600, 4), 0xd9483b, [0, 6, 0], { r: [0, Math.PI / 4, 0], s: [1, 1, 0.860], outline: false });
  part(g, new THREE.BoxGeometry(1.300, 2.400, 0.2), 0x7a5234, [1.500, 1.200, 3.300], { outline: false });
  part(g, new THREE.BoxGeometry(1.500, 1.300, 0.2), 0x8fd0f5, [-1.800, 2.300, 3.300], { outline: false });
  part(g, new THREE.BoxGeometry(1, 2.400, 1), 0xb9a48a, [2.300, 6.300, -1], { outline: false });
  g.position.set(x, hT(x, z) - 0.15, z); g.rotation.y = 0.6; scene.add(g);
  globalThis.casaVieja = g;
}

