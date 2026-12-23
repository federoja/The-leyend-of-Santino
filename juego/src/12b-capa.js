// ---------- la capa de la abuela: una capita bordó con borde dorado que flamea al correr, saltar y planear ----------
// Es una malla chica (dos capas con grosor, para que tenga contorno) que se recalcula en cada cuadro.
// Va colgada del pivote de Santino, a la altura del cuello y por la espalda (en el pivote, adelante es +Z).
const CAPA = (() => {
  const COL = 16, FIL = [0,.05,.1,.16,.24,.36,.48,.61,.74,.87,1];
  // Nace adentro de la bufanda, abrazada al cuello (RC, AC), se apoya en los hombros (R0, A0) y se abre hacia abajo (R1, A1).
  const CX = 0, CY = 0.735, CZ = -0.02, LARGO = 0.4, RC = 0.1, AC = 0.085, R0 = 0.155, A0 = 0.15, R1 = 0.215, A1 = 0.18, HOMBRO = 0.16, GROSOR = 0.012;
  const nF = FIL.length, porCapa = (COL + 1) * nF, pos = new Float32Array(porCapa * 2 * 3), col = new Float32Array(porCapa * 2 * 3);
  // El dibujo se estira y se pliega con la tela. El forro tiene otro color.
  const uv = new Float32Array(porCapa * 4);
  const tela = document.createElement("canvas"); tela.width = tela.height = 256;
  const ctx=tela.getContext("2d");
  function estrella(x,y,r,c) {
    ctx.beginPath();
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4, k=i%2===0?r:r*.35;
      ctx.lineTo(x+Math.sin(a)*k,y+Math.cos(a)*k);
    }
    ctx.closePath();ctx.fillStyle=c;ctx.fill();
  }
  // La de la abuela y las del kiosco (COSAS): tela, borde, pliegues y el dibujo del medio.
  const TELAS={
    "":{tela:["#8b2040","#d74048","#9e1e45"],borde:"#ffbc41",linea:"#ffdfa0",pliegue:"#52112b30"},
    verde:{tela:["#1f6b35","#3fae52","#1f7a3e"],borde:"#d9f27a",linea:"#f1ffc2",pliegue:"#0d3b1c30"},
    noche:{tela:["#1b2a6b","#3552c9","#23307f"],borde:"#9fd4ff",linea:"#dcefff",pliegue:"#0b123d30"},
    iris:{arco:["#ff4d5e","#ff9a35","#ffdf43","#55cc62","#42a8f5","#9a63e0"],borde:"#ffffff",linea:"#fff6dc",pliegue:"#4a1f5a22"},
  };
  function dibujar(id) {
    const T=TELAS[id]||TELAS[""];
    ctx.setTransform(1,0,0,1,0,0);
    if(T.arco)T.arco.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(0,i*43,256,44);});
    else{const g=ctx.createLinearGradient(0,0,0,256);g.addColorStop(0,T.tela[0]);g.addColorStop(.43,T.tela[1]);g.addColorStop(1,T.tela[2]);ctx.fillStyle=g;ctx.fillRect(0,0,256,256);}
    ctx.strokeStyle=T.borde;ctx.lineWidth=8;ctx.strokeRect(5,6,246,244);
    ctx.strokeStyle=T.linea;ctx.lineWidth=2;ctx.strokeRect(14,16,228,221);
    for (let j=0;j<8;j++) {
      const pl=ctx.createLinearGradient(j*32,0,j*32+32,0);
      pl.addColorStop(0,T.pliegue);pl.addColorStop(.5,"#ffffff12");pl.addColorStop(1,T.pliegue);
      ctx.fillStyle=pl;ctx.fillRect(j*32,0,32,256);
    }
    ctx.translate(128,143);ctx.scale(.56,1);
    if(id==="verde"){
      for(const a of [-.75,0,.75]){ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,46);ctx.quadraticCurveTo(-44,-14,0,-84);ctx.quadraticCurveTo(44,-14,0,46);ctx.fillStyle="#d9f27a";ctx.fill();ctx.strokeStyle="#1f6b35";ctx.lineWidth=4;ctx.stroke();ctx.beginPath();ctx.moveTo(0,40);ctx.lineTo(0,-56);ctx.stroke();ctx.restore();}
    }else if(id==="noche"){
      ctx.beginPath();ctx.arc(0,0,62,0,Math.PI*2);ctx.fillStyle="#ffdc6a";ctx.fill();ctx.beginPath();ctx.arc(28,-14,52,0,Math.PI*2);ctx.fillStyle="#2f49b5";ctx.fill();
      for(const [x,y,r] of [[104,-66,20],[-116,-46,16],[-128,62,20],[122,54,15],[44,-4,15],[4,88,14],[-52,-96,13]])estrella(x,y,r,"#fff6b8");
    }else{
      ctx.beginPath();ctx.arc(0,0,54,0,Math.PI*2);ctx.fillStyle=id==="iris"?"#ffffff":"#223858";ctx.fill();
      ctx.strokeStyle="#feb440";ctx.lineWidth=6;ctx.stroke();
      estrella(0,0,72,"#ffedaa");estrella(0,0,48,"#ffb634");estrella(0,0,21,"#3be3d4");
      for(let j of [-1,1]){estrella(j*115,12,20,"#ffdd77");estrella(j*154,-14,10,"#fff6d3");}
    }
  }
  dibujar("");
  const patron=new THREE.CanvasTexture(tela); patron.colorSpace=THREE.SRGBColorSpace; patron.anisotropy=2; patron.userData.viva=true; // se vuelve a pintar al cambiar de capa
  let pintada=""; const pintar=(id)=>{ if(id===pintada)return; pintada=id; dibujar(id); patron.needsUpdate=true; };
  const idx = (capa, f, c) => capa * porCapa + f * (COL + 1) + c;
  const caras = [];
  for (let f = 0; f < nF - 1; f++) for (let c = 0; c < COL; c++) {
    const a = idx(0, f, c), b = idx(0, f, c + 1), d = idx(0, f + 1, c), e = idx(0, f + 1, c + 1);
    caras.push(a, d, b, b, d, e); // afuera
    const A = idx(1, f, c), B = idx(1, f, c + 1), D = idx(1, f + 1, c), E = idx(1, f + 1, c + 1);
    caras.push(A, B, D, B, E, D); // adentro (al reves)
  }
  // los bordes que unen las dos capas: abajo, arriba y los costados
  const coser = (p, q, P2, Q2) => caras.push(p, P2, q, q, P2, Q2);
  for (let c = 0; c < COL; c++) { coser(idx(0, nF - 1, c), idx(0, nF - 1, c + 1), idx(1, nF - 1, c), idx(1, nF - 1, c + 1)); coser(idx(1, 0, c), idx(1, 0, c + 1), idx(0, 0, c), idx(0, 0, c + 1)); }
  for (let f = 0; f < nF - 1; f++) { coser(idx(1, f, 0), idx(1, f + 1, 0), idx(0, f, 0), idx(0, f + 1, 0)); coser(idx(0, f, COL), idx(0, f + 1, COL), idx(1, f, COL), idx(1, f + 1, COL)); }
  for (let capa = 0; capa < 2; capa++) for (let f = 0; f < nF; f++) for (let c = 0; c <= COL; c++) {
    const k=idx(capa,f,c);
    uv[2*k]=c/COL;uv[2*k+1]=1-FIL[f];
    col[3*k]=capa?.49:1;col[3*k+1]=capa?.34:1;col[3*k+2]=capa?.46:1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("uv",new THREE.BufferAttribute(uv,2));
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setIndex(caras);
  const malla = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ map: patron, vertexColors: true, gradientMap: gradSuave }));
  malla.castShadow = true; malla.frustumCulled = false; malla.add(new THREE.Mesh(geo, outlineMat(0.007)));
  malla.children[0].frustumCulled = false;
  santino.add(malla);
  // Va prendida al pecho: copia lo que el hueso se movió y giró desde la pose de reposo. Si no, al caminar o saltar
  // el cuerpo se inclina, la capa se queda atrás y parece que flota.
  const pecho = santino.getObjectByName("Spine02"), inv = new THREE.Matrix4(), ahora = new THREE.Matrix4(), reposo = new THREE.Matrix4();
  const medir = (m) => { santino.updateWorldMatrix(true, false); pecho.updateWorldMatrix(true, false); return m.multiplyMatrices(inv.copy(santino.matrixWorld).invert(), pecho.matrixWorld); };
  if (pecho) { medir(reposo).invert(); malla.matrixAutoUpdate = false; }
  function prender() { if (!pecho || !malla.visible) return; malla.matrix.multiplyMatrices(medir(ahora), reposo); malla.matrixWorldNeedsUpdate = true; const e = malla.matrix.elements; R.torso = Math.atan2(e[6], e[5]); }
  // el vuelo de la capa es un resorte: se levanta al correr, rebota al frenar y se abre al planear
  const R = { ang: 0.1, v: 0, torso: 0 };
  function armar(t, flamea) {
    for (let f = 0; f < nF; f++) {
      const u = FIL[f], h = smooth(0, HOMBRO, u), k2 = Math.max(0, (u - HOMBRO) / (1 - HOMBRO));
      const radio = RC + (R0 - RC) * h + (R1 - R0) * Math.pow(k2, 0.8), fondo = AC + (A0 - AC) * h + (A1 - A0) * k2, abre = 1.75 - 0.5 * h, cuadrado = 1 - 0.38 * h;
      const cuelga = Math.max(-0.35, R.ang - R.torso); // si el cuerpo se inclina hacia adelante, la tela sigue cayendo para abajo
      for (let c = 0; c <= COL; c++) {
        const fi = (c / COL - 0.5) * 2 * abre, cuad = (v) => Math.sign(v) * Math.pow(Math.abs(v), cuadrado), lado = cuad(Math.sin(fi)), atras = cuad(Math.cos(fi)); // redonda en el cuello, medio cuadrada en la espalda
        const ang = cuelga * Math.pow(k2, 0.7) + Math.sin(t * 11 - u * 4 + fi * 2) * 0.2 * flamea * k2;
        const baja = LARGO * u, x = CX + lado * radio, zBase = CZ - atras * fondo;
        const y = CY - baja * Math.cos(ang), z = zBase - baja * Math.sin(ang) * (0.35 + 0.65 * Math.max(0, atras));
        for (let capa = 0; capa < 2; capa++) {
          const g = capa ? -GROSOR : 0, k = idx(capa, f, c) * 3; // la capa de adentro queda un poquito mas cerca del cuerpo
          pos[k] = x - lado * g; pos[k + 1] = y; pos[k + 2] = z + atras * g;
        }
      }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }
  armar(0, 0);
  function tick(real, t, vel, aire) {
    malla.visible = (!!P.capa || !!(tienda.abierta && tienda.prueba?.capa)) && !window.__TRAJES?.sin("capa");
    if (!malla.visible) return;
    const rapido = Math.min(1, vel / 6.4);
    const quiere = 0.12 + rapido * 0.95 + (J.planea ? 1.15 : 0) + (aire > 0.5 && J.vy < 0 ? 0.45 : 0);
    const paso=Math.min(real,.05);
    R.v += ((quiere - R.ang) * 60 - R.v * 8) * paso; R.ang = Math.max(0, Math.min(1.5, R.ang + R.v * paso));
    prender(); armar(t, Math.min(1, rapido * 1.3 + (J.planea ? 1 : 0)));
  }
  return { tick, malla, pintar, prender };
})();
// ---------- el morral de mamá: cuelga cruzado, al costado, y se hamaca al andar ----------
const MORRAL = (() => {
  const { correa, morral } = retratosVivos.get("santino") || {}, base = morral?.quaternion.clone(), q = new THREE.Quaternion(), eje = new THREE.Vector3(0, 0, 1);
  const R = { ang: 0, v: 0, antes: 0 };
  const ver = () => { if (morral) morral.visible = correa.visible = !!P.mochila && cine.lugar !== "sala"; };
  if (morral) morral.visible = correa.visible = !!P.mochila; // cine todavía no existe acá
  CAPA.malla.visible = !!P.capa; // en la introducción no corre tick: sin esto se le veía la capa antes de ganarla
  function tick(real, t, vel) {
    ver(); if (!morral?.visible) return;
    const paso = Math.min(real, .05), empuje = (R.antes - vel) * .09; R.antes = vel; // se va para atrás al arrancar y para adelante al frenar
    R.v += (Math.sin(t * 11) * Math.min(1, vel / 6) * 9 - R.ang * 70 - R.v * 7) * paso + empuje; R.ang = Math.max(-.35, Math.min(.35, R.ang + R.v * paso));
    morral.quaternion.copy(base).multiply(q.setFromAxisAngle(eje, R.ang));
  }
  return { tick, ver, morral, correa };
})();
