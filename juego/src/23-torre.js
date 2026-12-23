// La Torre del Timbre. Tres salas de juego y dos tramos de campanas.
const DUN = await (async () => {
  const [tx0, tz0] = TORRE, tx = -150, tz = 150, R = 13, YS = [40, 52, 64]; // los pisos flotan lejos, en un cielo libre
  const est = { dentro: false, piso: 0, sobre: null, palabra: 0, letra: 0, kiraAviso: 0, entrando: false };
  const hecho = (i) => (P.torrePiso || 0) > i;
  if(!Number.isInteger(P.torrePiso)||P.torrePiso<0)P.torrePiso=0;
  // Partidas anteriores podían quedar entre la animación y la entrega de la llave.
  if(!Array.isArray(P.torreCofres))P.torreCofres=[];
  if(P.torreCofres.includes(0)&&!hecho(0))P.llaveChica=true;
  if(P.torreCofres.includes(2)&&!hecho(2))P.llaveGrande=true;
  const muro = colisiones.find((c) => c.x === tx0 && c.z === tz0 && c.r === 14); // la pared de la torre: adentro no empuja
  // la puerta de la torre, mirando al puente
  const A = [-46, -184], du = Math.hypot(A[0] - tx0, A[1] - tz0), u = [(A[0] - tx0) / du, (A[1] - tz0) / du];
  const PUERTA = [tx0 + u[0] * 14.3, tz0 + u[1] * 14.3], candados = [];
  {
    const g = new THREE.Group(); g.position.set(PUERTA[0], 2, PUERTA[1]); g.rotation.y = Math.atan2(u[0], u[1]); scene.add(g);
    part(g, new THREE.BoxGeometry(3.2, 4.2, 0.6), 0x6b4a2a, [0, 2.1, 0]);
    part(g, new THREE.BoxGeometry(3.6,.37,.94),0xe69f3c,[0,4.17,0]);
    for(const lado of [-1,1]){
      part(g,new THREE.BoxGeometry(.24,4,.72),0xf3b349,[lado*1.51,2,0]);
      part(g,sph(.13),0xffed80,[lado*1.51,3.83,.39]);
    }
    part(g, new THREE.BoxGeometry(2.4, 3.6, 0.2), 0x2a1a10, [0, 1.8, 0.25], { outline: false });
    part(g, sph(0.16), 0xffd24a, [0.7, 1.8, 0.4], { outline: false });
    for (const [sx, col] of [[-0.55, 0x4a9fe0], [0.55, 0xff7fb0]]) {
      const c = new THREE.Group(); c.position.set(sx, 1.5, 0.48); g.add(c); candados.push(c);
      part(c, new THREE.BoxGeometry(0.55, 0.48, 0.2), col, [0, 0, 0]); part(c, new THREE.TorusGeometry(0.17, 0.055, 6, 14, Math.PI), 0xb8b8c8, [0, 0.24, 0]);
      part(c, sph(0.06), 0x2a1a10, [0, -0.02, 0.11], { outline: false });
      // En el patio inicial el piso sigue siendo cero, pero la puerta ya se abrió.
      c.visible = !(P.torre || P.final || P.torrePiso > 0 || (P.enTorre && llavesTorre()));
    }
  }
  // los pisos: terrazas redondas con almenas, flotando arriba de la torre (solo se ve el piso donde estas)
  const pisos = YS.map((y, i) => {
    const g = new THREE.Group(); g.visible = false; scene.add(g);
    PISOS.push({ x: tx, z: tz, r: R, y, activo: () => est.dentro && !est.subida && est.piso === i });
    // portal al piso de arriba, con su reja
    const portal = new THREE.Group(); portal.position.set(tx, y, tz - 7.6); g.add(portal);
    part(portal, new THREE.TorusGeometry(1.3, 0.2, 8, 32), i === 2 ? 0xffd24a : 0xf0e2c6, [0, 1.5, 0]);
    const luz = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({ color: 0x3a2a5a, transparent: true, opacity: 0.9 }));
    luz.position.y = 1.5; portal.add(luz);
    const reja = new THREE.Group(); reja.position.set(0, 0, 1.0); portal.add(reja);
    for (let b = -2; b <= 2; b++) part(reja, new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), i === 2 ? 0xffd24a : 0x7a7f8f, [b * 0.55, 1.6, 0]);
    part(reja, new THREE.BoxGeometry(2.8, 0.16, 0.16), i === 2 ? 0xffd24a : 0x7a7f8f, [0, 2.6, 0]);
    part(reja, new THREE.BoxGeometry(0.5, 0.6, 0.25), i === 2 ? 0xd9483b : 0xc9a040, [0, 1.4, 0.1]); // el candado
    return { g, y, portal, luz, reja, abierta: false };
  });
  // El punto de apoyo de cada rueda no rota. Los dientes y las agujas sí.
  const modelos=piezasDe("relojeria.glb",tx0,tz0,999); // la torre se ve desde todo el mapa
  const esmalte=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x191226});
  const mamposteria=acabado(esmalte.clone());
  function pieza(id,padre,x,y,z,s=1){
    const m=new THREE.Mesh(modelos.getObjectByName(id).geometry,id==="fachada"?mamposteria:esmalte);
    m.scale.setScalar(s);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;padre.add(m);return m;
  }
  const relojes=[],ruedas=[],campanas=[];
  function reloj(padre,x,y,z,s){
    const dial=pieza("esfera",padre,x,y,z,s);
    const corta=pieza("aguja",dial,0,0,.67,.67),larga=pieza("aguja",dial,0,0,.84);
    relojes.push({corta,larga});
  }
  const frente=pieza("fachada",scene,tx0,2,tz0);
  frente.rotation.y=Math.atan2(u[0],u[1]);
  reloj(frente,0,54,10.3,3.46);reloj(frente,0,6.38,13.6,.94);
  campanas.push(pieza("timbre",frente,0,77,0,4.48));
  for(const s of [-1,1])ruedas.push(pieza("rueda",frente,s*4.08,4.48,13.15,1.92));
  const cielo=new THREE.Group();scene.add(cielo);cielo.visible=false;
  cielo.position.set(tx,0,tz);
  const nubeMat=new THREE.MeshLambertMaterial({color:0xfffafa,emissive:0x4b455b});
  const nubes=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),nubeMat,128);
  cielo.add(nubes);
  const rnd=mulberry32(159),aux=new THREE.Object3D();
  for(let i=0;i<32;i++){
    const r=28+rnd()*44,a=i*2.4,h=rnd()*21-14;
    for(let k=0;k<4;k++){
      aux.position.set(r*Math.cos(a)+k*3-4,h+(k%3)*1.25,r*Math.sin(a)-6);
      aux.scale.set(4+rnd()*4,2+rnd()*2,4);aux.updateMatrix();nubes.setMatrixAt(i*4+k,aux.matrix);
    }
  }
  for(const [i,p] of pisos.entries()){
    const sala=pieza("sala"+i,p.g,tx,p.y,tz);
    reloj(sala,0,5.39,-7.99,.88);
    for(const s of [-1,1]){
      for(const a of [.5,1.02,1.54])campanas.push(pieza("timbre",sala,s*Math.sin(a)*12.86,7.35,-Math.cos(a)*12.86,.88));
      ruedas.push(pieza("rueda",sala,3.49*s,2.63,-8.25,1.09),pieza("rueda",sala,4.77*s,1.23,-8.28,.74));
    }
  }
  const escalera=new THREE.Group();scene.add(escalera);escalera.visible=false;
  escalera.position.set(tx,0,tz);
  const peldaños=[0,-2.62,2.62,0].map((x,i)=>{
    const m=pieza("salto",escalera,x,i*2.16,4-i*4.9);
    const marca=pieza("timbre",escalera,x,i*2.16+2.1,4-i*4.9,.74);
    return {x:x+tx,z:tz+4-i*4.9,m,marca};
  });
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      ruedas.push(pieza("rueda",escalera,s*(9.2+j%2),j*4,-1-j*6,j%2?2.32:3.1));
    }
  }
  reloj(escalera,0,8.31,-17,1.55);
  const apoyo={x:tx,z:tz-3,r:19,y:0,activo:()=>est.subida};
  PISOS.push(apoyo);
  const guia=new THREE.Mesh(new THREE.RingGeometry(.97,1.1,48),new THREE.MeshBasicMaterial({color:0xffef64,side:THREE.DoubleSide}));
  guia.rotation.x=-Math.PI/2;scene.add(guia);guia.visible=false;
  function destinoSala(){
    if(!est.dentro||est.entrando)return null;
    const i=est.piso;
    if(est.subida)return peldaños[est.paso+1];
    if(hecho(i)||i===0&&P.llaveChica||i===2&&P.llaveGrande)return {x:tx,z:tz-7.5};
    if(i===0)return cofre1.g.visible?cofre1:null;
    if(i===1)return baldosas.find(b=>b.l===PALABRAS[est.palabra]?.[est.letra]);
    // Con un botón pisado hay que quedarse ahí y llamar a Kira.
    return est.jaulaArriba?cofre3:botones.find(q=>Math.hypot(J.x-q.x,J.z-q.z)<1.05)||botones.reduce((m,q)=>Math.hypot(J.x-q.x,J.z-q.z)<Math.hypot(J.x-m.x,J.z-m.z)?q:m);
  }
  function vista(i,subida=false){
    if(PASEO&&i===1)pintarPalabra();
    pisos.forEach((p,k)=>p.g.visible=k===i&&!subida);
    cielo.visible=i>=0;cielo.position.y=YS[i]||0;
    escalera.visible=subida;escalera.position.y=YS[i]||0;
    if(subida)peldaños.forEach((p,j)=>p.marca.visible=j>0);
  }
  function animarRelojes(t,dt){
    if(!est.dentro&&!PASEO&&Math.hypot(camera.position.x-tx0,camera.position.z-tz0)>195)return;
    for(const r of relojes){
      r.impulso=Math.max(0,(r.impulso||0)-dt*1.8);
      r.corta.rotation.z=1.05-t*.009;r.larga.rotation.z=-.96-t*.108+Math.PI*2*suave(r.impulso);
    }
    ruedas.forEach((r,i)=>r.rotation.z=(i%2?1:-1)*t*.72/r.scale.x);
    est.repique=Math.max(0,(est.repique||0)-dt);
    campanas.forEach((c,i)=>c.rotation.z=Math.sin(t*2.4+i*.55)*(est.entrando ? .45 : .105));
    if(est.repique)campanas[0].rotation.z=.63*Math.sin(est.repique*9)*Math.min(1,est.repique*2);
    cielo.rotation.y=t*.012;
    if(escalera.visible)peldaños.forEach(({m,marca},i)=>{
      m.rotation.y=t*(i%2?.46:-.46);marca.rotation.z=.23*Math.sin(t*3+i);
      marca.position.y=m.position.y+2.14+Math.sin(t*2.65+i)*.14;
    });
    const d=destinoSala();
    guia.visible=!!d&&!pausa;
    if(guia.visible){
      guia.position.set(d.x,est.subida?escalera.position.y+d.m.position.y+.08:YS[est.piso]+.065,d.z);
      guia.scale.setScalar(1+.08*Math.sin(t*4));
    }
  }
  function subir(i,paso=0){
    est.dentro=true;est.subida=true;est.piso=i;est.paso=paso;est.vuelo=0;est.entrando=false;
    vista(i,true);peldaños.forEach((p,k)=>p.marca.visible=k>paso);
    PK.tarea=PL.tarea=null;soltarControles();
    Object.assign(J,{alto:0,vy:0,ex:0,ez:0,rueda:0,ataque:0,giro:0,rumbo:Math.PI});
    cam.yaw=0;cam.pitch=.32;CAMS.ok=false;
    moverSalto(0);
    delete P.portalListo;P.escaleraTorre=paso;P.enTorre=true;guardar();pintarEstrellas();
    decir("Tocá saltar una vez por campana. ¡Kira y Lola van con vos!");
  }
  function saltar(){
    if(est.entrando||est.vuelo||est.paso>=3)return;
    est.vuelo=.001;sonido.salto();
  }
  function moverSalto(dt){
    const a=peldaños[est.paso], b=peldaños[est.paso+1]||a;
    if(est.vuelo)est.vuelo=Math.min(1,est.vuelo+dt/.92);
    const k=est.vuelo;
    apoyo.y=escalera.position.y+a.m.position.y;
    const altura=q=>2.16*q+8*q*(1-q);
    J.x=a.x+(b.x-a.x)*k;J.z=a.z+(b.z-a.z)*k;
    J.alto=altura(k);J.vy=k?(10.16-16*k)/.92:0;
    J.rumbo=Math.atan2(b.x-a.x,b.z-a.z);
    cam.yaw=0;cam.pitch=.29;
    for(const perro of perras){
      const demora=perro===PK ? .08 : .16;
      const q=Math.max(0,(k-demora)/(1-demora));
      perro.x=a.x+(b.x-a.x)*q+(perro===PK?1:-1);perro.z=a.z+(b.z-a.z)*q+.61;
      perro.p.position.set(perro.x,apoyo.y+altura(q),perro.z);
      perro.p.rotation.y=J.rumbo;
    }
    if(k<1)return;
    est.paso++;est.vuelo=0;apoyo.y+=2.16;J.alto=J.vy=0;
    b.marca.visible=false;FX.brillo(J.x,apoyo.y+1.3,J.z);
    FX.anillo(J.x,apoyo.y+.1,J.z,0xffdd45,2,.55);
    const nota=[523,659,784,1047][est.paso-1+est.piso];
    bip(nota,.51,"sine",.15);bip(nota*2,.22,"sine",.048);
    if(est.paso===3){
      delete P.escaleraTorre;guardar();sonido.timbre();
      // La última nota da cuerda al reloj que abre el siguiente piso.
      const central=relojes.at(-1);
      central.impulso=1;entrar(est.piso+1);
    }else{P.escaleraTorre=est.paso;guardar();pintarEstrellas()}
  }
  function camara(dt){
    if(est.dentro&&!est.subida&&est.piso===1&&!cine.activa){
      // Ángulo fijo al norte para leer las letras sin que se inviertan.
      const alto=Math.max(15.35,12.5/camera.aspect);
      const dz=J.z-tz,z=tz+.36*dz+Math.sign(dz)*Math.max(0,Math.abs(dz)-7)*.62;
      cam.yaw=0;cam.libre=1;CAMS.ok=false;
      camera.position.set(tx,YS[1]+alto,z+alto*.57);
      camera.lookAt(tx,YS[1],z);
      sun.target.position.copy(santino.position);sun.position.copy(sun.target.position).add(solOff);
      return true;
    }
    if(!est.subida||cine.activa)return false;
    const y=apoyo.y+2.16*est.vuelo;
    const pos=aux.position.set(J.x+1.35,y+4.83,J.z+8.65);
    camera.position.lerp(pos,CAMS.ok?1-Math.exp(-dt*6):1);CAMS.ok=true;
    camera.lookAt(tx+(J.x-tx)*.51,y+2.22,J.z-2.2);
    sun.target.position.copy(santino.position);sun.position.copy(sun.target.position).add(solOff);
    return true;
  }
  // El plano mantiene el norte arriba y destaca el objetivo activo de esta sala.
  const plano=document.createElement("canvas");plano.width=plano.height=240;
  plano.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  plano.hidden=true;elMapa.prepend(plano);
  function mapa(){
    plano.hidden=!est.dentro;
    if(plano.hidden)return false;
    const c=plano.getContext("2d"),d=destinoSala(),paso=est.subida?5:4.15;
    c.setTransform(1,0,0,1,120,120);c.fillStyle="#162a4c";c.fillRect(-120,-120,240,240);
    function punto(p,r,color){
      c.beginPath();c.arc((p.x-J.x)*paso,(p.z-J.z)*paso,r,0,Math.PI*2);c.fillStyle=color;c.fill();
    }
    if(!est.subida){
      punto({x:tx,z:tz},R*paso+3,"#ffd973");
      punto({x:tx,z:tz},R*paso,"#47739a");
      if(est.piso===0)for(const b of malos)if(b.muere!==-1)punto(b,6,"#ff786f");
      if(est.piso===1)for(const b of baldosas)punto(b,4,"white");
      if(est.piso===2)for(const b of botones)punto(b,5,b.apretado?"#84ff92":"#ff7760");
    }else for(const p of peldaños)punto(p,9,"#3bc5ac");
    if(d){punto(d,9,"#fff5bc");punto(d,6,"#ffb311")}
    return true;
  }

  const L = (i, x, z) => [tx + x, z + tz, pisos[i].y];
  // --- llaves y cofres
  const llave = (grande) => {
    const g = new THREE.Group(), c = grande ? 0xffc21a : 0xffe07a;
    part(g, new THREE.TorusGeometry(0.22, 0.07, 8, 20), c, [0, 0.35, 0]); part(g, new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), c, [0, -0.15, 0]);
    part(g, new THREE.BoxGeometry(0.2, 0.08, 0.06), c, [0.1, -0.42, 0]); part(g, new THREE.BoxGeometry(0.14, 0.08, 0.06), c, [0.08, -0.25, 0]);
    if (grande) { part(g, sph(0.1), 0xe8553f, [0, 0.35, 0.05], { outline: false }); g.scale.setScalar(1.5); }
    g.visible = false; scene.add(g); return g;
  };
  const llaves = [llave(false), llave(true)];
  function cofre(i, x, z, grande) {
    const g = new THREE.Group(), s = grande ? 1.45 : 1, [wx, wz, y] = L(i, x, z); g.position.set(wx, y, wz); g.scale.setScalar(s); pisos[i].g.add(g);
    part(g, new THREE.BoxGeometry(1.0, 0.6, 0.7), grande ? 0x5a3a8a : 0x9a6a3a, [0, 0.3, 0]);
    const tapa = new THREE.Group(); tapa.position.set(0, 0.6, -0.35); g.add(tapa);
    part(tapa, new THREE.CylinderGeometry(0.35, 0.35, 1.0, 16, 1, false, 0, Math.PI), grande ? 0x6a4a9a : 0xa8773f, [0, 0, 0.35], { r: [0, 0, Math.PI / 2] });
    part(g, new THREE.BoxGeometry(1.04, 0.1, 0.74), 0xffd24a, [0, 0.58, 0], { outline: false });
    part(g, new THREE.BoxGeometry(0.16, 0.2, 0.06), 0xffd24a, [0, 0.5, 0.37], { outline: false });
    return { g, tapa, x: wx, z: wz, abierto: false, grande };
  }
  // --- piso 1: borrones dormidos que despiertan al entrar
  const malos = [[-5, -1, "comun"], [5, -1, "tinta"], [0, -4, "saltarin"], [-3.5, -5.5, "coraza"]].map(([x, z, clase]) => {
    borron(tx + x, tz + z, 1.0); const b = borrones[borrones.length - 1]; prepararBorron(b, clase); b.final = true; b.dormido = true; b.g.visible = false; b.torre = true; return b;
  });
  const cofre1 = cofre(0, 0, -1, false); cofre1.g.visible = false;
  // --- piso 2: baldosas con letras en ronda y la palabra a leer arriba del portal
  const PALABRAS = ["SOL", "LUNA"], LETRAS = ["S", "U", "O", "N", "L", "A", "M", "P"];
  const baldosas = LETRAS.map((l, k) => {
    const a = k / LETRAS.length * Math.PI * 2 + 0.4, x = Math.sin(a) * 4.6, z = Math.cos(a) * 4.6 + 0.4, [wx, wz, y] = L(1, x, z);
    const c = document.createElement("canvas"); c.width = c.height = 128; const cx = c.getContext("2d");
    cx.fillStyle = "#fff6dc"; cx.beginPath(); cx.arc(64, 64, 60, 0, 7); cx.fill(); cx.strokeStyle = "#4a9fe0"; cx.lineWidth = 8; cx.stroke();
    cx.fillStyle = "#2a3a8a"; cx.font = "900 78px 'Trebuchet MS', sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(l, 64, 70);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.85, 32), new THREE.MeshBasicMaterial({ map: t, color: 0xffffff }));
    m.rotation.x = -Math.PI / 2; m.position.set(wx, y + 0.04, wz); pisos[1].g.add(m); return { l, x: wx, z: wz, m };
  });
  const cartelC = document.createElement("canvas"); cartelC.width = 512; cartelC.height = 160; const cartelT = new THREE.CanvasTexture(cartelC); cartelT.colorSpace = THREE.SRGBColorSpace; cartelT.userData.viva = true;
  const cartel3d = new THREE.Sprite(new THREE.SpriteMaterial({ map: cartelT, depthTest: false })); cartel3d.scale.set(3.2, .96, 1); cartel3d.renderOrder = 4;
  { const [wx, wz, y] = L(1, 0, -7.6); cartel3d.position.set(wx, y + 3.36, wz + .42); pisos[1].g.add(cartel3d); }
  function pintarPalabra() {
    const x = cartelC.getContext("2d"), w = PALABRAS[Math.min(est.palabra, PALABRAS.length - 1)];
    x.clearRect(0, 0, 512, 160); x.fillStyle = "rgba(60,30,10,.85)"; x.beginPath(); x.roundRect(6, 6, 500, 148, 30); x.fill(); x.strokeStyle = "#ffd24a"; x.lineWidth = 6; x.stroke();
    x.font = "900 96px 'Trebuchet MS', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
    const paso = 500 / (w.length + 1);
    [...w].forEach((l, k) => { x.fillStyle = hecho(1) || est.palabra > PALABRAS.indexOf(w) || k < est.letra ? "#8dff7a" : "#fff6dc"; x.fillText(l, 6 + paso * (k + 1), 86); });
    cartelT.needsUpdate = true;
  }
  // --- piso 3: dos botones en el piso, la jaula con el cofre grande en el medio
  const botones = [-5.2, 5.2].map((x) => { const [wx, wz, y] = L(2, x, 1.5); const m = part(pisos[2].g, new THREE.CylinderGeometry(0.95, 1.05, 0.22, 28), 0xe8553f, [wx, y + 0.11, wz]); return { x: wx, z: wz, y, m, apretado: false }; });
  const cofre3 = cofre(2, 0, -2, true);
  const jaula = new THREE.Group(); { const [wx, wz, y] = L(2, 0, -2); jaula.position.set(wx, y, wz); pisos[2].g.add(jaula);
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; part(jaula, new THREE.CylinderGeometry(0.07, 0.07, 2.4, 6), 0x7a7f8f, [Math.cos(a) * 1.5, 1.2, Math.sin(a) * 1.5], { outline: false }); }
    part(jaula, new THREE.TorusGeometry(1.5, 0.1, 6, 32), 0x7a7f8f, [0, 2.4, 0], { r: [Math.PI / 2, 0, 0] }); }

  // --- entrar, cambiar de piso, salir
  async function entrar(i) {
    if(i>=3)return salir();
    if (est.entrando) return; est.entrando = true; pausa = true; fundido.style.opacity = 1; sonido.magia();
    await esperar(700);
    est.dentro = true; est.piso = i; est.subida=false; if (muro) muro.r = 0;
    soltarControles();vista(i);prepararPiso(i);
    P.enTorre=true;delete P.escaleraTorre;guardar();
    if(i!==0||hecho(0)||P.llaveChica)for(const b of malos){b.dormido=true;b.g.visible=false}
    cam.pitch=i===1 ? .77 : .38;CAMS.ok=false;
    const y = pisos[i].y; J.x = tx; J.z = tz + 8; J.alto = 0; J.vy = 0; J.rumbo = Math.PI; J.ex = J.ez = J.rueda = J.giro = J.ataque = 0;
    PK.x = tx + 1.2; PK.z = tz + 9; PL.x = tx - 1.2; PL.z = tz + 9; PK.tarea = PL.tarea = null;
    cam.yaw = J.rumbo + Math.PI; cam.libre = 0; camera.position.set(J.x, y + 3.5, J.z + 6);
    await esperar(200); fundido.style.opacity = 0; pausa = false; est.entrando = false;
    elRotulo.style.top="78vh";rotulo(["1 · Patio de los relojes", "2 · Terraza de las palabras", "3 · Campanario de Kira"][i]); setTimeout(() => {rotulo("");elRotulo.style.top=""}, 2100);
    decir(i===0&&!P.llaveChica?"Los borrones esconden el cofre. ¡Vamos, equipo!":
      i===1&&!hecho(1)?"Pisá las letras en orden. El aro amarillo marca la que sigue.":
      i===2&&!est.jaulaArriba?"Pisá un botón rojo y llamá a Kira para que pise el otro.":objetivo());
    elKira.classList.toggle("titila",i===2&&!est.jaulaArriba);
    pintarEstrellas();
  }
  function prepararPiso(i) {
    const p = pisos[i], abierta = hecho(i); p.abierta = abierta; p.reja.position.y = abierta ? -3.4 : 0; p.luz.material.color.setHex(abierta ? 0x9be3ff : 0x3a2a5a);
    if (i === 0) {
      if (!hecho(0) && !(P.torreCofres || []).includes(0)) for (const b of malos) { despertar(b); b.alerta = false; }
      cofre1.g.visible = (P.torreCofres || []).includes(0) || malos.every((b) => b.muere === -1); cofre1.tapa.rotation.x = (P.torreCofres || []).includes(0) ? -1.9 : 0; cofre1.abierto = (P.torreCofres || []).includes(0);
    }
    if (i === 1) { est.palabra = hecho(1) ? 2 : P.torreSol?1:0; est.letra = 0; est.sobre = null; baldosas.forEach((b) => b.m.material.color.setHex(0xffffff)); pintarPalabra(); }
    if (i === 2) {
      const ab = (P.torreCofres || []).includes(2); est.jaulaArriba=!!(hecho(2)||ab||P.torreKira); jaula.position.y = est.jaulaArriba ? pisos[2].y + 3 : pisos[2].y; cofre3.abierto = ab; cofre3.tapa.rotation.x = ab ? -1.9 : 0;
    }
  }
  async function salir() {
    est.entrando = true; pausa = true; fundido.style.opacity = 1; sonido.timbre();
    await esperar(800);
    guia.visible=false;est.dentro = false; est.subida=false;PK.tarea=PL.tarea=null;vista(-1);P.enTorre=false;delete P.escaleraTorre;delete P.portalListo;cam.pitch=.26;CAMS.ok=false;if (muro) muro.r = 14; pisos.forEach((p) => (p.g.visible = false)); elKira.classList.remove("titila");
    P.torre = true; guardar();
    J.x = PUERTA[0] + u[0] * 3; J.z = PUERTA[1] + u[1] * 3; J.alto = 0; J.rumbo = Math.atan2(-u[0], -u[1]); PK.x = J.x + 1; PK.z = J.z + 1; PL.x = J.x - 1; PL.z = J.z + 1;
    cam.yaw = J.rumbo + Math.PI; camera.position.set(J.x + u[0] * 6, 6, J.z + u[1] * 6);
    await esperar(200); fundido.style.opacity = 0; pausa = false; est.entrando = false;
    decir("¡Abriste todas las puertas de la torre! Arriba suena algo...");
  }
  // agarrar un objeto, como en las aventuras clasicas: Santino lo levanta arriba de la cabeza
  async function levantar(m, texto) {
    pausa = true; m.visible = true; gesticular("festejo", 1.8); sonido.fiesta(); decir(texto);
    const t0 = performance.now(); await tw(1.8, () => { m.position.set(J.x, suelo(J.x, J.z) + 2.4, J.z); m.rotation.y = (performance.now() - t0) / 300; });
    FX.brillo(J.x, suelo(J.x, J.z) + 2.4, J.z); m.visible = false; pausa = false;
  }
  async function abrirCofre(c, i) {
    pausa=true;c.abierto=true;
    if(!P.torreCofres.includes(i))P.torreCofres.push(i);
    if(c.grande)P.llaveGrande=true;else P.llaveChica=true;
    guardar();pintarEstrellas(); sonido.estrella(); SENTIR.cofre(c.x, suelo(J.x, J.z) + 0.5, c.z, c.grande); await manosAlCofre(c.x, c.z);
    await tw(0.5, (k) => (c.tapa.rotation.x = -1.9 * suave(k)));
    if (c.grande) { await levantar(llaves[1], "💭 ¡La LLAVE GRANDE! Esta abre la puerta dorada."); }
    else { await levantar(llaves[0], "💭 ¡Una llave! Seguro abre la reja del portal."); }
  }
  async function abrirReja(i) {
    const p = pisos[i]; p.abierta = true; sonido.magia(); FX.sacudir(0.15);
    if (i === 0) P.llaveChica = false; if (i === 2) P.llaveGrande = false;
    P.torrePiso = Math.max(P.torrePiso || 0, i + 1); P.portalListo=i;guardar(); pintarEstrellas();
    await tw(1.0, (k) => (p.reja.position.y = -3.4 * suave(k))); p.luz.material.color.setHex(0x9be3ff);
    if(est.subida||est.piso!==i||est.entrando)return;
    decir(i === 2 ? "¡Se abrió la puerta dorada! Entrá al portal." : "¡Se abrió la reja! Entrá al portal para subir.");
  }
  // Kira pisa el boton que esta libre
  function kira() {
    if (!est.dentro || est.piso !== 2 || hecho(2) || est.jaulaArriba) return false;
    const libre = botones.reduce((m, b) => (Math.hypot(b.x - J.x, b.z - J.z) > Math.hypot(m.x - J.x, m.z - J.z) ? b : m));
    sonido.guau(); PK.gesto = 0.6; mandar(PK, [[libre.x, libre.z]], () => { if (PK.tarea) { PK.tarea.espera = 9; PK.tarea.sinCavar = true; } });
    decir("💭 ¡Dale, Kira! ¡Pisá el botón!"); elKira.classList.remove("titila"); return true;
  }
  const objetivo = () => {
    if (!est.dentro) return P.campana && !P.torre && !P.final ? "🏰 Entrá a la Torre del Timbre" : null;
    if(est.subida)return "🔔 Saltá a la campana "+Math.min(3,est.paso+1)+" de 3";
    const i = est.piso;
    if (i === 0) return hecho(0) ? "🏰 Entrá al portal" : P.llaveChica ? "🔑 Abrí la reja con la llave" : malos.every((b) => b.muere === -1) ? "📦 Abrí el cofre" : `⚔️ Piso 1 · Borrones ${malos.filter(b=>b.muere===-1).length}/4`;
    if (i === 1) return hecho(1) ? "🏰 Entrá al portal" : `🔤 Piso 2 · ${PALABRAS[est.palabra]} · Pisá ${PALABRAS[est.palabra][est.letra]}`;
    return hecho(2) ? "🏰 Entrá al portal dorado" : P.llaveGrande ? "🗝️ Abrí la puerta dorada" : est.jaulaArriba ? "📦 Abrí el cofre grande" : botones.some(q=>q.apretado)?"🐕 Llamá a Kira":"🐕 Piso 3 · Pisá un botón";
  };
  // --- cada frame
  function tick(dt, t) {
    if (!est.dentro || est.entrando) return;
    if(est.subida)return;
    const i = est.piso, p = pisos[i], y = p.y;
    if(est.obj!==objetivo()){est.obj=objetivo();pintarEstrellas()}
    // no se sale del piso (ni Santino, ni las perras, ni los borrones)
    const encerrar = (o, r) => { const dx = o.x - tx, dz = o.z - tz, d = Math.hypot(dx, dz); if (d > r) { o.x = tx + dx / d * r; o.z = tz + dz / d * r; } };
    encerrar(J, R - 1.4); encerrar(PK, R - 1.4); encerrar(PL, R - 1.4); if (i === 0) for (const b of malos) if (b.muere !== -1) encerrar(b, R - 1.8);
    // la reja cerrada no deja pasar al portal
    // El portal es macizo: no se pasa por detrás, donde el decorado tapa a Santino.
    {
      const px = J.x - tx, pz = J.z - tz, fondo = p.abierta ? -8.7 : -5.9, ancho = 3;
      if (pz < fondo && Math.abs(px) < ancho) {
        if (ancho - Math.abs(px) < fondo - pz) J.x = tx + Math.sign(px || 1) * ancho; else J.z = tz + fondo;
      }
    }
    p.luz.material.opacity = p.abierta ? 0.6 + Math.sin(t * 4) * 0.25 : 0.9;
    if (p.abierta && Math.hypot(J.x - tx, J.z - (tz - 7.6)) < 1.4 && !pausa) { if(i<2)subir(i);else salir(); return; }
    if (pausa) return;
    if (i === 0) {
      if (!cofre1.g.visible && malos.every((b) => b.muere === -1)) { cofre1.g.visible = true; sonido.estrella(); FX.brillo(cofre1.x, y + 1, cofre1.z); FX.anillo(cofre1.x, y + 0.1, cofre1.z, 0xffe14a, 2.4, 0.5); decir("💭 ¡Apareció un cofre!"); pintarEstrellas(); }
      if (cofre1.g.visible && !cofre1.abierto && Math.hypot(J.x - cofre1.x, J.z - cofre1.z) < 1.6) { abrirCofre(cofre1, 0); return; }
      if (!p.abierta && P.llaveChica && Math.hypot(J.x - tx, J.z - (tz - 6.6)) < 2.4) abrirReja(0);
    }
    if (i === 1 && !hecho(1)) {
      const b = baldosas.find((q) => Math.hypot(J.x - q.x, J.z - q.z) < 0.85);
      // Si sigue sobre la última letra de SOL, esa misma L inicia LUNA.
      if(b&&b===est.sobre&&b.l==="L"&&est.palabra===1&&est.letra===0&&t>=est.reutilizarL){
        est.sobre=null;
      }
      if (b && b !== est.sobre) {
        const w = PALABRAS[est.palabra], falta = w[est.letra];
        if (b.l === falta) {
          b.m.material.color.setHex(0x8dff7a); voz(b.l, 1.1, 1.2); sonido.estrella(); FX.anillo(b.x, y + 0.1, b.z, 0x8dff7a, 1.2, 0.3); est.letra++;
          if (est.letra >= w.length) {
            voz(w, 1.1, 0.9); FX.brillo(J.x, y + 1.5, J.z); sonido.fiesta(); est.palabra++; est.letra = 0; if(est.palabra===1){est.reutilizarL=t+.93;P.torreSol=true;guardar()}
            baldosas.forEach(q=>q.m.material.color.setHex(0xffffff));
            if (est.palabra >= PALABRAS.length) { decir("¡SOL y LUNA! ¡Ya leés palabras!"); abrirReja(1); }
            else decir("¡Leíste SOL! La L también sirve para LUNA.");
            pintarEstrellas();
          }
          pintarPalabra();
        } else { bip(260, 0.15, "square", 0.07); decir(`Esa es la ${b.l}. Buscá la ${falta}.`); }
      }
      est.sobre = b || null;
    }
    if (i === 2) {
      const pisa = (q) => [J, PK].some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 1.05);
      botones.forEach((q) => { const ap = pisa(q); if (ap !== q.apretado) { q.apretado = ap; if (ap) bip(700, 0.08, "square", 0.06); } q.m.position.y = q.y + (ap ? 0.03 : 0.11); q.m.material.color.setHex(ap ? 0x8dff7a : 0xe8553f); });
      if (!est.jaulaArriba && !hecho(2) && !(P.torreCofres || []).includes(2) && botones.every((q) => q.apretado)) {
        est.jaulaArriba = true;P.torreKira=true;guardar();elKira.classList.remove("titila"); sonido.magia(); FX.sacudir(0.15); tw(1.2, (k) => (jaula.position.y = y + 3 * suave(k)));
        decir("💭 ¡Los dos botones! ¡Se levantó la jaula!"); pintarEstrellas();
      }
      if (!botones.every((q) => q.apretado) && botones.some((q) => q.apretado) && !PK.tarea && t > est.kiraAviso && !est.jaulaArriba) { est.kiraAviso = t + 8; decir("¡Ahora tocá el botón de Kira para que pise el otro!"); elKira.classList.add("titila"); }
      if ((est.jaulaArriba || (P.torreCofres || []).includes(2)) && !cofre3.abierto && Math.hypot(J.x - cofre3.x, J.z - cofre3.z) < 2.0) { abrirCofre(cofre3, 2); return; }
      if (!p.abierta && P.llaveGrande && Math.hypot(J.x - tx, J.z - (tz - 6.6)) < 2.4) abrirReja(2);
    }
  }
  const cercaPuerta = () => Math.hypot(J.x - PUERTA[0], J.z - PUERTA[1]) < 2.6;
  function retomar(){
    if(!P.enTorre||P.torre||P.final||!llavesTorre())return false;
    if(P.torrePiso>=1&&P.torrePiso<=2&&[0,1,2].includes(P.escaleraTorre))subir(P.torrePiso-1,P.escaleraTorre);
    else entrar(P.portalListo===P.torrePiso-1&&P.torrePiso>0?P.portalListo:P.torrePiso);
    return true;
  }
  const api = {repicar(){est.repique=2.1},tick, retomar,vista,camara,animarRelojes,mapa,saltar,moverSalto,get subida(){return est.subida},
    destino(){const d=destinoSala();return d?[d.x,d.z]:null}, entrar, salir, kira, objetivo, cercaPuerta, pisos, malos, baldosas, botones, PUERTA, candados, get dentro() { return est.dentro; }, get piso() { return est.piso; },
    get palabra() { return hecho(1) ? "" : PALABRAS[Math.min(est.palabra, PALABRAS.length - 1)]; } };
  window.__DUN = api; return api;
})();

