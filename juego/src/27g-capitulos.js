// Una página del cuaderno por zona. La misión activa deriva de los logros,
// no del orden en el que el jugador pasea por el mapa.
const RUTA = (() => {
  const etapas = [
    ["cueva","El primer dibujo","Tutorial","lu_cueva","Aprendé a saltar y a pedirles ayuda a Kira y Lola.",11,30],
    ["pradera","La pradera","1","lu_casa","Ayudá a tu familia y armá tu equipo de aventura.",36,24],
    ["bosque","Bosque de letras","2","lu_bosque","Cruzá los lápices y buscá las vocales con Martina.",62,32],
    ["montes","Las montañas","3","lu_montes","Ayudá a Alena a recuperar los diez números.",88,24],
    ["valle","El recreo","4","lu_valle","Jugá con Tobías y sus amigos en la kermés.",88,72],
    ["pueblo","El pueblo","5A","lu_escuela","Ayudá a Juana para conseguir una llave.",62,74],
    ["laguna","La laguna","5B","lu_laguna","Saltá de hoja en hoja para encontrar la otra llave.",36,69],
    ["torre","La torre","6","lu_torre","Resolvé los tres pisos y hacé sonar el timbre.",11,74]
  ];
  const titulos=["La cueva de los crayones","La pradera de la familia",...etapas.slice(2).map(([id])=>ZONAS.find(z=>z.id===id).nombre)];
  const listo=i=>!![P.tut,P.fin1,P.lapiz,P.regla,P.campana,P.llavePueblo,P.llaveLaguna,P.final][i];
  const actual=()=>DEMO_LAGUNA?6:DEMO_JUANA?5:!P.tut?0:!P.fin1?1:!P.lapiz?2:!P.regla?3:!P.campana?4:llavesTorre()?7:siguienteLlave()==="laguna"?6:5;
  const habilitado=i=>i===0 || listo(i) || i===actual() || ((i===5||i===6)&&P.campana);
  const numero=i=>i===0?"Tutorial":"Capítulo "+etapas[i][2];
  const foto=i=>"hud/"+etapas[i][3]+".webp";
  document.head.insertAdjacentHTML("beforeend",`<style>
    #cuaderno,#ir-ruta,#pagina { font-family:"Trebuchet MS",system-ui,sans-serif; }
    #cuaderno { position:fixed; z-index:109; inset:0; display:grid; place-items:center; background:#152236b8; backdrop-filter:blur(5px); pointer-events:auto; }
    #cuaderno[hidden],#ir-ruta[hidden],#pagina[hidden] { display:none!important; }
    #cuaderno .papel {
      --u:min(.97vw,1.86vh,11px); position:relative; width:calc(var(--u)*95); height:calc(var(--u)*49); box-sizing:border-box;
      background:linear-gradient(95deg,#fff0c4,#fffae5 44%,#ffedbf 52%,#fff6dd 67%,#ffedbd);
      color:#522f25; border:calc(var(--u)*.65) solid #8d4e2a; border-radius:calc(var(--u)*3);
      box-shadow:0 4px 0 #482935,0 9px 28px #15091a6b,inset 0 0 0 3px #d79849; overflow:hidden; animation:hudFunde .24s ease-out;
    }
    #cuaderno h2 { margin:0; text-align:center; font:bold calc(var(--u)*3.35)/1 Georgia,serif; padding-top:calc(var(--u)*1.6); }
    #cuaderno button,#ir-ruta { cursor:pointer; font-family:inherit; font-weight:800; color:inherit; outline-offset:3px; pointer-events:auto; }
    #cuaderno .islas { position:absolute; left:2%; right:2%; top:12%; height:65%; border-radius:calc(var(--u)*2);
       background:radial-gradient(ellipse at center,#c2e2bc88,transparent 74%),repeating-linear-gradient(0deg,#77a3a01a 0 1px,transparent 1px calc(var(--u)*2.9)); }
    #cuaderno svg { width:100%; height:100%; position:absolute; inset:0; overflow:visible; }
    #cuaderno .punto { position:absolute; transform:translate(-50%,-50%); background:none; border:0; padding:0; font-size:calc(var(--u)*2.2); white-space:nowrap; line-height:1.2; }
    #cuaderno .punto .icono { display:block; width:calc(var(--u)*8.5); height:calc(var(--u)*8.5); margin:0 auto; border-radius:50%; position:relative; background:#f3e7bd; box-shadow:0 2px 0 2px #a97c4d; }
    #cuaderno .punto img { object-fit:contain; width:93%; height:93%; filter:drop-shadow(0 2px 1px #54302759); }
    #cuaderno .punto .texto { margin-top:calc(var(--u)*.48); display:block; background:#fff1c9; padding:0 .28em; border-radius:1em; }
    #cuaderno .punto i { position:absolute; right:-12%; bottom:0; border-radius:2em; font:800 calc(var(--u)*1.95)/1.5 system-ui; min-width:1.6em; color:white; background:#713c29; border:2px solid #fff0bf; }
    #cuaderno .punto.futuro .icono { filter:grayscale(.85); opacity:.73; }
    #cuaderno .punto.hecha i { background:#257550; }
    #cuaderno .punto.voy .icono { background:#ffda73; box-shadow:0 0 0 3px #fff8cf,0 0 0 6px #d5751f; }
    #cuaderno .punto[aria-pressed="true"] .texto { color:white; background:#285463; }
    #cuaderno .pie { position:absolute; bottom:2%; left:2%; right:2%; box-sizing:border-box; background:#fffcddc4; border-top:2px dashed #bb875080; padding:calc(var(--u)*1.1) calc(var(--u)*1.6); display:flex; align-items:center; gap:calc(var(--u)*1.2); height:20%; }
    #cuaderno .pie div { flex:1; line-height:1.25; font-size:calc(var(--u)*2.2); }
    #cuaderno .pie strong { color:#17605a; display:block; font-size:calc(var(--u)*2.3); }
    #cuaderno .pie button,#cerrar-ruta { border:2px solid #ffda86; box-shadow:0 2px 0 1px #633620; background:#206e64; color:white; padding:.54em 1em; font-size:calc(var(--u)*2); border-radius:1.4em; }
    #cuaderno .pie button.guia { background:#215589; font-weight:bold; min-height:42px; }
    #cuaderno .pie button.guia.rosa { background:#983c69; }
    #cuaderno #cerrar-ruta { position:absolute; top:2%; right:1.4%; background:#a6412c; font-size:calc(var(--u)*2.7); padding:0; width:1.65em; height:1.65em; color:white; }
    #cuaderno .cant {position:absolute; top:4.4%;left:4%; font-size:calc(var(--u)*2.1);font-weight:bold;}
    #ir-ruta { position:absolute; z-index:2; right:max(5.7%,env(safe-area-inset-right));top:calc(var(--k)*8px); border:0; background:none; padding:0; display:grid; justify-items:center; }
    #ir-ruta img { width:calc(var(--k)*53px); height:calc(var(--k)*50px); object-fit:contain; filter:drop-shadow(0 2px 3px #48212891); }
    #ir-ruta span { font-size:calc(var(--k)*16px); background:#523124; color:#fff6cf; padding:.16em .63em; border-radius:1em; border:1px solid #fcd283; }
    #hud.conmapa #ir-ruta { right:calc(var(--k)*43px);top:calc(var(--k)*105px); }
    #hud.conmapa #ir-ruta img { display:none; }
    #hud.conmapa #ir-ruta span { min-width:calc(var(--k)*92px); }
    #hud.conmapa #mapa-aro {pointer-events:auto;cursor:pointer}
    #ir-ruta { transition:opacity .5s; } #ir-ruta.guardado { opacity:0; pointer-events:none; }
    body.cine #ir-ruta {display:none}
    #pagina {position:fixed;z-index:8;pointer-events:none;left:50%;top:10%;transform:translateX(-50%);text-align:center;color:white;text-shadow:0 3px 5px #291327; width:max-content;max-width:85%;transition:opacity .4s;}
    #pagina b {font-size:clamp(11px,1.6vw,18px);text-transform:uppercase;letter-spacing:.17em;display:inline-block;background:#382530eb;border-radius:22px;color:#ffdb83;padding:.22em 1.1em;border:1px solid #ffcc70;}
    #pagina div {font:700 clamp(22px,4.1vw,52px)/1.2 Georgia,serif;-webkit-text-stroke:.5px #442535;}
    #pagina img {display:block;margin:0 auto 3px;width:12vh;height:12vh;object-fit:contain;filter:drop-shadow(0 4px 4px #33133799)}
    #rotulo {top:1.5vh; font-size:clamp(13px,3.9vh,23px);}
    body:not(.cine) #rotulo {
      top:calc(122px * var(--k)); margin:auto; width:fit-content; max-width:58vw;
      background:#17324bea; color:#fff5cf; border:1px solid #ffda8d; border-radius:1.2em;
      padding:.24em .9em; font-size:clamp(12px,3.4vh,19px); text-shadow:0 1px 2px #17223e;
    }
    #hud[data-paso] #b-pausa {right:15%}
    #hud.conmapa #ir-ruta span {padding:.42em .5em;}
    body.cine #saltar {display:none}
    body.cine.inicio-cine #saltar {display:block}
    @media (max-aspect-ratio: 17/10) {
      #hud[data-paso] #b-pausa {right:7%}
      #guardando:not(.error) {top:auto; bottom:8%;right:38%}
    }
    #p-botones {gap:calc(var(--k)*16px)}
  </style>`);
  hud.insertAdjacentHTML("beforeend", '<button hidden id="ir-ruta" aria-label="Ver capítulos"><img alt=""><span></span></button>');
  document.body.insertAdjacentHTML("beforeend",`
    <div id="pagina" hidden><img alt=""><b></b><div></div></div>
    <div id="cuaderno" hidden role="dialog" aria-modal="true" aria-label="Mis capítulos">
    <div class="papel"><h2>Mi aventura</h2><span class="cant"></span>
      <div class="islas">
        <svg viewBox="0 0 900 310" preserveAspectRatio="none" aria-hidden="true">
          <path d="M99 80 Q184 12 324 63 T558 88 T792 64 C915 67 905 206 792 210 Q666 270 558 216 T324 200 Q197 259 99 218" stroke="#b57b38" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 12" fill="none"/>
        </svg>
        ${etapas.map(([id,nombre,n,ic,desc,x,y],i)=>`<button type="button" class="punto" data-isla="${i}" style="left:${x}%;top:${y}%"><span class="icono"><img src="${foto(i)}" alt=""><i></i></span><span class="texto">${nombre}</span></button>`).join("")}
      </div>
      <div class="pie"><div aria-live="polite"><strong></strong><span></span></div><button id="seguir-ruta">Seguir</button></div>
      <button id="cerrar-ruta" aria-label="Cerrar capítulos">×</button>
    </div></div>`);
  const boton=document.getElementById("ir-ruta"), papel=document.getElementById("cuaderno"), pagina=document.getElementById("pagina");
  const puntos=Array.from(papel.querySelectorAll(".punto"));
  const seguir=document.getElementById("seguir-ruta");
  const guiar=i=>!VISITA && (i===5 || i===6) && P.campana && !llavesTorre() && !listo(i);
  let elegido=0, desdePausa=false, anterior=-1, cartelN=0, abierto=false;
  function elegir(i) {
    elegido=i;
    puntos.forEach((p,j)=>{
      p.className="punto "+(listo(j)?"hecha":j===actual()?"voy":habilitado(j)?"":"futuro");
      p.querySelector("i").textContent=listo(j)?"✓":j?etapas[j][2]:"★";
      p.setAttribute("aria-pressed",String(j===i));
    });
    papel.querySelector(".cant").textContent=etapas.filter((_,j)=>listo(j)).length+" de 8 lugares";
    const estado=listo(i)?"Completado":i===actual()?"En curso":habilitado(i)?"Disponible":"Más adelante";
    papel.querySelector("strong").textContent=numero(i)+" · "+estado;
    const guia=guiar(i);
    seguir.classList.toggle("guia",guia);
    seguir.classList.toggle("rosa",guia&&i===6);
    seguir.textContent=guia ? (i===5?"★ Guiame al Pueblo":"★ Guiame a la Laguna") : "Seguir";
    papel.querySelector(".pie span").textContent=guia
      ? (i===5?"Juana te da la llave azul. Buscá sus tres pelotas.":"La llave rosa está en el faro. Hablá con Lucía en el muelle.")
      : i===actual()&&!P.final ? pintarObjetivo.t || etapas[i][4] : etapas[i][4];
  }
  function abrir() {
    if (!jugando || cine.activa || pausa || dlg.abierto || tienda.abierta || abierto) return;
    desdePausa=PAUSA.abierta;
    if(!desdePausa) PAUSA.abrir();
    document.getElementById("pausa-pan").style.visibility="hidden";
    abierto=true; elegir(actual()); papel.hidden=false;
    soltarControles();
  }
  function cerrar(seguir) {
    papel.hidden=true; abierto=false;
    document.getElementById("pausa-pan").style.visibility="";
    if (seguir || !desdePausa) PAUSA.cerrar();
    soltarControles();
  }
  function confirmar() {
    const guiarAhora=guiar(elegido);
    cerrar(true);
    if(!guiarAhora)return;
    const destino=etapas[elegido][0];
    if(P.guiaLlave!==destino){P.guiaLlave=destino;guardar();}
    pintarEstrellas(); SENDEROS.mostrar();
    decir(destino==="pueblo"?"¡Seguí las estrellas hasta Juana!":"¡Seguí las estrellas hasta la laguna!");
  }
  boton.addEventListener("click",abrir);
  document.getElementById("mapa-aro").addEventListener("click",abrir);
  papel.addEventListener("click",e=>{
    const p=e.target.closest("[data-isla]");
    if (p) { elegir(+p.dataset.isla); tocarSon("ui_abrir"); }
    else if(e.target.id==="seguir-ruta") confirmar();
    else if(e.target===papel||e.target.id==="cerrar-ruta") cerrar(false);
  });
  addEventListener("keydown", e=>{
    if(!abierto && (e.code!=="KeyM" || !jugando || dlg.abierto || cine.activa || tienda.abierta))return;
    e.preventDefault(); e.stopImmediatePropagation(); if(e.repeat)return;
    if(!abierto) abrir();
    else if(["Escape","KeyM","KeyP"].includes(e.code))cerrar(false);
    else if(["Space","Enter"].includes(e.code))confirmar();
    else if(["ArrowRight","KeyD","ArrowDown"].includes(e.code))elegir((elegido+1)%8);
    else if(["ArrowLeft","KeyA","ArrowUp"].includes(e.code))elegir((elegido+7)%8);
  },true);
  function mandoRuta(r){
    if(r(1)||r(9))cerrar(false);
    else if(r(0))confirmar();
    else if(r(15))elegir((elegido+1)%8);
    else if(r(14))elegir((elegido+7)%8);
  }
  function titulo(i,tiempo=2800) {
    const n=++cartelN;
    pagina.hidden=false; pagina.style.opacity=1;
    pagina.querySelector("img").src=foto(i);
    pagina.querySelector("b").textContent=numero(i);
    pagina.querySelector("div").textContent=titulos[i];
    pagina.animate([{opacity:0,transform:"translate(-50%,12px)"},{opacity:1,transform:"translate(-50%,0)"}],{duration:470});
    setTimeout(()=>{if(cartelN===n) pagina.style.opacity=0;},tiempo);
  }
  function tick() {
    const i=actual();
    boton.hidden=!jugando||enCueva||pausa||cine.activa||dlg.abierto||tienda.abierta||!!KER.juego||!!JEFE.activo||DUN.dentro||!!batalla;
    if(boton.hidden) return;
    // el cartelito del capítulo se ve unos segundos cuando cambia y después deja lugar; en Pausa siempre está Capítulos
    const ahora=performance.now(); if(tick.id!==i){tick.id=i;tick.hasta=ahora+8000;} boton.classList.toggle("guardado",ahora>tick.hasta);
    hud.classList.toggle("conmapa",!!P.mapa);
    if(anterior!==i || boton.dataset.fin!==String(P.final)) {
      boton.querySelector("img").src=foto(i);
      boton.querySelector("span").textContent=P.final?"Mi aventura":"Cap. "+etapas[i][2];
      boton.dataset.fin=String(P.final); anterior=i;
    }
  }
  return {abrir,tick,mandoRuta,titulo,actual, indice:id=>etapas.findIndex(e=>e[0]===id),get abierta(){return abierto;}};
})();
