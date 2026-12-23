// Postales de la aventura. La pausa mantiene quieto el mundo y la cámara de juego.
const FOTO = (() => {
  document.body.insertAdjacentHTML("beforeend", `
    <style>
      #foto {
        --b:clamp(44px,12vh,64px);
        position:fixed; inset:0; margin:0; width:100%; height:100%; max-width:none; max-height:none;
        box-sizing:border-box; border:0; overflow:hidden; color:#fff3cc;
        background:radial-gradient(#75cbbe22 1px, transparent 1.6px) 0 0/16px 16px,
          radial-gradient(ellipse at 48% 38%,#226379,#092438 85%);
        font:bold clamp(13px,3.5vh,20px) "Trebuchet MS",sans-serif;
        padding:max(8px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));
      }
      #foto[open] {display:grid;grid-template-columns:1fr minmax(0,8fr) 1fr;grid-template-rows:minmax(0,1fr) auto;gap:8px;align-items:center}
      #foto section {display:flex;flex-direction:column;align-items:center;gap:clamp(12px,5vh,44px)}
      #foto button,#foto a {display:grid;place-items:center; min-width:var(--b);min-height:var(--b);
        padding:0 .65em;box-sizing:border-box;border:2px solid #ffdd8c;box-shadow:0 3px #75391e,0 5px 8px #05182980;
        color:#fff7d9;background:linear-gradient(#287688,#15465f);border-radius:1.25em;font:inherit;text-decoration:none;cursor:pointer}
      #foto button:active,#foto a:active {transform:translateY(2px)}
      #foto button[aria-pressed="true"],#foto a {background:linear-gradient(#ffea98,#ffa932);color:#583015}
      #foto #f-volver {width:calc(var(--b)*1.35);height:calc(var(--b)*1.35);padding:0;border:0;box-shadow:none;border-radius:50%;background:url(hud/bt_volver.webp) center/contain no-repeat}
      #foto .zoom {border-radius:50%;padding:0;font-size:calc(var(--b)*.65);line-height:1}
      #foto #disparo {background:radial-gradient(circle at 40% 26%,#ffae7d,#e14932 64%);width:calc(var(--b)*1.3);
        height:calc(var(--b)*1.3);border-radius:50%;box-shadow:0 0 0 4px #fff5da,0 4px 0 5px #754628; border:3px solid #7b291d}
      #disparo svg {width:calc(var(--b)*.7)}
      #foto figure {width:100%;height:100%;margin:0;display:grid;place-items:center;min-height:0;min-width:0;grid-template:100% / 100%}
      #foto canvas,#foto img {max-width:100%;max-height:100%;box-shadow:0 5px 14px #041d30b0;object-fit:contain}
      #foto canvas {touch-action:none;cursor:grab}
      #foto canvas:active {cursor:grabbing}
      #foto img {-webkit-touch-callout:default;user-select:auto;-webkit-user-select:auto}
      #foto [hidden], #foto.lista .ajustar, #foto:not(.lista) .resultado {display:none}
      #foto footer {grid-column:1/-1;text-align:center;line-height:1.25;padding:0 0 .3em}
      @media(max-width:740px){#foto[open]{grid-template-columns:68px minmax(0,1fr) 68px;gap:4px}}
      @media ${celularVertical.media}{
        #foto[open] {grid-template-columns:1fr;grid-template-rows:auto 1fr auto auto;--b:46px;font-size:16px}
        #foto section {flex-direction:row;justify-content:center}
        #foto:not(.lista) .ajustar,#foto:not(.lista) footer {display:none}
        #foto:not(.lista)::after {content:"Girá el celu para encuadrar";text-align:center;padding-bottom:12vh}
      }
    </style>
    <dialog id="foto" aria-label="Foto de la aventura">
      <section>
        <button id="f-volver" aria-label="Volver"></button>
        <button class="ajustar" id="f-frente">Frente</button>
        <button class="ajustar" id="f-postal" aria-pressed="true">Postal</button>
        <button class="resultado" id="f-otra">Otra</button>
      </section>
      <figure>
        <canvas aria-label="Arrastrá para girar la cámara"></canvas>
        <img id="foto-lista" class="resultado" alt="Tu foto de Santino">
      </figure>
      <section>
        <button class="ajustar zoom" id="f-mas" aria-label="Acercar">+</button>
        <button class="ajustar" id="disparo" aria-label="Sacar foto">
          <svg viewBox="0 0 40 40" fill="#fff9d7" aria-hidden="true"><path fill-rule="evenodd" d="M4 11H12L15 6H25L28 11H36Q39 11 39 14V31Q39 34 36 34H4Q1 34 1 31V14Q1 11 4 11M20 13a9 9 0 1 0 .01 18A9 9 0 0 0 20 13"/><circle cx="20" cy="22" r="6"/></svg>
        </button>
        <button class="ajustar zoom" id="f-menos" aria-label="Alejar">−</button>
        <a class="resultado" download="Santino.png">Guardar</a>
      </section>
      <footer aria-live="polite"></footer>
    </dialog>`);
  const panel=document.getElementById("foto"), el=s=>panel.querySelector(s);
  const papel=el("canvas"), ctx=papel.getContext("2d"), copia=el("img"), guardar=el("a");
  const dedos=new Map(), foco=new THREE.Vector3(), camara=camera.clone();
  const pista="Arrastrá para girar · Usá dos dedos para acercar";
  let giro, altura, distancia, postal=true, cuadro=0, url=null, toma=0;
  let interiorFrente=true;
  function ubicar(){
    const r=distancia*Math.cos(altura), dx=Math.sin(giro), dz=Math.cos(giro);
    const h=CASAS.activa?r:distanciaCamara(foco.x,foco.z,foco.y,dx,dz,r);
    let x=foco.x+h*dx,z=foco.z+h*dz,y=foco.y+distancia*Math.sin(altura);
    if(CASAS.activa){
      x=THREE.MathUtils.clamp(x,-4.55,4.55);
      z=Math.max(-3.07,z);y=THREE.MathUtils.clamp(y,.42,4.32);
    }else if(enCueva){
      x=THREE.MathUtils.clamp(x,CUE.x-5.1,CUE.x+5.1);
      z=Math.min(CUE.z+6.8,z);y=THREE.MathUtils.clamp(y,CUE.y+.36,CUE.y+6.6);
    }else y=Math.max(y,hT(x,z)+.36);
    camara.position.set(x,y,z);camara.lookAt(foco);
    camara.aspect=lienzo.width/lienzo.height;camara.fov=44;camara.updateProjectionMatrix();
  }
  function imprimir(){
    const w=lienzo.width,h=lienzo.height, u=h/400;
    const margen=postal?Math.round(u*10):0;
    const ancho=w+margen*2,alto=h+(postal?Math.round(66*u):0);
    if(papel.width!==ancho)papel.width=ancho;
    if(papel.height!==alto)papel.height=alto;
    if(postal){ctx.fillStyle="#fff3cf";ctx.fillRect(0,0,ancho,alto);}
    ctx.drawImage(lienzo,margen,margen);
    if(!postal)return;
    const zona=ZONAS.find(z=>z.id===zonaActual);
    const lugar=CASAS.nombre||(enCueva?"La cueva de los crayones":zona?.nombre||"La pradera de la familia");
    ctx.save();
    ctx.translate(0,h+margen);ctx.scale(u,u);
    const a=ancho/u;
    ctx.fillStyle="#cb7336";ctx.font="bold 30px Georgia";ctx.fillText("★",15,37);
    ctx.fillStyle="#173f4d";ctx.font="bold 26px Georgia";ctx.fillText(lugar,53,36,a*.64-50);
    ctx.fillStyle="#8f4425";ctx.font="italic bold 23px Georgia";ctx.textAlign="right";
    ctx.fillText("The Legend of Santino",a-18,35,a*.31);
    ctx.restore();
  }
  function dibujar(){
    cuadro=0;
    if(!panel.open||url||celularVertical.matches)return;
    ubicar();
    const ocultos=[...AVISOS.map(a=>a.s),SENDEROS.huellas,...etiquetasMundo,...postesGuia].filter(o=>o.visible);
    const visible=santino.visible;
    try{
      // Un golpe hace parpadear a Santino. La foto siempre lo incluye.
      if(J.inmune>0)santino.visible=true;
      for(const o of ocultos)o.visible=false;
      if(CASAS.activa)CASAS.foto(camara);else LUZ.estatica(camara);
      imprimir();
    }finally{
      santino.visible=visible;
      for(const o of ocultos)o.visible=true;
    }
  }
  function actualizar(){
    el("#f-frente").textContent=deFrente()?"Paisaje":"Frente";
    distancia=THREE.MathUtils.clamp(distancia,1.9,10);
    altura=THREE.MathUtils.clamp(altura,-.22,1.22);
    if(!cuadro&&panel.open&&!url)cuadro=requestAnimationFrame(dibujar);
  }
  function limpiar(){
    toma++;dedos.clear();
    if(url)URL.revokeObjectURL(url);
    url=null;copia.removeAttribute("src");guardar.removeAttribute("href");
    papel.hidden=false;panel.classList.remove("lista");el("footer").textContent=pista;
  }
  function abrir(){
    if(panel.open||!PAUSA.abierta)return;
    soltarControles();callar();limpiar();
    foco.copy(santino.position);foco.y+=.78;
    giro=santino.rotation.y;altura=.14;distancia=3.6;
    if(CASAS.activa){interiorFrente=true;altura=.3;giro=CASAS.encuadre(foco,giro,distancia);}
    panel.showModal();actualizar();
  }
  function cerrar(){
    limpiar();panel.close();soltarControles();
    cancelAnimationFrame(cuadro);cuadro=0;
    papel.width=papel.height=1;
    if(CASAS.activa)CASAS.foto();else LUZ.estatica(camera);
  }
  function disparar(){
    if(url||!panel.open)return;
    if(cuadro){cancelAnimationFrame(cuadro);dibujar();}
    const id=++toma;
    papel.toBlob(blob=>{
      if(id!==toma||!panel.open)return;
      if(!blob){el("footer").textContent="No se pudo crear la foto. Probá de nuevo.";return;}
      url=URL.createObjectURL(blob);copia.src=guardar.href=url;
      papel.hidden=true;panel.classList.add("lista");dedos.clear();
      el("footer").textContent="Tocá Guardar o mantené apretada la foto";
      tocarSon("ui_abrir");
    },"image/png");
  }
  function deFrente(){return CASAS.activa?interiorFrente:Math.cos(giro-santino.rotation.y)>.92;}
  function frente(){
    const paisaje=deFrente();
    giro=santino.rotation.y+(paisaje?Math.PI:0);
    altura=paisaje?.33:.12;distancia=paisaje?6.4:3.6;
    if(CASAS.activa){
      interiorFrente=!paisaje;
      altura=paisaje?.52:.3;
      giro=paisaje?0:CASAS.encuadre(foco,giro,distancia);
    }
    actualizar();
  }
  function zoom(factor){distancia*=factor;actualizar();}
  function marco(){
    postal=!postal;el("#f-postal").setAttribute("aria-pressed",String(postal));actualizar();
  }
  el("#f-volver").onclick=cerrar;
  el("#f-otra").onclick=()=>{limpiar();actualizar();};
  el("#f-mas").onclick=()=>zoom(.8);
  el("#f-menos").onclick=()=>zoom(1.25);
  el("#f-frente").onclick=frente;
  el("#f-postal").onclick=marco;
  el("#disparo").onclick=disparar;
  panel.oncancel=e=>{e.preventDefault();cerrar();};
  papel.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?1.12:1/1.12);};
  papel.onpointerdown=e=>{
    if(e.button!==0||dedos.size>=2)return;
    papel.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  papel.onpointermove=e=>{
    const p=dedos.get(e.pointerId);if(!p)return;
    const x=e.clientX,y=e.clientY;
    if(dedos.size===2){
      const otro=[...dedos.values()].find(q=>q!==p);
      const d=(a,b)=>Math.max(12,Math.hypot(otro.x-a,otro.y-b));
      distancia*=d(p.x,p.y)/d(x,y);
    }else{
      const escala=3/papel.clientHeight;
      giro-=(x-p.x)*escala;altura+=(y-p.y)*escala*.5;
    }
    p.x=x;p.y=y;actualizar();
  };
  papel.onlostpointercapture=papel.onpointercancel=papel.onpointerup=e=>dedos.delete(e.pointerId);
  addEventListener("resize",()=>{
    if(!panel.open)return;
    dedos.clear();
    if(!url)actualizar();
  });
  addEventListener("keydown",e=>{
    if(!panel.open)return;
    e.stopImmediatePropagation();
    if(e.code==="Tab")return;
    if(["Space","Enter"].includes(e.code)&&e.target.matches("a,button")&&!e.repeat)return;
    e.preventDefault();
    if(["Escape","KeyP"].includes(e.code)){if(!e.repeat)cerrar();return;}
    if(url)return;
    if(e.code==="ArrowRight")giro+=.12;
    if(e.code==="ArrowLeft")giro-=.12;
    if(e.code==="ArrowUp")altura+=.06;
    if(e.code==="ArrowDown")altura-=.06;
    if(e.code==="Equal"||e.code==="NumpadAdd")return zoom(.92);
    if(e.code==="Minus"||e.code==="NumpadSubtract")return zoom(1.08);
    if(e.code==="KeyF"&&!e.repeat)return disparar();
    actualizar();
  },true);
  function mando(r){
    if(r(1)||r(9))return cerrar();
    if(url){if(r(0))el("#f-otra").click();return;}
    if(r(0))return disparar();
    if(r(2))return marco();
    if(r(3))return frente();
    if(r(4))return zoom(1.25);
    if(r(5))return zoom(.8);
    if(r(14))giro-=.3;
    else if(r(15))giro+=.3;
    else if(r(12))altura+=.12;
    else if(r(13))altura-=.12;
    else return;
    actualizar();
  }
  return {abrir,mando,get abierta(){return panel.open;}};
})();
