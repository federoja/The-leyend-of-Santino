// Laguna de los Colores. Todas las alturas del paisaje son relativas al espejo de agua.
const LAGUNA=await (async()=>{
  const [X,Z]=LC, raiz=new THREE.Group(), az=mulberry32(186);
  raiz.position.set(X,AGUA,Z);scene.add(raiz);
  const modelos=piezasDe("laguna.glb",X,Z,215);
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x1c1520});
  const veta=acabado(mat.clone(),"madera");
  acabado(mat);
  function pieza(id,x,h,z,a=0,k=1,padre=raiz){
    const m=new THREE.Mesh(modelos.getObjectByName(id).geometry,id==="muelle"||id==="baul"||id==="tapa"?veta:mat);
    m.position.set(x,h,z);m.rotation.y=a;m.scale.setScalar(k);m.castShadow=m.receiveShadow=true;padre.add(m);return m;
  }
  function lote(id,datos){
    const m=new THREE.InstancedMesh(modelos.getObjectByName(id).geometry,mat,datos.length),o=new THREE.Object3D();
    datos.forEach(([x,y,z,a,s],i)=>{o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});
    m.castShadow=m.receiveShadow=true;raiz.add(m);return m;
  }
  function etiqueta(txt,w,h,color){
    const c=document.createElement("canvas");c.width=w>3?768:192;c.height=192;const g=c.getContext("2d");
    if(w<3){
      g.beginPath();g.arc(96,96,88,0,Math.PI*2);g.fillStyle=color;g.fill();g.lineWidth=10;g.strokeStyle="#fff6c6";g.stroke();
    }
    g.textAlign="center";g.textBaseline="middle";g.font="900 126px Trebuchet MS,Arial";g.fillStyle="#fffbd3";
    g.fillText(txt,c.width/2,103,c.width-28);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,alphaTest:.28,side:THREE.DoubleSide}));
    raiz.add(m);return m;
  }
  const aguaMat=new THREE.ShaderMaterial({
    uniforms:{tiempo:{value:0},ondas:{value:muestras("mancha")},espejo:{value:null}},
    vertexShader:"varying vec2 p;varying vec4 plano;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);plano=gl_Position;}",
    fragmentShader:`
    varying vec2 p; varying vec4 plano; uniform float tiempo; uniform sampler2D ondas,espejo;
    void main(){
      float t=tiempo,r=length(p);
      vec2 q=p+vec2(sin(p.y*.85+t),cos(p.x*.63+t*.81))*.33;
      float d=length(q);
      vec3 zona=.5+.5*cos(.21*d+.39*sin(q.x*.24+q.y*.3+t*.36)+vec3(2.8,4.7,5.7));
      vec3 agua=mix(vec3(.012,.32,.64),vec3(.033,.8,.71),.45+.36*sin(q.y*.35+q.x*.12+t*.23));
      agua=mix(agua,zona,.21);
      float orilla=max(smoothstep(25.,31.3,r),1.-smoothstep(5.,8.4,r));
      agua=mix(agua,vec3(.17,.86,.81),orilla*.74);
      float espuma=sin(d*5.-t*1.85+.6*sin(p.x+t));
      float chispa=sin(q.x*2.8+t)*cos(q.y*5.8-t)*sin(q.y*3.+q.x*.47+t*.6);
      float k=.67*smoothstep(.76,.96,chispa)+orilla*(.63*smoothstep(.79,.99,espuma)+.22);
      vec3 reflejo=texture2D(ondas,q.yx/9.+vec2(.017,-.032)*t).rgb;
      vec2 uv=.5+.5*plano.xy/plano.w;
      vec2 vibracion=vec2(sin(q.x*6.+t)+sin(q.y*9.-t),cos(q.x*4.+t*1.3));
      vec4 paisaje=texture2D(espejo,uv+vibracion*.004+(reflejo.rg-.5)*.018);
      agua=mix(agua,paisaje.rgb*vec3(.73,.85,.97),.48*paisaje.a);
      // Dos frentes de espuma cortados por las pequeñas olas de la orilla.
      float ola=abs(sin(3.3*d-t*1.4+reflejo.g*.67));
      k+=orilla*.76*(1.-smoothstep(.07,.29,ola))*smoothstep(.32,.64,reflejo.r);
      float salto=length((q-vec2(16.,18.))*vec2(1.,.93));
      k+=(1.-smoothstep(3.,6.,salto))*(.24+.65*reflejo.r);
      k+=reflejo.b*(.48+.23*sin(t+p.x))+.13*max(0.,reflejo.g-.5);
      gl_FragColor=vec4(mix(agua,vec3(.93,1.,1.),min(k,1.)),1.);
      #include <colorspace_fragment>
    }`
  });
  const agua=PASO2.agua=new THREE.Mesh(new THREE.CircleGeometry(33,100),aguaMat);
  agua.rotation.x=-Math.PI/2;raiz.add(agua);
  const color=c=>new THREE.MeshLambertMaterial({color:c});
  function disco(x,y,z,r,b,h,c){
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,b,h,60),color(c));m.position.set(x,y,z);m.receiveShadow=true;raiz.add(m);return m;
  }
  disco(0,-.23,0,5.32,6.14,1.36,0xf3bc71);disco(0,.466,0,5.23,5.34,.27,0xffe4a3);
  disco(1.54,.597,1.12,2.91,2.98,.046,0x8ece63);
  PISOS.push({x:X,z:Z,r:5.29,y:AGUA+.6,activo:()=>true});
  const faro=pieza("faro",2.42,.61,1.65,-1.74,.95);
  colisiones.push({x:X+2.42,z:Z+1.65,r:1.62});
  const entrada=pieza("entrada",-39,.88,0),muelle=pieza("muelle",-34.6,.2,0);
  const cartel=etiqueta("LAGUNA",5.63,1.2);cartel.position.set(-39.265,5.26,0);cartel.rotation.y=-Math.PI/2;
  for(const s of [-1,1])colisiones.push({x:X-39,z:Z+3.22*s,r:.24});
  PUENTES2.push({a:[X-38.55,Z],b:[X-30.64,Z],ya:AGUA+1.02,yb:AGUA+1.02,activo:()=>true});
  const baul=PASO2.cofre=pieza("baul",1.5,.62,-1,-Math.PI/2);
  const tapa=PASO2.tapa=pieza("tapa",0,.92,-.71,0,1,baul);
  if(P.cofreLaguna)tapa.rotation.x=-1.57;
  const tonos=[0xf24664,0xff9231,0xffd246,0x46bdab,0x9461ee];
  const hojas=[-27,-22.5,-18,-13.5,-9].map((x,i)=>{
    const z=[0,.63,-.48,.54,-.42][i],y=.25;
    const m=pieza("hoja",x,y,z,.19+i*.36);
    if(P.llaveLaguna)m.scale.y=.29;
    const numero=etiqueta(String(i+1),1.35,1.35,["#d32752","#d95b17","#ac7300","#057e84","#743bbc"][i]);
    numero.position.set(x,y+.052,z);numero.rotation.order="YXZ";numero.rotation.set(-Math.PI/2,-Math.PI/2,0);
    const p={x:X+x,z:Z+z,r:1.88,y:AGUA+y,activo:()=>true,m,numero};PISOS.push(p);return p;
  });
  const camino=new THREE.InstancedMesh(new THREE.BoxGeometry(.53,.15,3.44),color(0xffffff),49);
  const aux=new THREE.Object3D();
  for(let i=0;i<49;i++){
    aux.position.set(-4.74-.538*i,.53,0);aux.updateMatrix();camino.setMatrixAt(i,aux.matrix);
    camino.setColorAt(i,new THREE.Color(tonos[Math.min(4,Math.floor((48-i)/10))]).lerp(new THREE.Color(0xffffff),i%2?.25:.11));
  }
  camino.receiveShadow=true;raiz.add(camino);
  camino.computeBoundingSphere();
  camino.count=P.llaveLaguna?49:0;
  PUENTES2.push({a:[X-30.82,Z],b:[X-4.64,Z],ya:AGUA+.605,yb:AGUA+.605,activo:()=>!!P.llaveLaguna});
  const palmas=[],juncos=[];
  for(let j=0;j<46;j++){
    const a=j*2.4,r=33.1+az()*6.5,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(x<0&&Math.abs(z)<7||x>7&&z<-10)continue;
    if(palmas.some(([px,,pz])=>Math.hypot(x-px,z-pz)<5.68))continue;
    palmas.push([x,hT(X+x,Z+z)-AGUA-.31,z,az()*6,.78+az()*.64]);
    colisiones.push({x:X+x,z:Z+z,r:.7});
  }
  for(let j=0;j<66;j++){
    const a=j*2.4,r=30.35+az()*2.9,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(x<0&&Math.abs(z)<5)continue;
    juncos.push([x,Math.max(-.23,hT(X+x,Z+z)-AGUA-.09),z,az()*6,.69+az()*.75]);
  }
  juncos.push([3.35,.58,-2.48,.8,.85],[-.67,.58,3.99,2,.73],[1.17,.58,3.61,3,.89]);
  const palmeras=lote("palma",palmas);lote("junco",juncos);
  // Cascada. Tres cortinas curvadas y gotas sobre la espuma.
  const salto=new THREE.Group();salto.position.set(19,0,-21);salto.rotation.y=-.75;raiz.add(salto);
  const rocas=pieza("rocas",0,0,0,0,1,salto);
  // Reflejar sólo las siluetas principales. El mundo y el agua quedan fuera
  // de esta pasada pequeña y las copias reutilizan la geometría original.
  const espejo=new THREE.Scene(),invertido=new THREE.Group();
  invertido.position.set(X,AGUA,Z);invertido.scale.y=-1;espejo.add(invertido);
  const tinta=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  for(const o of [faro,muelle,palmeras,rocas]){
    const copia=o.clone(false);copia.material=tinta;copia.castShadow=false;
    if(o===rocas){salto.updateMatrix();copia.applyMatrix4(salto.matrix);}
    invertido.add(copia);
  }
  modelos.alLlegar(medir=>medir(espejo));
  let reflejos;
  function reflejar(vista){
    if(!raiz.visible||Math.hypot(vista.position.x-X,vista.position.z-Z)>105)return;
    if(!reflejos){
      reflejos=new THREE.WebGLRenderTarget(LIVIANO?192:384,LIVIANO?96:192);
      aguaMat.uniforms.espejo.value=reflejos.texture;
    }
    const destino=renderer.getRenderTarget(),alfa=renderer.getClearAlpha();
    try{
      renderer.setRenderTarget(reflejos);renderer.setClearAlpha(0);
      renderer.render(espejo,vista);
    }finally{renderer.setRenderTarget(destino);renderer.setClearAlpha(alfa);}
  }
  const chorros=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),color(0xd3ffff),50);salto.add(chorros);chorros.frustumCulled=false;
  const cintas=[];
  for(let i=0;i<12;i++){
    const geo=new THREE.PlaneGeometry(.88,1,1,18),pos=geo.attributes.position;
    for(let j=0;j<pos.count;j++){
      const f=.5-pos.getY(j);pos.setY(j,11.48-11.8*f*f);pos.setZ(j,.33+4.11*f);
    }
    geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:[0x5ae8f9,0xb1fffe,0x5cbdee,0x8beaf9][i%4],side:THREE.DoubleSide}));
    m.position.x=(i-5.5)*.836;salto.add(m);cintas.push(m);
  }
  const ondas=new THREE.InstancedMesh(new THREE.RingGeometry(.88,1,24),new THREE.MeshBasicMaterial({color:0xc9ffff,transparent:true,opacity:.65}),12);
  ondas.frustumCulled=false;raiz.add(ondas);
  const peces=Array.from({length:12},(_,i)=>{
    const cuerpo=pieza("pez"+i%3,0,0,0,0,.82+az()*.35);
    const cola=pieza("cola",-.69,0,0,0,1,cuerpo);
    return {cuerpo,cola};
  });
  const aro=new THREE.Mesh(new THREE.RingGeometry(1.91,2.04,56),new THREE.MeshBasicMaterial({color:0xfffaab,side:THREE.DoubleSide}));
  aro.rotation.x=-Math.PI/2;raiz.add(aro);
  const quieto=matchMedia("(prefers-reduced-motion:reduce)");
  function ambiente(t){
    const dist=Math.hypot(camera.position.x-X,camera.position.z-Z);
    raiz.visible=dist<200;if(!raiz.visible)return;
    if(quieto.matches)t=0;
    aguaMat.uniforms.tiempo.value=t;
    const cerca=dist<85;
    chorros.visible=ondas.visible=cerca;
    if(!cerca)return;
    for(const [i,m] of cintas.entries())m.position.z=.16*Math.sin(i*4+t*2);
    for(let i=0;i<50;i++){
      const f=(i*.377+t*(i<26?1.12:.74))%1;
      if(i<26){aux.position.set((i-12.5)*.42,.07+.21*Math.sin(f*6.283),4.44+Math.cos(i)*.4);aux.scale.set(.66,.52+.24*Math.cos(f*6.28),.82);}
      else{aux.position.set((i-38)*.42,11.51-11.47*f*f,.72+4.1*f);aux.scale.set(.088,.24+.6*f,.14);}
      aux.updateMatrix();chorros.setMatrixAt(i,aux.matrix);
    }
    chorros.instanceMatrix.needsUpdate=true;
    for(const [i,{cuerpo,cola}] of peces.entries()){
      const a=.49*t+i*2.399,b=i%3,r=4.85+b*.92;
      const f=Math.max(0,Math.sin(t*1.49+i*2.68));
      cuerpo.position.set([-13,-11,9][b]+r*Math.cos(a),-.19+f**3*1.32,[-13,13,14][b]+Math.sin(a)*3.51);
      cuerpo.rotation.y=Math.atan2(-3.51*Math.cos(a),-r*Math.sin(a));cuerpo.rotation.z=f*Math.cos(t*1.49+i*2.68)*1.35;
      cola.rotation.y=.48*Math.sin(t*9+i);
      const fase=((t*1.49+i*2.68+Math.PI+.38)%(2*Math.PI));
      aux.rotation.x=-Math.PI/2;
      aux.position.set(cuerpo.position.x,.033,cuerpo.position.z);
      aux.scale.setScalar(fase<1.4?.32+fase*.83:0);aux.updateMatrix();ondas.setMatrixAt(i,aux.matrix);
      aux.rotation.x=0;
    }
    ondas.instanceMatrix.needsUpdate=true;
    if(!armando&&!PASEO&&P.llaveLaguna&&camino.count!==49){camino.count=49;for(const h of hojas)h.m.scale.y=.29;}
    aro.visible=!P.llaveLaguna&&!PASEO&&P.campana&&jugando&&Math.abs(J.z-Z)<9&&J.x<X-6;
    if(aro.visible){
      const h=hojas.find(p=>p.x>J.x+1.85);
      if(h){aro.position.set(h.x-X,.18,h.z-Z);aro.scale.setScalar(1.04+.048*Math.sin(t*4));}
      else aro.visible=false;
    }
  }

  let viaje=null,anterior="",armando=false;
  function hoja(x,z){return hojas.findIndex(p=>Math.hypot(x-p.x,z-p.z)<p.r)}
  function zona(){return !enCueva&&P.campana&&Math.hypot(J.x-X,J.z-Z)<49}
  function iniciar(){
    if(!zona()||viaje||P.llaveLaguna||J.alto||J.rueda>0)return false;
    const i=hoja(J.x,J.z);
    if(i===-1&&(J.x<X-35||J.x>X-30.54||Math.abs(J.z-Z)>1.73))return false;
    if(i===-1&&VIDEO.falta("laguna")){antesDelSalto();return true;}
    const p=hojas[i+1]||{x:X-3.53,z:Z-.48,y:AGUA+.6};
    const x=J.x,z=J.z,y=suelo(x,z),dur=.71+.043*Math.max(0,p.x-x-4.5);
    viaje={x,z,y,p,dur,t:0,i:i+1};
    J.rumbo=Math.atan2(p.x-x,p.z-z);J.ex=J.ez=0;J.saltoPendiente=0;sonido.salto();
    return true;
  }
  // antes del primer salto se ve el video; al terminar, salta solo
  async function antesDelSalto(){
    pausa=true;J.ex=J.ez=0;J.vel=0;J.saltoPendiente=0;
    await VIDEO.historia("laguna");
    pausa=false;iniciar();
  }
  function volar(dt){
    if(!viaje)return;
    const v=viaje,{p,x,y,z,dur,i}=v;
    const f=Math.min(1,(v.t+=dt)/dur);
    J.x=x+(p.x-x)*f;J.z=z+(p.z-z)*f;
    J.alto=Math.max(0,y+(p.y-y)*f+6.8*f*(1-f)-suelo(J.x,J.z));
    J.vy=(p.y-y+6.8*(1-2*f))/dur;J.doble=false;J.planea=false;J.vel=0;
    if(f===1){
      J.alto=J.vy=J.saltoPendiente=0;viaje=null;
      PASO2.seguro=[p.x,p.z];
      FX.anillo(p.x,p.y+.13,p.z,tonos[i]??0xffea8b,1.8,.43);
      bip([392,440,494,523,587,659][i],.25,"sine",.1);
    }
  }
  function lucia(){return MAS.ENC.find(e=>e.cosa==="gato")}
  const encargo=()=>P.enc?.["Lucía"]?.paso||0;
  function destinoLocal(){
    if(!zona())return;
    if(P.llaveLaguna&&encargo()===1){
      const e=lucia();return e.siguiendo?[e.x,e.z]:[X-1.21,Z-.55];
    }
    if(!P.llaveLaguna){
      if(!encargo()&&J.x<X-30.52)return [228,-49.32];
      if((J.x<X-35&&Math.abs(J.z-Z)<5)||Math.hypot(J.x-X,J.z-Z)>31&&Math.abs(J.z-Z)>3)
        return [X-34,Z];
      if(J.x<X-6){
        const p=hojas.find(p=>p.x>J.x+1.88);
        if(p)return [p.x,p.z];
      }
      return [X+1.5,Z-1];
    }
  }
  function pista(){
    if(!zona())return "";
    if(P.llaveLaguna){
      if(encargo()===1)return lucia().siguiendo?"Volvé con Michi por el puente":"Buscá a Michi junto al cofre";
      if(DEMO_LAGUNA)return encargo()===2?"🗝️ ¡Michi volvió a casa!":"Hablá con Lucía en el muelle";
      return "";
    }
    if(Math.hypot(J.x-X,J.z-Z)<6)return "Acercate al cofre del faro";
    const i=hoja(J.x,J.z);
    if(i>=0)return (i+1)+" de 5 · "+(i===4?"Saltá a la isla":"Saltá a la siguiente hoja");
    if(!encargo()&&J.x<X-30.5)return "Hablá con Lucía en el muelle";
    if(J.x>=X-35&&J.x<X-30.54&&Math.abs(J.z-Z)<=1.73)return "Tocá saltar sin moverte";
    return encargo()?"Andá a la punta del muelle":"Buscá a Lucía en el muelle";
  }
  // El norte permanece arriba, al igual que en la pradera.
  const plano=document.createElement("canvas");plano.width=plano.height=288;
  plano.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  plano.hidden=true;elMapa.prepend(plano);
  const ctx=plano.getContext("2d");let anteriorMapa="";
  function minimapa(){
    const activa=zona();plano.hidden=!activa;
    if(!activa)return false;
    const px=Math.round(3* (J.x-X)),pz=Math.round(3*(J.z-Z));
    const clave=[px,pz,P.llaveLaguna,encargo(),lucia().siguiendo].join("/");
    if(clave===anteriorMapa)return true;
    anteriorMapa=clave;
    ctx.setTransform(1,0,0,1,144-px,144-pz);ctx.clearRect(px-144,pz-144,288,288);
    function punto(x,z,r,color,borde){
      ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);
      if(borde){ctx.strokeStyle=borde;ctx.lineWidth=4;ctx.stroke();}
      ctx.fillStyle=color;ctx.fill();
    }
    punto(0,0,94,"#37b8d6","#fff0bd");punto(0,0,19,"#f8da85","#fff6c6");
    ctx.fillStyle="#cb804c";ctx.fillRect(-157,-7,66,14);
    ctx.fillStyle="#f04647";ctx.fillRect(1,-7,10,19);ctx.fillStyle="#fff7d7";ctx.fillRect(1,-2,10,5);
    if(P.llaveLaguna){
      for(let j=0;j<5;j++){ctx.fillStyle="#"+tonos[j].toString(16).padStart(6,"0");ctx.fillRect(-93+16*j,-5,16,10);}
    }else{
      for(const p of hojas)punto((p.x-X)*3,(p.z-Z)*3,5,"#8cda4f","#287959");
    }
    if(encargo()!==2)punto(-102,-6,8,"#ffd452","#983d38");
    if(!P.llaveLaguna||encargo()===1&&!lucia().siguiendo)punto(-5,-4,7,"#fd6b8c","#852655");
    return true;
  }
  function tick(t){
    ambiente(t);
    if(!jugando||viaje||pausa||!P.campana)return;
    const actual=pista();
    if(anterior!==actual){anterior=actual;pintarEstrellas();}
  }
  async function abrir(){
    if(P.cofreLaguna||!P.campana||viaje||J.alto>0||armando)return;
    armando=pausa=true;
    try{
      P.cofreLaguna=P.llaveLaguna=true;P.monedas+=40;guardar();pintarEstrellas();
      sonido.magia();SENTIR.cofre(X+1.5,AGUA+.6,Z-1);
      await manosAlCofre(X+1.5,Z-1);
      await tw(.57,q=>{tapa.rotation.x=-1.57*suave(q)});
      for(let i=0;i<6;i++)setTimeout(()=>FX.brillo(X+1.5,AGUA+1.6,Z-1,tonos[i%5]),i*120);
      mostrarPremio("llaveLaguna");gesticular("festejo",1.6);
      const volver=lucia().siguiendo||encargo()!==1;
      const yaw=cam.yaw,pitch=cam.pitch,rot=difAng(Math.PI/2,yaw);
      await tw(quieto.matches?.14:1.62,q=>{
        camino.count=Math.round(49*suave(q));
        for(const h of hojas){
          const cerca=1-Math.min(1,Math.max(0,(h.x-X+4.74+.538*camino.count)/-2.5));
          if(h.x-X+4.74+.538*camino.count> -2.5)h.m.scale.y=1-.71*cerca;
        }
        if(volver){
          cam.yaw=yaw+rot*suave(q);cam.pitch=pitch+(.47-pitch)*suave(q)+.21*Math.sin(q*Math.PI);
        }
      });
      if(volver){J.rumbo=-Math.PI/2;cam.libre=.8;}
      decir("¡La llave rosa y 40 monedas! Ya podés volver por el arcoíris.");
      SENDEROS.mostrar();
    }finally{armando=pausa=false;camino.count=49;tapa.rotation.x=-1.57;}
  }
  return {tick,reflejar,minimapa,hoja,hojas,peces,faro,entrada,camino,baul,tapa,pista,destinoLocal,iniciar,volar,abrir,get saltando(){return !!viaje}};
})();
