// Las coordenadas de la baranda, el piso y la guía comparten el mismo eje.
const MONTES=await (async()=>{
  const {a:[ax,az],b:[bx,bz],ya,yb}=PASARELA;
  const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L;
  const avance=(x,z)=>(x-ax)*dx+(z-az)*dz, lateral=(x,z)=>(x-ax)*dz-(z-az)*dx;
  const enPaso=(x,z)=>avance(x,z)>-.35&&avance(x,z)<L+.1&&Math.abs(lateral(x,z))<1.8;
  const radio=(x,z)=>Math.hypot(x-142,z+192);
  function borde(x,z){
    const r=radio(x,z),s=avance(x,z);
    // Al pie de la montaña la roca sobresale del borde de arriba: abajo se frena contra ella en vez de meterse adentro.
    if(r<27.3&&!enPaso(x,z)&&hT(x,z)>-6.9&&suelo(J.x,J.z)+J.alto<COTA-1.2){
      const X=142+(x-142)*27.3/r,Z=-192+(z+192)*27.3/r;
      if(hT(X,Z)>-6.9)return [X,Z];
    }
    if(enPaso(J.x,J.z)&&s>.1&&r>23.1){
      const u=lateral(x,z),sobran=u-Math.max(-1.31,Math.min(1.31,u));
      return [x-dz*sobran,z+dx*sobran];
    }
    if(r>23.22&&radio(J.x,J.z)<24&&!(x>164&&Math.abs(z+192)<2.4)&&!(s<L&&Math.abs(lateral(x,z))<1.32)){
      return [142+(x-142)*23.22/r,-192+(z+192)*23.22/r];
    }
    // Impide subir por el costado del viaducto desde la pradera.
    if(enPaso(x,z)&&!enPaso(J.x,J.z)&&r>24&&puenteEn(x,z)>suelo(J.x,J.z)+.6)return [J.x,J.z];
    return [x,z];
  }
  const grupo=acto3.meseta,semilla=mulberry32(242);
  const piezas=piezasDe("montes.glb",142,-192,999,()=>P.fin1);
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x1a1424});
  acabado(mat,"montes");
  function pieza(id,x,y,z,a=0,padre=grupo){
    const geo=piezas?.getObjectByName(id)?.geometry;
    if(!geo)return;
    const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=a;
    m.receiveShadow=true;padre.add(m);return m;
  }
  cordillera();
  pieza("cornisa",142,COTA,-192);
  const chalet=pieza("refugio",156,COTA,-178,-1.38);
  if(chalet){
    chalet.castShadow=true;
    for(const d of [-2,0,2])colisiones.push({x:156+.19*d,z:-178+.982*d,r:2.94,montes:true});
  }
  const via=pieza("pasarela",ax,ya,az,Math.atan2(dx,dz));
  if(via){
    piezas.ajustar("pasarela",geo=>geo.applyMatrix4(new THREE.Matrix4().makeShear(0,0,0,0,0,(yb-ya)/L)));
  }else{
    const tabla=puenteArco(PASARELA.a,PASARELA.b,ya,yb);grupo.add(tabla);
  }
  // Suelo pintado en una textura. Los discos coinciden con el primer recorrido.
  const lienzo=document.createElement("canvas");lienzo.width=lienzo.height=1024;
  const ctx=lienzo.getContext("2d");ctx.scale(1024/48,1024/48);ctx.translate(-118,216);
  function punto(x,z,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle="#def2fa";ctx.fillRect(118,-216,48,48);
  for(let i=0;i<620;i++)punto(118+48*semilla(),-216+48*semilla(),.14+semilla()*1.3,i%2?"#ffffff58":"#97d6ec21");
  function camino(ps,w,c){
    ctx.beginPath();for(const [x,z] of ps)ctx.lineTo(x,z);
    ctx.lineJoin=ctx.lineCap="round";ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke();
  }
  const ruta=[[136,-169],[137,-174],[143,-177],[148,-181],...acto3.nums.map(o=>o.p1),[137,-174]];
  for(const [w,c] of [[3.12,"#a7cedf"],[2.82,"#f9fcff"],[2.53,"#f6d097"]]){
    camino(ruta,w,c);camino([[148,-181],[152.8,-178]],w,c);camino([[159,-189],[165,-192]],w,c);
  }
  for(let j=1;j<ruta.length;j++){
    const [x,z]=ruta[j-1],[u,v]=ruta[j],n=Math.ceil(Math.hypot(x-u,z-v)/.78);
    for(let i=0;i<n;i++){
      ctx.save();ctx.translate(x+(u-x)*i/n,z+(v-z)*i/n);ctx.rotate(Math.atan2(v-z,u-x));
      for(let s of [-1,1]){punto(0,s*1.13,.086,"#bf7d59");ctx.fillStyle="#fff6cf88";ctx.fillRect(-.18,s*.41-.15,.44,.3)}
      ctx.restore();
    }
  }
  for(const {p1:[x,z]} of acto3.nums){
    for(const [r,c] of [[1.57,"#bc7440"],[1.45,"#ffe076"],[1.23,"#fcfaf0"],[1.1,"#348b98"]])punto(x,z,r,c);
    for(let j=0;j<8;j++)punto(x+.88*Math.cos(j*Math.PI/4),z+.88*Math.sin(j*Math.PI/4),.06,"#ffef9b");
  }
  punto(141,-199,6.48,"#9acfe7");punto(141,-199,6.28,"#edfbff");punto(141,-199,6,"#bddfee");
  for(let j=0;j<6;j++){
    ctx.save();ctx.translate(141,-199);ctx.rotate(j*Math.PI/3);
    camino([[0,0],[0,5.35]],.22,"#eefdff");camino([[-1.42,4.4],[0,3.15],[1.42,4.4]],.18,"#eefdff");ctx.restore();
  }
  const tex=new THREE.CanvasTexture(lienzo);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const pista=new THREE.Mesh(new THREE.CircleGeometry(24,96),new THREE.MeshLambertMaterial({map:tex}));
  acabado(pista.material,"pista");
  pista.rotation.x=-Math.PI/2;pista.position.set(142,COTA+.021,-192);pista.receiveShadow=true;grupo.add(pista);
  const rio=new THREE.Group();rio.position.set(127,COTA,-208);rio.rotation.y=.71;grupo.add(rio);
  pieza("salto",0,0,0,0,rio);
  const rueda=pieza("rueda",0,3.31,1.95,0,rio);
  for(let k=-7;k<=7;k+=2){
    const p=new THREE.Vector3(k,0,1.12).applyAxisAngle(new THREE.Vector3(0,1,0),.71).add(rio.position);
    colisiones.push({x:p.x,z:p.z,r:1.48,montes:true});
  }
  // Cortina curva con hebras de agua, estela y un remanso al pie de la rueda.
  const seda=document.createElement("canvas");seda.width=256;seda.height=512;
  const ctxRio=seda.getContext("2d");
  ctxRio.fillStyle="#219ec5";ctxRio.fillRect(0,0,256,512);
  for(let i=0;i<143;i++){
    const x=semilla()*256,y=semilla()*512,w=3+semilla()*18,h=44+semilla()*256;
    const c=["#0a5aa449","#8efaf888","#d5ffff50","#39cbe699"][i%4];
    for(let j=-1;j<=0;j++){
      const top=y+j*512,g=ctxRio.createLinearGradient(0,top,0,top+h);
      g.addColorStop(0,"#65f2ff00");g.addColorStop(.6,c);g.addColorStop(1,"#65f2ff00");
      ctxRio.fillStyle=g;ctxRio.fillRect(x,top,w,h);
    }
  }
  const flujo=new THREE.CanvasTexture(seda);flujo.wrapT=THREE.RepeatWrapping;flujo.colorSpace=THREE.SRGBColorSpace;
  const geoAgua=new THREE.PlaneGeometry(5.15,10,32,24),v=geoAgua.attributes.position;
  for(let i=0;i<v.count;i++){
    const u=v.getX(i),f=(5-v.getY(i))/10;
    v.setXYZ(i,u*(1+f*f*.27),v.getY(i)-.14*Math.cos(u*3.8)*(1-f)**8,.08*Math.cos(u*4)+f*f*.34+f**22-2.17*(1-f)**30);
  }
  const agua=new THREE.Mesh(geoAgua,new THREE.MeshBasicMaterial({map:flujo,side:THREE.DoubleSide}));
  agua.position.set(0,5,.18);rio.add(agua);
  for(const [r,h,c] of [[4.66,.05,0xf8ffff],[4.33,.067,0x7ddfe8],[3.8,.08,0x23a4c0]]){
    const m=new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({color:c}));
    m.rotation.x=-Math.PI/2;m.position.set(0,h,1.49);m.scale.y=.6;rio.add(m);
  }
  const hielo=new THREE.MeshBasicMaterial({color:0xbfffff});
  const gotas=new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,4),hielo,95);
  gotas.frustumCulled=false;rio.add(gotas);
  const aux=new THREE.Object3D(),quieto=matchMedia("(prefers-reduced-motion: reduce)");
  function tick(t,dt){
    if(!grupo.visible)return;
    if(PASEO){
      acto3.faro.visible=false;
      for(const o of acto3.nums){
        o.faro.visible=false;
        o.m.rotation.y=Math.atan2(camera.position.x-o.x,camera.position.z-o.z);
        o.m.position.y=o.y+.13*Math.sin(t*2+o.x);
      }
    }
    if(Math.hypot(camera.position.x-127,camera.position.z+208)>95)return;
    if(quieto.matches)t=0;
    flujo.offset.y=(t*.53)%1;
    if(rueda)rueda.rotation.z=-.47*t;
    for(let i=0;i<95;i++){
      const f=(i*.618+t*(.64+.06*(i%4)))%1,x=4.91*((i*.74231)%1-.5);
      if(i<45){
        aux.position.set(x,9.76-9*f,.28+.33*f*f);aux.scale.set(.043+i%4*.017,.22+.44*f,.062);
      }else{
        aux.position.set(x*1.16,.25+3.57*f*(1-f),1.02+2.6*f);
        aux.scale.setScalar(.22*(1-f)+.044);
      }
      aux.updateMatrix();gotas.setMatrixAt(i,aux.matrix);
    }
    gotas.instanceMatrix.needsUpdate=true;
  }
  return {enPaso,borde,tick,via,rueda,chalet};
})();


// Completar una decena. Dos oportunidades para practicar, sin reloj ni penalidad.
function completarDiez(){
  return new Promise(resolve=>{
    const panel=document.createElement("dialog");
    panel.id="decena";panel.setAttribute("aria-labelledby","pregunta10");
    panel.innerHTML='<style>'+
    '#decena{margin:auto;box-sizing:border-box;color:#163d4c;background:#fff9df;border:4px solid #e6a349;border-radius:24px;padding:clamp(10px,3vh,25px) 4vw;width:min(91vw,510px);text-align:center;box-shadow:0 6px #8d4d32;font:bold clamp(15px,3.2vh,21px) Trebuchet MS,system-ui,sans-serif;max-height:94dvh;pointer-events:auto}'+
    '#decena::backdrop{background:#12254094}#decena h2{margin:.23em 0;font:bold 1.35em Georgia,serif}#decena small{color:#8c4736;letter-spacing:.09em;font-size:.75em}'+
    '#decena .cuentas{display:grid;grid-template-columns:repeat(5,1fr);width:min(44vh,60vw,274px);gap:5px;margin:1.7vh auto}'+
    '#decena i{border:2px dashed #a47241;aspect-ratio:1;border-radius:50%;background:#ffeaba}#decena .llena,#decena .nueva{background:radial-gradient(circle at 32% 24%,#aff9da,#219ba0 47%,#176c83 74%);border:2px solid #17586a}#decena .nueva{background:#f5b12c;border-color:#905128}'+
    '#decena button{font:inherit;border:0;cursor:pointer;touch-action:manipulation;min-height:44px;color:#305668;background:none;border-radius:16px}'+
    '#decena .opciones button{color:white;border:2px solid #12536a;background:#137a85;box-shadow:0 4px #144059;font-size:1.5em;width:25%;margin:1.7vh 2%;padding:.18em}'+
    '#decena button:focus-visible{outline:3px solid #e77338;outline-offset:3px}#decena .opciones button:disabled{opacity:.4}#decena .opciones button.acierto{background:#42852c;opacity:1}'+
    '#decena .ayuda{font-size:.8em;color:#714731;min-height:1.35em}#decena .seguir{font-size:.85em;text-decoration:underline}'+
    '</style><small>EL GÓLEM CONTADOR</small><h2 id="pregunta10">¿Cuántas faltan para llegar a 10?</h2><div class="cuentas"></div><div class="suma"></div><div class="opciones"></div><div class="ayuda" role="status"></div><button type="button" class="seguir">Seguir con la historia</button>';
    const $=s=>panel.querySelector("."+s);
    let ronda=0,timer,cerrado=false;
    // Santino todavía no lee: la pregunta y las respuestas también se escuchan
    const decirlo=s=>{$("ayuda").textContent=s;voz(s,1.2,.95,"Gólem Contador")};
    function salir(){
      if(cerrado)return;
      cerrado=true;clearTimeout(timer);window.removeEventListener("keydown",tecla,true);
      panel.close();panel.remove();sinPulsos();resolve();
    }
    function tecla(e){
      e.stopImmediatePropagation();
      if(e.key==="Escape"){e.preventDefault();salir()}
      else if(/^[1-9]$/.test(e.key)&&!e.repeat)panel.querySelector('[data-n="'+e.key+'"]')?.click();
    }
    function mostrar(){
      const [n,opciones]=[[7,[2,3,4]],[4,[6,5,7]]][ronda];
      $("cuentas").innerHTML=Array.from({length:10},(_,i)=>'<i class="'+(i<n?'llena':'')+'"></i>').join("");
      $("suma").textContent=n+" + ? = 10";
      $("ayuda").textContent="Contá los lugares vacíos.";
      voz("Hay "+n+". ¿Cuántas faltan para llegar a 10? Contá los lugares vacíos.",1.2,.95,"Gólem Contador");
      $("opciones").replaceChildren();
      for(const k of opciones){
        const b=document.createElement("button");b.type="button";b.textContent=k;b.dataset.n=k;
        b.onclick=()=>{
          if(k+n!==10){
            b.disabled=true;decirlo(k+n<10?"¡Casi! Probá con más fichas.":"¡Te pasaste! Probá con menos fichas.");
            return;
          }
          for(const op of $("opciones").children)op.disabled=true;
          b.classList.add("acierto");
          for(const i of $("cuentas").children)if(!i.className)i.className="nueva";
          $("suma").textContent=n+" + "+k+" = 10";
          decirlo(ronda?"¡Lo lograste, Santi!":"¡Muy bien! Otra más…");sonido.estrella();
          timer=setTimeout(++ronda===2?salir:mostrar,1700);
        };
        $("opciones").append(b);
      }
    }
    $("seguir").onclick=salir;panel.oncancel=e=>{e.preventDefault();salir()};
    for(const ev of ["click","pointerdown","pointerup"])panel.addEventListener(ev,e=>e.stopPropagation());
    sinPulsos();window.addEventListener("keydown",tecla,true);
    document.body.append(panel);mostrar();panel.showModal();
  });
}

