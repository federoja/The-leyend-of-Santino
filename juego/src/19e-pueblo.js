// Pueblo del Guardapolvo. La red de calles es común al plano, las huellas y las pruebas.
const PUEBLO=await (async()=>{
  const [cx,cz]=PC,Y=TIERRAS[0].alto,raiz=new THREE.Group(),az=mulberry32(417);
  raiz.position.set(cx,Y,cz);scene.add(raiz);
  const mapa=[
    [[46,2],[38,1],[31,1],[22,0],[11,0]], [[-37,0],[-29,0],[-11,0]],
    [[-29,-21],[-11,-21],[0,-21],[11,-21],[22,-21],[36,-21]],
    [[-32,20],[-11,20],[0,20],[11,20],[22,20],[28,20]],
    [[-29,0],[-29,10],[-29,20]], [[-11,-21],[-11,0],[-11,20]],
    [[11,-21],[11,0],[11,20]], [[22,-21],[22,0],[22,20]],
    [[0,-21],[0,-11]],[[0,11],[0,20]],
    [[-11,0],[-7.78,-7.78],[0,-11],[7.78,-7.78],[11,0]],
    [[-11,0],[-7.78,7.78],[0,11],[7.78,7.78],[11,0]],
    [[0,20],[-3,24],[-3,26]]
  ];
  mapa[3].splice(1,0,[-29,20]);
  const calles=mapa.map(tramo=>tramo.map(([x,z])=>[cx+x,cz+z]));
  const piezas=piezasDe("pueblo.glb",cx,cz,212);
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x201529});
  acabado(mat);
  function pieza(id,x,z,giro=0,h=0){
    const geo=piezas?.getObjectByName(id)?.geometry;
    if(!geo)return;
    const m=new THREE.Mesh(geo,mat);raiz.add(m);m.position.set(x,h,z);m.rotation.y=giro;
    m.castShadow=m.receiveShadow=true;return m;
  }
  function col(x,z,r){colisiones.push({x:cx+x,z:cz+z,r,tipo:"villa"})}
  function cartel(o,txt,w,h,y,z){
    if(!o)return;
    const l=document.createElement("canvas");l.width=512;l.height=112;
    const g=l.getContext("2d");g.textAlign="center";g.textBaseline="middle";
    g.font="900 84px Trebuchet MS,Arial";g.fillStyle="#fff9d5";g.fillText(txt.toUpperCase(),256,62,484);
    const t=new THREE.CanvasTexture(l);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));
    m.position.set(0,y,z);o.add(m);
  }
  const locales=[["panaderia","Panadería",11,-29,0,"#d54270"],["libreria","Librería",-29,-8,0,"#266ab3"],["jugueteria","Juguetería",22,28,Math.PI,"#efac25"]];
  for(const [id,txt,x,z,a] of locales){
    const m=pieza(id,x,z,a);
    cartel(m,txt,6.83,1.49,5.85,3.939);
    if(m)for(const u of [-3.7,0,3.7])col(x+u,z,3.67);
  }
  const escuela=pieza("primaria",-3,34,Math.PI);
  cartel(escuela,"Primaria",7.32,1.65,7.13,5.589);
  if(escuela)for(let x=-9;x<=9;x+=3)col(x-3,x===0?33:34,4.93);
  const reloj=[];
  if(escuela)for(const [l,w,color] of [[1.17,.12,0xad3542],[.93,.18,0x193455]]){
    const geo=new THREE.BoxGeometry(w,l,.13);geo.translate(0,l*.44,0);
    const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color}));m.position.set(0,10.47,6.21+.15*reloj.length);escuela.add(m);reloj.push(m);
  }
  const casas=[[-7,-29,0],[-20,-30,.15],[-31,-29,.13],[28,-12,-1.46],[36,-12,-.4],[31,-30,-.31],
    [-38,10,1.47],[-20,8,.21],[-21,29,3.31],[33,13,-1.66],[35,23,-1.93]];
  
  for(const [i,[x,z,a]] of casas.entries())if(pieza("casa"+i%4,x,z,a)){
    for(const u of [-1.71,1.71])col(x+u*Math.cos(a),z-u*Math.sin(a),3.1);
  }
  const fuente=pieza("fuente",0,0),sol=pieza("sol",0,0,.94,5.34);
  if(fuente)col(0,0,4.14);
  function lote(id,puntos,sombra=true){
    const geo=piezas?.getObjectByName(id)?.geometry;if(!geo)return;
    const m=new THREE.InstancedMesh(geo,mat,puntos.length);m.receiveShadow=true;m.castShadow=sombra;
    const aux=new THREE.Object3D();
    puntos.forEach(([x,z,a,s=1],i)=>{aux.position.set(x,0,z);aux.rotation.y=a;aux.scale.setScalar(s);aux.updateMatrix();m.setMatrixAt(i,aux.matrix)});
    raiz.add(m);return m;
  }
  const bancos=[],faroles=[],arboles=[];
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2+Math.PI/4;
    const x=Math.sin(a),z=Math.cos(a);
    bancos.push([x*7.39,z*7.39,a+Math.PI]);col(x*7.39,z*7.39,.96);
    arboles.push([x*18.86,z*18.86,a,1.08]);
    for(const b of [a-.2,a+.2])faroles.push([Math.sin(b)*14.37,Math.cos(b)*14.37,b]);
  }
  for(const [x,z] of [[38,-4],[39,6],[-38,-19],[21,-32],[39,-23],[-22,-16],[-19,15],[-27,35],[18,-7],[17,14],[29,33],[-33,27],[-38,-9],[14,34],[-14,-37],[4,-36],[-39,1]]){
    arboles.push([x,z,az()*6,.75+az()*.61]);
  }
  for(const [x,z,s] of [[31,5,0],[27,-4,0],[15,-18,1],[-24,3,0],[-24,-4,2],[18,24,0],[-8,24,0],[5,24,0]])faroles.push([x,z,s]);
  for(const [x,z] of arboles)col(x,z,.55);
  for(const [x,z] of faroles)col(x,z,.19);
  plantarArboleda(raiz,arboles.map(([x,z,a,s])=>[x,0,z,a,s*6.55]),4);
  lote("banco",bancos);lote("farol",faroles);
  // Una textura para veredas, baldosas, rosetón de la plaza y cruces peatonales.
  const c=document.createElement("canvas");c.width=c.height=LIVIANO?1536:2048;
  const g=c.getContext("2d");g.translate(c.width/2,c.height/2);g.scale(c.width/96,c.height/96);
  function punto(x,z,r,color){g.fillStyle=color;g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill()}
  function pintar(ps,w,color){
    const curva=new THREE.CatmullRomCurve3(ps.map(([x,z])=>new THREE.Vector3(x,0,z)));
    g.lineJoin=g.lineCap="round";g.beginPath();for(const p of curva.getSpacedPoints(96))g.lineTo(p.x,p.z);
    g.lineWidth=w;g.strokeStyle=color;g.stroke();
  }
  for(const [x,z,a] of casas){
    g.save();g.translate(x,z);g.rotate(-a);g.fillStyle="#dfb483";g.fillRect(-4.85,-3.67,9.7,8.74);g.restore();
  }
  for(const [x,z] of arboles){
    punto(x,z,3.47,"#80b655");punto(x,z,2.6,"#6ea349");
    for(let k=0;k<41;k++){const a=az()*6.28,r=az()*3.44;punto(x+r*Math.sin(a),z+r*Math.cos(a),.085+az()*.12,k%2?"#d9acff":"#f8d5f8")}
  }
  for(const [w,col] of [[6.08,"#ce9e73"],[5.67,"#ffe5ac"],[4.69,"#b88572"],[4.38,"#dca581"]])for(const ps of mapa)pintar(ps,w,col);
  for(const [r,col] of [[13.28,"#fff1c4"],[12.96,"#bf785e"],[12.62,"#ffc988"],[9.1,"#fff2ce"],[8.82,"#dc9369"],[8.56,"#f4c97f"],[6.27,"#f9e8b5"]])punto(0,0,r,col);
  for(let i=0;i<36;i++){
    g.save();g.rotate(Math.PI*i/18);
    g.fillStyle=i%2?"#2c9597":"#d76945";g.beginPath();g.moveTo(-.47,4.2);g.lineTo(0,6.17);g.lineTo(.47,4.2);g.fill();
    g.translate(0,11.24);g.rotate(Math.PI/4);g.fillStyle="#ffedbb";g.fillRect(-.39,-.39,.78,.78);g.restore();
  }
  for(let i=0;i<3700;i++){
    g.fillStyle=i%2?"#fdedac33":"#88372718";g.globalCompositeOperation="source-atop";g.fillRect(az()*88-44,az()*82-41,.36,.22);
  }
  g.globalCompositeOperation="source-over";
  for(const [x,z,a] of [[16,0,0],[-16,0,0],[0,16,1.571],[0,-16,1.571],[35,1,0]]){
    g.save();g.translate(x,z);g.rotate(a);g.fillStyle="#ffefd1";
    for(let j=-3;j<=3;j++)g.fillRect(-.84,j*.57-.16,1.68,.32);g.restore();
  }
  for(const [i,[x,z]] of [[11,-21],[-29,0],[22,20]].entries()){
    const color=locales[i][5];punto(x,z,2.22,color);punto(x,z,2,"#fff6da");punto(x,z,1.79,color);
    for(let j=0;j<12;j++)punto(x+1.43*Math.cos(j*Math.PI/6),z+1.43*Math.sin(j*Math.PI/6),.118,"#ffe698");
  }
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const piso=new THREE.Mesh(new THREE.PlaneGeometry(96,96),new THREE.MeshLambertMaterial({map:tex,alphaTest:.38}));
  acabado(piso.material,"calle");
  piso.rotation.x=-Math.PI/2;piso.position.y=.033;piso.receiveShadow=true;raiz.add(piso);

  // El tren recorre dos rectas y dos curvas de radio constante. Los vagones conservan su distancia.
  const R=11,D=51,mitad=D+Math.PI*R,L=mitad*2;
  function via(s){
    const f=(s%L+L)%L,k=f<mitad?1:-1,q=f%mitad,b=Math.max(0,q-D)/R;
    return [k*(Math.min(q,D)-D/2+R*Math.sin(b)),-54.5+k*R*Math.cos(b),b+(k<0?Math.PI:0)];
  }
  const n=112,alto=5.87;
  function vigas(ancho,h,d,color,puntos){
    const m=new THREE.InstancedMesh(new THREE.BoxGeometry(ancho,h,d),new THREE.MeshLambertMaterial({color}),puntos.length);
    const o=new THREE.Object3D();
    puntos.forEach(([x,y,z,a],i)=>{o.position.set(x,y,z);o.rotation.y=a;o.updateMatrix();m.setMatrixAt(i,o.matrix)});
    raiz.add(m);m.receiveShadow=true;
  }
  const base=[],rieles=[],viga=[],pilares=[];
  for(let j=0;j<n;j++){
    const [x,z,a]=via(j*L/n);
    base.push([x,alto-.76,z,a]);
    for(const s of [-1,1]){
      rieles.push([x+Math.sin(a)*s,alto-.05,z+Math.cos(a)*s,a]);
      viga.push([x+Math.sin(a)*s*1.98,alto-.67,z+Math.cos(a)*s*1.98,a]);
    }
    if(j%7===0){
      pilares.push([x,alto-8.43,z,a]);col(x,z,1.47);
    }
  }
  vigas(2.04,1.17,4.03,0xbc7552,base);vigas(1.81,.25,.16,0x4a3840,rieles);
  vigas(2.01,.34,.28,0xffcf77,viga);vigas(2.2,14.8,2.84,0x95584b,pilares);
  const tren=["locomotora","vagon0","vagon1","vagon2"].map(id=>pieza(id,0,0));
  const nube=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshLambertMaterial({color:0xfffbdf}),9);
  nube.frustumCulled=false;raiz.add(nube);
  const agua=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({color:0x82edff}),104);
  agua.frustumCulled=false;raiz.add(agua);
  const aux=new THREE.Object3D(),quieto=matchMedia("(prefers-reduced-motion:reduce)");
  let proximaPista=0,anterior="";
  const paseoTren={pos:null};
  function tick(t,dt){
    if(jugando&&P.campana&&t>=proximaPista){
      proximaPista=t+.28;
      const actual=!P.llavePueblo&&Math.hypot(J.x-cx,J.z-cz)<67?pista():"";
      if(actual!==anterior){anterior=actual;pintarEstrellas();}
    }
    const dist=Math.hypot(camera.position.x-cx,camera.position.z-cz);
    raiz.visible=dist<222;agua.visible=dist<84&&!!fuente;nube.visible=!!tren[0];
    if(!raiz.visible)return;
    if(quieto.matches)t=0;
    const pos=paseoTren.pos??(t*5.48+14);
    tren.forEach((m,i)=>{
      if(!m)return;
      const [x,z,a]=via(pos-i*6.71);m.position.set(x,alto,z);m.rotation.y=a;
    });
    for(let i=0;i<9;i++){
      const f=(t*.45+i/9)%1,[x,z]=via(pos+2.05-f*12.18);
      aux.position.set(x+f*f*1.68,alto+5.23+5.41*f,z+.18*Math.sin(f*11));aux.scale.setScalar((.32+f*1.54)*(1-f**5));aux.updateMatrix();nube.setMatrixAt(i,aux.matrix);
    }
    nube.instanceMatrix.needsUpdate=true;
    if(!agua.visible)return;
    if(sol)sol.rotation.y=t*.51+1;
    for(const [i,m] of reloj.entries())m.rotation.z=-(i?.89+t*.013:5.09+t*.156);
    for(let i=0;i<104;i++){
      const f=(i%13/13+t*.92)%1,a=Math.floor(i/13)*Math.PI/4,r=1.83+1.64*f;
      aux.position.set(r*Math.cos(a),2.97+f*2.8-4.73*f*f,r*Math.sin(a));
      aux.scale.set(.087,.108+.17*f,.087);aux.updateMatrix();agua.setMatrixAt(i,aux.matrix);
    }
    agua.instanceMatrix.needsUpdate=true;
  }
  function pelota(i,x,z){
    const l=document.createElement("canvas");l.width=256;l.height=128;const g=l.getContext("2d");
    g.fillStyle=locales[i][5];g.fillRect(0,0,256,128);
    g.fillStyle="#fffae0";
    for(let j=0;j<8;j+=2)g.fillRect(32*j,0,12,128);
    for(let j=0;j<2;j++)g.fillRect(0,113*j,256,15);
    for(let j=0;j<4;j++){
      g.save();g.translate(38+64*j,64);g.beginPath();
      for(let k=0;k<10;k++){const r=k%2?9:21;g.lineTo(r*Math.sin(k*.62832),-r*.71*Math.cos(k*.62832))}g.fill();g.restore();
    }
    const t=new THREE.CanvasTexture(l);t.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.Mesh(new THREE.SphereGeometry(.56,24,16),new THREE.MeshLambertMaterial({map:t,emissive:0x20121a}));
    m.position.set(x,suelo(x,z)+.94,z);m.castShadow=true;scene.add(m);return m;
  }
  function pista(){
    const st=P.enc?.Juana;
    if(!st?.paso)return "Hablá con Juana en la entrada";
    if(st.tengo.length>=3)return "Llevale las tres pelotas a Juana";
    const restantes=locales.map((l,i)=>i).filter(i=>!st.tengo.includes(i));
    const puntos=[[11,-21],[-29,0],[22,20]];
    const cerca=i=>Math.hypot(J.x-cx-puntos[i][0],J.z-cz-puntos[i][1]);
    const proxima=restantes.sort((a,b)=>cerca(a)-cerca(b))[0];
    return st.tengo.length+"/3 · "+["Rosa en la panadería","Azul en la librería","Amarilla en la juguetería"][proxima];
  }
  // El plano se recorta de la misma textura de las calles y sigue a Santino.
  const plano=document.createElement("canvas");plano.width=plano.height=288;
  plano.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  plano.hidden=true;elMapa.prepend(plano);
  const ctx=plano.getContext("2d");
  // copia chica para el plano: la textura grande se comprime después de cargar (COMPACTAR, en 28)
  const calle=document.createElement("canvas");calle.width=calle.height=288;calle.getContext("2d").drawImage(c,0,0,288,288);
  let ultimo="";
  function minimapa(dst){
    const cerca=!enCueva&&Math.hypot(J.x-cx,J.z-cz)<49;
    plano.hidden=!cerca;
    if(!cerca)return false;
    const estado=P.enc?.Juana;
    const px=Math.round((J.x-cx)*3),pz=Math.round((J.z-cz)*3);
    const clave=[px,pz,estado?.paso,estado?.tengo.length,dst?.[0],P.campana].join("/");
    if(ultimo===clave)return true;
    ultimo=clave;
    ctx.setTransform(1,0,0,1,144-px,144-pz);
    ctx.clearRect(px-144,pz-144,288,288);
    ctx.drawImage(calle,-144,-144);
    ctx.fillStyle="#ae5946";
    for(const [x,z] of casas)ctx.fillRect(x*3-11,z*3-8,22,16);
    ctx.fillStyle="#933e39";ctx.fillRect(-40,91,62,23);
    function marca(x,z,r,color,borde){
      ctx.beginPath();ctx.arc(x*3,z*3,r,0,Math.PI*2);
      ctx.strokeStyle=borde;ctx.lineWidth=5;ctx.stroke();ctx.fillStyle=color;ctx.fill();
    }
    marca(0,0,14,"#4ecbe6","#147a93");marca(0,0,6,"#ffd340","#fff4be");
    for(const [i,[,,x,z,,color]] of locales.entries()){
      ctx.fillStyle=color;ctx.fillRect(x*3-14,z*3-8,28,16);
      if(estado?.paso===1&&!estado.tengo.includes(i)){
        const objetivo=dst?.[0]===cx+x;
        marca(x,z+(i===2?-8:8),objetivo?11:8,color,objetivo?"#fff8ce":"#47382c");
      }
    }
    if(P.campana&&!P.llavePueblo){
      marca(31,1,13,"#ffbe29","#723728");
      ctx.fillStyle="#572c27";ctx.font="900 22px Arial";ctx.textAlign="center";ctx.fillText("!",93,11);
    }
    return true;
  }
  return {tick,via,L,minimapa,paseoTren,calles,tren,escuela,fuente,pelota,pista,casas,locales};
})();

