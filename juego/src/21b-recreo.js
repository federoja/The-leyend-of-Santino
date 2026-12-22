// Escuela y kermés. El ángulo de cada anfitrión sirve también para ubicar su puesto.
const RECREO=await (async()=>{
  const nombres={sapo:"Sapo",rayuela:"Rayuela",embolsados:"Embolsados",bolitas:"Bolitas",escondida:"Escondida",elastico:"Elástico",payana:"Payana",mancha:"Congelados",figuritas:"Figuritas",barrilete:"Barrilete",metegol:"Metegol"};
  const colores=["#d44740","#087c79","#335e94","#894587"];
  const [px,pz]=PATIO,Y=suelo(px,pz),[gx,gz]=VALLE.enA(150),a=Math.PI/6;
  const grupo=new THREE.Group();grupo.position.set(px,Y,pz);scene.add(grupo);
  let piezas;
  try{piezas=(await loader.loadAsync("recreo.glb")).scene;}
  catch(e){console.warn("Recreo sin adornos",e)}
  const pintura=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x241723});
  acabado(pintura);
  function pieza(id,x,y,z,ang=0,padre=grupo){
    const geo=piezas?.getObjectByName(id)?.geometry;if(!geo)return;
    const m=new THREE.Mesh(geo,pintura);m.rotation.y=ang;m.position.set(x,y,z);
    m.castShadow=id!=="cerco";m.receiveShadow=id!=="ruedaFeria";padre.add(m);return m;
  }
  function letrero(txt,x,y,z,w,h,padre,ang=0){
    const c=document.createElement("canvas");c.width=512;c.height=116;const g=c.getContext("2d");
    g.fillStyle="#fff5be";g.textAlign="center";g.textBaseline="middle";
    g.font="900 93px Trebuchet MS, Arial";g.fillText(txt.toUpperCase(),256,62,478);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));
    m.position.set(x,y,z);m.rotation.y=ang;padre.add(m);return m;
  }
  const escuela=pieza("escuela",0,-.25,-25.7);
  if(escuela)letrero("Escuela",0,6.46,4.46,5.47,1.39,escuela);
  for(let x=-11;x<=11;x+=2)colisiones.push({x:px+x,z:pz-25.7,r:4.42});
  const rueda=new THREE.Group();grupo.add(rueda);rueda.position.set(-25.3,0,-8);rueda.rotation.y=.74;
  pieza("soportes",0,0,0,0,rueda);
  const eje=pieza("ruedaFeria",0,10.3,0,0,rueda), cabinas=[];
  for(let i=0;i<12;i++){
    const m=pieza("cabina"+(i%4),0,0,0,0,rueda);if(m)cabinas.push(m);
  }
  for(const k of [-4,0,4])colisiones.push({x:px-25.3+k*.74,z:pz-8-k*.67,r:2.47});
  const tbg=pieza("tobogan",24.36,.04,-5,-.033);
  if(tbg)for(let j=-6;j<=12;j+=2)colisiones.push({x:px+24.36-j*.033,z:pz-5+j,r:2.14});
  pieza("cerco",0,0,0);
  const arcada=pieza("arcada",gx-px,0,gz-pz,a);
  if(arcada){
    letrero("Recreo",0,5.31,.49,5.61,1.52,arcada);
    letrero("Salida",0,5.31,-.49,5.61,1.52,arcada,Math.PI);
    for(const s of [-1,1]){
      const hoja=pieza(s>0?"alaI":"alaD",-s*3.01,0,0,0,arcada);
      VALLE.puertas.push([hoja,s,0]);
    }
    VALLE.abrir(P.portonValle?1:0);
  }
  const puestos=KER.puestos.slice().sort((u,v)=>u.ang-v.ang);
  for(const [i,p] of puestos.entries()){
    const [x,z]=VALLE.enA(p.ang,16.6),ang=-p.ang*Math.PI/180;
    const m=pieza("puesto"+(i%4),x-px,0,z-pz,ang);
    if(!m)continue;
    letrero(nombres[p.clave],0,3.91,1.36,3.64,.88,m);
    for(const k of [-1,0,1])colisiones.push({x:x+k*Math.cos(ang),z:z-k*Math.sin(ang),r:.98,feria:true});
  }
  // Mural pintado sobre el patio. Un solo material para toda la pista.
  const c=document.createElement("canvas");c.width=c.height=1024;
  const g=c.getContext("2d");g.translate(512,512);g.scale(512/19.94,512/19.94);
  const circulo=(r,col)=>{g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=col;g.fill()};
  const estrella=(r,col)=>{g.beginPath();for(let i=0;i<10;i++){const d=i%2?.47*r:r;g.lineTo(Math.sin(i*.2*Math.PI)*d,-Math.cos(i*.2*Math.PI)*d)}g.closePath();g.fillStyle=col;g.fill()};
  circulo(20,"#df995f");
  for(let i=-21;i<21;i++)for(let j=-21;j<21;j++){
    g.fillStyle=(i+j)%2?"#efb77d":"#f3c492";g.fillRect(i,j,.975,.975);
  }
  for(const [i,p] of puestos.entries()){
    g.save();g.rotate(p.ang*Math.PI/180);g.translate(0,-13.84);
    circulo(2.66,"#fff2bf");circulo(2.5,colores[i%4]);g.translate(0,1.55);estrella(.67,"#ffe49c");g.restore();
  }
  for(const [r,t] of [[11.72,"#ffefc2"],[11.56,"#d26048"],[10.73,"#ffefc2"],[10.61,"#e88947"],[9.84,"#fff9d8"],[9.61,"#4caaa1"],[9.31,"#70c3ae"]])circulo(r,t);
  g.save();g.strokeStyle="#f7efb8";g.lineWidth=.084;g.setLineDash([.6,.4]);
  for(const r of [8.97,4.03]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()}
  g.restore();
  for(let i=0;i<32;i++){
    g.save();g.rotate(i*Math.PI/16);
    if(i%4===0){g.translate(0,8);estrella(.52,"#c4e1b3");g.translate(0,-8)}
    g.translate(0,11.12);g.fillStyle="#ffe5ad";g.fillRect(-.047,-.37,.094,.74);g.restore();
  }
  circulo(3.54,"#fff4c8");circulo(3.29,"#246e80");circulo(3.01,"#358896");
  g.save();g.rotate(-a);estrella(2.74,"#e9963b");g.translate(0,-.19);estrella(2.61,"#ffe07c");estrella(1.84,"#fff2a6");
  for(let k=-1;k<=1;k+=2){g.save();g.translate(k*.55,-.08);circulo(.18,"#593033");g.restore()}
  g.beginPath();g.arc(0,.16,.42,.16*Math.PI,.84*Math.PI);g.lineWidth=.108;g.strokeStyle="#593033";g.stroke();
  for(let i=0;i<5;i++){
    g.fillStyle=i%2?"#fff4c8":"#ffdf88";g.fillRect(-1.85,12.9+i*1.45,3.7,1.45);
    g.beginPath();g.moveTo(-.58,13.81+i*1.45);g.lineTo(0,13.42+i*1.45);g.lineTo(.58,13.81+i*1.45);g.lineWidth=.21;g.strokeStyle="#c37237";g.stroke();
  }
  g.restore();
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const sueloPintado=new THREE.Mesh(new THREE.CircleGeometry(19.94,96),new THREE.MeshLambertMaterial({map:tex}));
  acabado(sueloPintado.material,"pista");
  sueloPintado.rotation.x=-Math.PI/2;sueloPintado.receiveShadow=true;grupo.add(sueloPintado);
  const guias=acto4.chicos.map(c=>{
    const m=new THREE.Mesh(new THREE.RingGeometry(.57,.74,32),new THREE.MeshBasicMaterial({color:[0x1a67c7,0xffc020,0xfa4630][c.i]}));
    m.rotation.x=-Math.PI/2;grupo.add(m);
    const sol=icono("⭐",.46);c.g.add(sol);
    return {c,m,sol};
  });
  const reducido=matchMedia("(prefers-reduced-motion: reduce)");
  function tick(t,dt){
    const d=Math.hypot(camera.position.x-px,camera.position.z-pz);
    grupo.visible=d<205;
    actualizarPase();
    if(!grupo.visible)return;
    if(reducido.matches)t=0;
    const giro=t*.19;
    if(eje)eje.rotation.z=giro;
    for(let i=0;i<cabinas.length;i++){
      const f=giro+i*Math.PI/6;
      cabinas[i].position.set(8*Math.cos(f),10.3+8*Math.sin(f),1.49);
      cabinas[i].rotation.z=.058*Math.sin(f*2);
    }
    for(const {c,m,sol} of guias){
      m.visible=sol.visible=P.tobiasHablo&&!P.jefeValle&&!P.mancha.includes(c.nombre)&&!VALLE.multitud;
      if(!m.visible)continue;
      const f=Math.sin(t*3.9+c.i);
      m.position.set(c.x-px,.046,c.z-pz);m.scale.setScalar(1+.08*f);sol.position.y=2.01+.12*f;
    }
  }

  // Cartilla de juegos. Solo se abre en el patio tras recuperar la campana.
  document.head.insertAdjacentHTML("beforeend",`<style>
    #paseFeria,#feriaModal button{border:0;cursor:pointer;font:bold clamp(14px,2.6vh,19px) 'Trebuchet MS',system-ui;color:#fff7da;touch-action:manipulation}
    #paseFeria{position:fixed;bottom:max(4vh,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);pointer-events:auto;background:#103e54;border:2px solid #ffcf6a;border-radius:32px;box-shadow:0 4px #6a331f;min-height:44px;padding:0 1.1em;white-space:nowrap;z-index:4}
    #feriaModal{padding:clamp(10px,2.5vh,22px);margin:auto;box-sizing:border-box;width:min(89vw,730px);max-height:93dvh;overflow:auto;
      background:#fff3d8;border:4px solid #f7b647;border-radius:25px;color:#203f50;box-shadow:0 6px #8e4936;pointer-events:auto;
      text-align:center;font:bold clamp(14px,2.7vh,18px) Trebuchet MS,system-ui}
    #feriaModal::backdrop{background:#122539ab}
    #feriaModal h2{font:700 clamp(21px,5vh,37px) Georgia,serif;line-height:1.08;margin:0;padding:0 41px}
    #feriaModal button{background:#126769;border-radius:15px;box-shadow:0 3px #3c3c48;min-height:44px;padding:6px 10px}
    #feriaModal button:hover,#feriaModal button:focus-visible{outline:3px solid #f2a22e;outline-offset:2px}
    #feriaModal button:active,#feriaModal .suena{transform:translateY(3px);box-shadow:none;outline:4px solid #ffbf2d;background:#fffbc1!important;color:#412736}
    #feriaModal .cerrar{position:absolute;top:7px;right:9px;min-width:44px;background:#ae3f39;font-size:23px}
    #feriaModal .rejilla{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(6px,1.46vh,12px);padding:6px 2px}
    #feriaModal small{display:block;letter-spacing:.08em;color:#ffefc3;font-size:.75em}
    #feriaModal .pie{margin:1.6vh 0 .3vh;font-size:.91em}
    #feriaModal .sones{display:flex;gap:3%;justify-content:center;margin:2.2vh auto 3.5vh}
    #feriaModal .sones button{width:25%;min-height:clamp(64px,18vh,116px);font-size:clamp(24px,7vh,49px)}
    #feriaModal .sones svg{height:.9em;width:.9em;margin-right:.22em;vertical-align:middle;transform-origin:50% 6%}
    @media(prefers-reduced-motion:no-preference){#feriaModal .suena svg{animation:tocarCampana .33s ease-out}}
    @keyframes tocarCampana{25%{transform:rotate(22deg)}60%{transform:rotate(-18deg)}}
    #feriaModal .sones small{font-size:14px;color:inherit}
    #feriaModal .secuencia{display:flex;justify-content:center;gap:.55em;color:#9b4e33;font:bold 1.45em Trebuchet MS,system-ui;margin:2vh auto}
    #feriaModal .secuencia b{border-bottom:3px solid #c38f5e;min-width:1em}
    #feriaModal .listo{color:#007956}
    @media(max-width:620px){#feriaModal .rejilla{grid-template-columns:repeat(3,minmax(0,1fr))}#feriaModal .rejilla button{padding:6px 1px;font-size:13px}}
    @media(max-width:390px){#feriaModal .rejilla{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-height:425px){#feriaModal .rejilla button{font-size:14px}#feriaModal .pie{margin:5px 0}}
  </style>`);
  const pase=document.createElement("button"),panel=document.createElement("dialog");
  pase.id="paseFeria";pase.hidden=true;panel.id="feriaModal";panel.setAttribute("aria-labelledby","tituloFeria");
  document.body.append(pase,panel);
  let previa="",generacion=0,actual=null;
  function disponible(){
    return !PASEO&&jugando&&P.jefeValle&&P.portonValle&&P.campana&&!enCueva&&!pausa&&!cine.activa&&!dlg.abierto&&!tienda.abierta&&!JEFE.activo&&!KER.juego&&!PAUSA.abierta&&Math.hypot(J.x-px,J.z-pz)<19.6;
  }
  function actualizarPase(){
    const no=!disponible();
    if(pase.hidden!==no)pase.hidden=no;
    const s="★  Kermés  "+P.kermes.length+"/11"+(raton.hay?"  [B]":"");
    if(!no&&s!==previa){pase.textContent=s;previa=s}
  }
  function salir(){
    if(!panel.open)return;
    generacion++;actual=null;panel.close();pausa=false;sinPulsos();
    panel.replaceChildren();window.removeEventListener("keydown",tecla,true);
  }
  function tecla(e){
    e.stopImmediatePropagation();
    if(e.key==="Escape"){e.preventDefault();salir()}
    else if(!e.repeat&&actual&&/^[1-3]$/.test(e.key))actual(+e.key-1);
  }
  function cabecera(titulo){
    panel.innerHTML='<button class="cerrar" aria-label="Cerrar">×</button><h2 id="tituloFeria">'+titulo+'</h2>';
    panel.querySelector(".cerrar").onclick=salir;
  }
  function album(){
    generacion++;actual=null;
    cabecera("La kermés de Santino");
    panel.insertAdjacentHTML("beforeend",'<div class="pie">Elegí un puesto · '+P.kermes.length+' de 11 medallas</div><div class="rejilla"></div>');
    const caja=panel.querySelector(".rejilla");
    for(const [i,p] of puestos.entries()){
      const b=document.createElement("button"),gano=P.kermes.includes(p.clave);
      b.style.background=colores[i%4];b.innerHTML='<small>'+(gano?'★ Ganaste':p.nombre)+'</small>'+nombres[p.clave];
      b.onclick=()=>{
        salir();
        const [x,z]=VALLE.enA(p.ang,10.71);
        Object.assign(J,{x,z,alto:0,vy:0,ex:0,ez:0,rueda:0,rumbo:Math.atan2(p.x-x,p.z-z)});
        cam.yaw=J.rumbo+Math.PI;CAMS.ok=false;
        conversar(p);
      };
      caja.append(b);
    }
    const extra=document.createElement("button");extra.style.background="#704135";
    extra.innerHTML="<small>"+(P.ecoPatio?"★ Ganaste":"Juego extra")+"</small>Campanas";
    extra.onclick=eco;caja.append(extra);
    panel.insertAdjacentHTML("beforeend",'<div class="pie">Primera victoria en cada puesto · 15 monedas</div>');
  }
  function eco(){
    cabecera("El eco del recreo");
    panel.insertAdjacentHTML("beforeend",'<div class="pie" role="status"></div><div class="secuencia"></div><div class="sones"></div><button class="otra">Escuchar de nuevo</button> <button class="volver">Volver a la feria</button>');
    const $=s=>panel.querySelector("."+s),notas=[523,659,784],botones=[];
    let serie=[],indice=0,escucha=false;
    function sumar(){
      const n=serie.length?(serie.at(-1)+1+Math.floor(Math.random()*2))%3:Math.floor(Math.random()*3);
      serie.push(n);
    }
    function tocar(n,id){
      const b=botones[n];b.classList.add("suena");bip(notas[n],.38,"sine",.12);
      setTimeout(()=>{if(generacion===id)b.classList.remove("suena")},330);
    }
    async function repetir(){
      const id=++generacion;indice=0;escucha=true;
      botones.forEach(b=>b.classList.remove("suena"));
      $("otra").disabled=true;
      $("pie").textContent="Ronda "+(serie.length-1)+" de 3 · Mirá las campanas";
      $("secuencia").innerHTML=serie.map(()=>"<b>·</b>").join("");
      for(let j=0;j<serie.length;j++){
        await esperar(640);if(id!==generacion)return;
        tocar(serie[j],id);$("secuencia").children[j].textContent=serie[j]+1;
      }
      await esperar(780);if(id!==generacion)return;
      $("secuencia").innerHTML=serie.map(()=>"<b>?</b>").join("");
      $("pie").textContent="¡Tu turno! Repetí los sonidos en orden.";
      escucha=false;$("otra").disabled=false;
    }
    actual=async n=>{
      if(escucha)return;
      const id=generacion;
      tocar(n,id);
      if(serie[indice]!==n){
        escucha=true;$("pie").textContent="¡Probemos de nuevo! Es la misma melodía.";
        await esperar(1130);if(generacion===id)repetir();return;
      }
      const hueco=$("secuencia").children[indice++];hueco.textContent=n+1;hueco.className="listo";
      if(indice<serie.length)return;
      escucha=true;$("otra").disabled=true;
      if(serie.length<4){
        $("pie").textContent="¡Eso! Ahora agregamos una nota.";
        await esperar(950);if(generacion!==id)return;
        sumar();repetir();
      }else{
        const nuevo=!PASEO&&!P.ecoPatio;
        if(nuevo){P.ecoPatio=true;P.monedas+=15;guardar();pintarEstrellas()}
        sonido.fiesta();$("pie").textContent=nuevo?"¡Tocaste las tres melodías! Ganaste 15 monedas.":"¡Tocaste las tres melodías!";
        $("otra").textContent="Jugar otra vez";$("otra").onclick=eco;$("otra").disabled=false;
      }
    };
    for(let i=0;i<3;i++){
      const b=document.createElement("button");b.style.background=colores[i];b.innerHTML='<svg viewBox="0 0 30 30" aria-hidden="true"><path fill="#ffc13d" stroke="#7d4026" stroke-width="1.4" d="M12 5a3 3 0 1 1 6 0 Q24 6 24 16L27 21Q28 23 26 23H4Q2 23 3 21L6 16Q6 6 12 5Z"/><path d="M10 14q0-5 4-6" stroke="#fffbcb" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M11 24a4 4 0 0 0 8 0" fill="#ffda72"/></svg>'+(i+1)+"<small>"+["DO","MI","SOL"][i]+"</small>";
      b.onclick=()=>actual?.(i);$("sones").append(b);botones.push(b);
    }
    $("otra").onclick=repetir;$("volver").onclick=PASEO?salir:album;
    if(PASEO)$("volver").textContent="Volver al paseo";sumar();sumar();repetir();
  }
  function abrir(){
    if(!disponible())return;
    soltarControles();pausa=true;sinPulsos();pase.hidden=true;album();panel.showModal();
    window.addEventListener("keydown",tecla,true);
  }
  panel.oncancel=e=>{e.preventDefault();salir()};
  for(const el of [panel,pase])for(const tipo of ["pointerdown","pointerup","click"])el.addEventListener(tipo,e=>e.stopPropagation());
  pase.onclick=abrir;
  window.addEventListener("keydown",e=>{
    if(e.code==="KeyB"&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&disponible()){
      e.preventDefault();e.stopImmediatePropagation();abrir();
    }
  },true);
  function probar(){
    if(!PASEO||panel.open)return;
    MENU.despertar();OP.sonidos=true;pausa=true;
    window.addEventListener("keydown",tecla,true);eco();panel.showModal();
  }
  return {tick,escuela,eje,cabinas,arcada,puestos,abrir,probar};

})();

