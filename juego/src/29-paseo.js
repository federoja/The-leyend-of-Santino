// Recorrido de cámara para ver la aldea sin leer o modificar una partida.
let actualizarPaseo=null;
if (PASEO) {
  iniciado=true;enMenu=false;cine.activa=true;cine.lugar="mundo";
  document.getElementById("inicio")?.remove();
  hud.style.display="none";santino.visible=kira.visible=lola.visible=false;
  posteTaller.visible=false;
  for(const f of Object.values(faros))f.visible=false;
  for(const n of Object.values(NPC)){n.p.visible=n.file!=="seno";n.cartelito.visible=false;}
  const bosque=new URLSearchParams(location.search).get("paseo")==="bosque";
  const montes=new URLSearchParams(location.search).get("paseo")==="montes";
  const valle=new URLSearchParams(location.search).get("paseo")==="valle";
  const villa=new URLSearchParams(location.search).get("paseo")==="pueblo";
  const lago=new URLSearchParams(location.search).get("paseo")==="laguna";
  if(villa||lago){
    P.campana=true;P.enc.Juana={paso:1,tengo:[]};
    for(const b of JEFE.lista){b.faro.visible=b.g.visible=false;b.g.userData.oculto=true;}
    for(const f of MAS.sueltas){f.g.visible=false;f.g.userData.oculto=true;}
    for(const e of MAS.ENC){
      e.g.visible=e.nombre===(lago?"Lucía":"Juana");e.g.userData.oculto=!e.g.visible;
      for(const c of e.cosas){c.m.visible=e.g.visible;c.m.userData.oculto=!e.g.visible;}
    }
  }
  if(valle){
    Object.assign(P,{tobiasHablo:true,portonValle:true,jefeValle:true,campana:true,mancha:["Ramiro","Lennon","Neytan"]});
    VALLE.cerrar(false);VALLE.abrir(1);aplicarActos2();
    for(const b of JEFE.lista){b.faro.visible=b.g.visible=false;b.g.userData.oculto=true;}
    for(const f of MAS.sueltas){f.g.visible=false;f.g.userData.oculto=true;}
    for(const p of KER.puestos)p.g.userData.cartel.visible=false;
    acto4.tobias.userData.cartel2.visible=false;
    for(const c of acto4.chicos)c.g.userData.cartel.visible=false;
  }
  if(montes){
    P.lapiz=true;P.alenaHablo=true;aplicarActos2();
    for(const b of JEFE.lista)b.faro.visible=false;
    for(const f of MAS.sueltas){f.g.visible=false;f.g.userData.oculto=true;}
    for(const b of JEFE.lista){b.g.userData.oculto=true;b.g.visible=false;}
  }
  if(bosque){
    for(const e of MAS.ENC)for(const c of e.cosas){c.m.userData.oculto=true;c.m.visible=false;}
    for(const b of JEFE.lista){b.g.userData.oculto=true;b.g.visible=false;}
    acto2.puente.visible=acto2.martina.visible=true;
    puenteRoto.visible=acto2.faroPuente.visible=false;
    for(const o of acto2.letras){o.m.visible=true;o.faro.visible=false;}
  }
  const cuentos=acto2.letras.map(o=>{
    const a=Math.atan2(o.x-o.sx,o.z-o.sz);
    return [o.dicho.replace(",",""),o.sx,o.sz,a-.38,12.05,2.05,2.88,.22];
  });
  const torre=new URLSearchParams(location.search).get("paseo")==="torre";
  const [tx,tz]=TORRE;
  const paradas=torre?[
    ["La Torre del Timbre",tx,tz,Math.atan2(-46-tx,-184-tz),157,51,63,.28,-1],
    ["Las dos llaves",...DUN.PUERTA,Math.atan2(-46-tx,-184-tz),13,3.7,4.16,.22,-1],
    ["Patio de los relojes",-150,148,.25,21,3,9.6,.36,0],
    ["La escalera musical",-150,147,-.76,19,4,8.88,.28,0,true],
    ["Terraza de las palabras",-150,150,0,16,1,14,.28,1],
    ["El desafío de Kira",-150,149,.24,16.6,2.1,7,.35,2],
    ["El corazón del reloj",-150,142.3,.26,8.7,4.8,5.9,.38,2]
  ]:lago?[
    ["La Laguna de los Colores",262,-48,-1.11,52,3.2,33,.35],
    ["El muelle de Lucía",224,-48,-1.56,16.5,3.84,4.4,.18],
    ["Cinco saltos de color",244,-48,-.34,19,.43,15,.25],
    ["Michi y su tesoro",261.67,-48.72,-1.67,5.52,1.41,2.1,.32],
    ["La cascada de espuma",279,-67,-.82,27,5.66,7.42,.36],
    ["Los peces saltarines",251,-35,-1.65,12,1.05,4.5,.33],
    ["El faro de la isla",263,-47,-1.09,23,6.2,7.41,.56]
  ]:villa?[
    ["El Pueblo del Guardapolvo",-215,-45,.52,60,3.6,44,.36],
    ["La fuente del Sol",-215,-45,.54,15,3.7,5.5,.34],
    ["La panadería",-204,-74,-.21,19.4,4.32,6.1,.09],
    ["La librería",-244,-53,0,19.4,4.32,6.1,-.088],
    ["La juguetería",-193,-17,Math.PI+.03,19.4,4.32,6.1,.084],
    ["La escuela primaria",-218,-11,Math.PI,31,8.3,11.5,.16],
    ["El tren del pueblo",-215,-88.5,.36,26,8,12.5,-.25]
  ]:valle?[
    ["El patio de Santino",62,-129,.36,46,4.25,24,.31],
    ["El portón del arcoíris",71.9,-110.85,.52,15.7,4.11,4.36,-.27],
    ["La escuela",62,-153,.19,28.5,8.52,11.47,-.36],
    ["La vuelta al mundo",36.7,-136,.82,27.8,9.31,10.9,.36],
    ["El tobogán doble",86.36,-130,.59,20,5,7.36,.39],
    ["La feria de los chicos",68,-142,-.41,10.4,2.21,3.02,.36],
    ["La pista de la mancha",62,-128,-.35,17.1,0,35,.39]
  ]:montes?[
    ["Las cumbres de Alena",142,-193,-.39,49,4,23,.25],
    ["El puente del lápiz",130,-158,-.46,18.6,1.84,3.27,.065],
    ["El refugio del reloj",156,-178,-1.18,21.6,5.63,7.4,.26],
    ["La cascada de cristal",127,-208,.76,17.8,5.3,6.1,-.29],
    ["El camino de los diez",142,-197,1.01,21.7,.38,34,-.46],
    ["El Gólem Contador",140,-181,.71,10,2.56,3.21,.33],
    ["El salto al tesoro",179,-192,.57,26,3,12,.33]
  ]:bosque?[
    ["El puente de lápices",-110,-172.54,1.36,21,3.89,5.21,.26],
    ["La biblioteca de Martina",BIBLIO[0],BIBLIO[1],1.36,30.5,9.05,10.3,-.284],
    ...cuentos
  ]:[
    ["La pradera de la familia",-5,-30,.10,36,5.3,14,.16],
    ["El taller de Papá",4,-35,.115,17,3.45,6,.34],
    ["La casa de Mamá",-26,-34,1.7,16,3.63,5.8,.42],
    ["El molino",-50,-66,.84,18,4.6,6.3,-.34],
    ["La casa de la abuela",-31,-86.5,-.36,15.7,3.37,5.27,-.38],
    ["El mirador del abuelo",46,-86,-.76,22,6.62,9.9,.35],
    ["El reloj del Tío",14.5,-118.5,-.85,23.5,7.6,11,-.27],
  ];
  document.title=torre?"La Torre del Timbre · Santino":lago?"Laguna de los Colores · Santino":villa?"Pueblo del Guardapolvo · Santino":valle?"Valle del Recreo · Santino":montes?"Montañas de los Números · Santino":bosque?"Bosque de las Letras · Santino":"Paseo por la pradera · Santino";
  document.body.insertAdjacentHTML("beforeend",`<style>
    #paseo{position:fixed;inset:0;z-index:120;pointer-events:none;font:bold clamp(14px,1.3vw,22px) 'Trebuchet MS',system-ui,sans-serif;
      background:linear-gradient(#10233585,transparent 18%,transparent 67%,#081c35cc);color:#fff3c9}
    #paseo a,#paseo button{cursor:pointer;pointer-events:auto;color:#fff2c2;background:#152e40ed;border:2px solid #ffc768;
      border-radius:3em;box-shadow:0 3px #643622;display:flex;align-items:center;justify-content:center;font:inherit;min-width:44px;min-height:44px}
    #paseo button:hover,#paseo a:hover{background:#226372}
    #paseo a{position:absolute;right:max(3vw,env(safe-area-inset-right));top:max(4vh,env(safe-area-inset-top));padding:0 1em;text-decoration:none}
    #paseo nav{display:flex;align-items:center;position:absolute;bottom:max(4vh,env(safe-area-inset-bottom));left:max(4vw,env(safe-area-inset-left));right:max(4vw,env(safe-area-inset-right));justify-content:space-between;gap:10px}
    #paseo #tituloPaseo{flex:auto;text-align:center;text-shadow:0 2px 1px #682f22,0 3px 9px #131934; font:700 clamp(19px,3.8vw,51px)/1.06 Georgia,serif}
    #paseo #tituloPaseo small{display:block;font:800 clamp(11px,1.23vw,19px) system-ui;letter-spacing:.11em;color:#fff7cb;margin-bottom:.36em}
    #paseo nav button{font-size:28px;width:1.75em;height:1.75em}
    #paseo #automatico{position:absolute;left:max(3vw,env(safe-area-inset-left));top:max(4vh,env(safe-area-inset-top));padding:0 1.1em}
    #paseo a#otroPaseo{left:50%;right:auto;transform:translateX(-50%);white-space:nowrap}
    #paseo #ecoDemo{position:absolute;top:max(4vh,env(safe-area-inset-top));left:62%;transform:translateX(-50%);background:#873845;padding:0 13px;white-space:nowrap}
    #paseo.conEco a#otroPaseo{left:38%}
    @media(max-width:939px){#paseo #ecoDemo{left:auto;right:max(3vw,env(safe-area-inset-right));top:calc(max(4vh,env(safe-area-inset-top)) + 54px);transform:none;font-size:13px}#paseo.conEco a#otroPaseo{left:50%}}
    @media(max-width:565px){#paseo.conEco a#otroPaseo{left:max(3vw,env(safe-area-inset-left));transform:none;font-size:13px}#paseo #ecoDemo{padding:0 8px}#paseo a#otroPaseo{top:calc(max(4vh,env(safe-area-inset-top)) + 55px)}}
    #paseo #progreso{position:absolute;bottom:0;left:0;height:4px;width:100%;background:#ffd072;transform-origin:left}
  </style>
  <div id="paseo"><button id="automatico"></button><a id="otroPaseo" href="${torre?'?paseo':lago?'?paseo=torre':villa?'?paseo=laguna':valle?'?paseo=pueblo':montes?'?paseo=valle':bosque?'?paseo=montes':'?paseo=bosque'}">${torre?'Ver la pradera':lago?'Ver la torre':villa?'Ver la laguna':valle?'Ver el pueblo':montes?'Ver el valle':bosque?'Ver las montañas':'Ver el bosque'}</a><a href="./">Ir al menú</a>
    <nav><button aria-label="Anterior">‹</button><div id="tituloPaseo" aria-live="polite"></div><button aria-label="Siguiente">›</button></nav>
    <div id="progreso"></div>
  </div>`);
  const panel=document.getElementById("paseo"),cartela=document.getElementById("tituloPaseo"),auto=document.getElementById("automatico"),barra=document.getElementById("progreso");
  const [prev,next]=panel.querySelectorAll("nav button");
  const poco=matchMedia("(prefers-reduced-motion:reduce)").matches;
  let indice=0,tomaT=0,rueda=!poco;
  function actualizarBoton(){auto.textContent=rueda?"Ⅱ  Pausar paseo":"▶  Seguir paseo";}
  function vista(dt){
    if(rueda&&!pausa)tomaT+=dt;
    if(tomaT>7.7){ver(indice+1);return;}
    const [,foco,z,a,d,h,y,delta]=paradas[indice];
    const sigue=villa&&indice===6;
    PUEBLO.paseoTren.pos=sigue?18+tomaT*4.1:null;
    const x=sigue?foco+PUEBLO.paseoTren.pos-35:foco;
    const p=suave(Math.min(1,tomaT/7.7)),giro=a+(p*2-1)*delta;
    const dist=d*(1-((villa||torre) ? .04 : .11)*p);
    const altura=torre?(DUN.pisos[paradas[indice][8]]?.y??2):lago?AGUA:valle?NIVEL_PATIO:montes?COTA:hT(x,z);
    cine.mira.set(x,altura+h,z);
    const grua=torre||lago||bosque&&indice>=2 ? .22-.35*p:1.15-2.38*p;
    cine.pos.set(x+Math.sin(giro)*dist,altura+y+grua,z+Math.cos(giro)*dist);
    barra.style.transform="scaleX("+tomaT/7.7+")";
  }
  function ver(i) {
    indice=(i+paradas.length)%paradas.length;
    if(torre)DUN.vista(paradas[indice][8],!!paradas[indice][9]);
    const [nombre,x,z]=paradas[indice]; J.x=x;J.z=z;
    santino.position.set(x,hT(x,z),z);
    tomaT=poco?3.85:0;vista(0);
    camera.position.copy(cine.pos);cine.miraAhora.copy(cine.mira);
    cartela.innerHTML='<small>'+(torre?'TORRE DEL TIMBRE':lago?'LAGUNA DE LOS COLORES':villa?'PUEBLO DEL GUARDAPOLVO':valle?'VALLE DEL RECREO':montes?'MONTAÑAS DE LOS NÚMEROS':bosque?'BOSQUE DE LAS LETRAS':'LA PRADERA')+' &nbsp; · &nbsp; 0'+(indice+1)+' / 0'+paradas.length+'</small>'+nombre;
    if(!poco)cartela.animate([{opacity:0,transform:"translateY(8px)"},{opacity:1,transform:"none"}],{duration:460});
  }
  auto.onclick=()=>{rueda=!rueda;actualizarBoton()};
  prev.onclick=()=>ver(indice-1);next.onclick=()=>ver(indice+1);
  window.addEventListener("keydown",e=>{
    if(e.key==="Escape")location.assign("./");
    if(e.code==="ArrowRight")next.click();
    if(e.code==="ArrowLeft")prev.click();
    if(e.code==="Space"&&!e.target.closest?.("button,a")){e.preventDefault();auto.click();}
  });
  if(torre||villa||lago){
    const btn=document.createElement("button");
    btn.id="ecoDemo";panel.classList.add("conEco");btn.textContent=torre?"Subir la torre":lago?"Rescatar a Michi":"Jugar con Juana";
    btn.onclick=()=>location.assign(torre?"?mision=torre":lago?"?mision=michi":"?mision=juana");panel.append(btn);
  }
  if(valle){
    const eco=document.createElement("button");
    eco.id="ecoDemo";panel.classList.add("conEco");eco.textContent="♫  Jugar a las campanas";

    eco.onclick=()=>RECREO.probar();panel.append(eco);
  }
  actualizarBoton();ver(0);actualizarPaseo=vista;
}


if(VISITA&&!VISITA_CINE){
  document.title=DEMO_TORRE?"El reloj de Santino":DEMO_LAGUNA?"El rescate de Michi · Santino":"Las tres pelotitas de Juana · Santino";
  arrancar();pintarEstrellas();SENDEROS.mostrar();
  for(const ev of ["pointerdown","keydown"])addEventListener(ev,MENU.despertar,{once:true});
  const salir=document.createElement("a");
  salir.textContent="‹  Volver al paseo";salir.href=DEMO_TORRE?"?paseo=torre":DEMO_LAGUNA?"?paseo=laguna":"?paseo=pueblo";
  salir.style.cssText="pointer-events:auto;position:fixed;left:50%;transform:translateX(-50%);bottom:max(2vh,env(safe-area-inset-bottom));z-index:6;border:2px solid #ffc768;border-radius:22px;background:#152e40e6;padding:10px 16px;color:#fff2c2;font:700 14px system-ui;text-decoration:none;white-space:nowrap";
  if(DEMO_LAGUNA||DEMO_TORRE){
    salir.style.left="31%";salir.textContent="‹  Paseo";salir.setAttribute("aria-label","Volver al paseo");
  }
  hud.append(salir);
  if(DEMO_TORRE)document.head.insertAdjacentHTML("beforeend","<style>body.cine #hud a{visibility:hidden}</style>");
}

if(VISITA_CINE){
  document.title="El dibujo de Santino · Cuento";
  const cap=new URLSearchParams(location.search).get("cine");
  if(cap==="tutorial")P.intro=true;

  arrancar();
  for(const ev of ["pointerdown","keydown"])addEventListener(ev,MENU.despertar,{once:true});
  const salir=document.createElement("a");
  salir.id="volver-cuento";salir.href="./";salir.textContent="‹  Menú";
  document.body.append(salir);
}
