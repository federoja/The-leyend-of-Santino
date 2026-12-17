// Presentación de la pradera y de las otras seis regiones. Las interrupciones
// detienen la cámara y el diálogo actuales. No necesitan recargar el mundo.
const LLEGADA=(()=>{
  const breve=matchMedia("(prefers-reduced-motion:reduce)");
  let activa=null;
  const boton=document.getElementById("saltar");
  const fin=document.createElement("div");
  fin.id="fin-tutorial";fin.hidden=true;fin.setAttribute("role","status");
  fin.innerHTML='<div><img src="hud/ret_kira.webp" alt=""><img src="hud/ret_santino.webp" alt=""><img src="hud/ret_lola.webp" alt=""></div><strong>¡Tutorial completo!</strong><span>✦ &nbsp; ✦ &nbsp; ✦</span>';
  document.body.append(fin);
  document.head.insertAdjacentHTML("beforeend",`<style>
    #fin-tutorial {position:fixed;z-index:8;left:50%;top:45%;transform:translate(-50%,-50%);text-align:center;
      background:linear-gradient(140deg,#24546a,#14263b);padding:1.8vh 5vw;border-radius:25px;
      box-shadow:0 5px 0 #6b3f2d,0 17px 49px #21163377; color:#fff1be;border:3px solid #ffc764;
      pointer-events:none;white-space:nowrap}
    #fin-tutorial strong{font:700 clamp(21px,4.3vw,52px)/1.19 Georgia,serif;display:block}
    #fin-tutorial img{height:14vh;vertical-align:middle;margin:-5vh -.42vw .5vh;filter:drop-shadow(0 4px 4px #14213d66)}
    #fin-tutorial img:nth-child(2){height:19vh;position:relative;z-index:1}
    #fin-tutorial span{font-size:clamp(15px,3.4vh,32px);color:#ffcb5b}
    body.llegada.cine #saltar{display:flex;align-items:center;justify-content:center;
      min-height:38px;padding:5px 16px;color:#fff5cf;background:#172339dc;border-color:#ffcd78;z-index:100;
      top:max(2.5vh,env(safe-area-inset-top));right:max(2.5vw,env(safe-area-inset-right))}
    body.llegada.cine #dialogo{max-width:88vw;bottom:calc(max(8vh, env(safe-area-inset-bottom)) + 10px);border-color:#dab374;
      background:#fffbebfa;color:#402c2b;box-shadow:0 4px 0 #6c452b,0 8px 21px #21123442}
    body.llegada.cine #pagina{top:11%;text-shadow:0 3px 4px #2b1c39,0 0 15px #241432bf}
    @media(max-height:490px){body.llegada.cine #dialogo{font-size:clamp(14px,3.85vh,19px);width:68vw;padding-top:9px;padding-bottom:9px}}
  </style>`);
  function omitir(){
    if(!activa)return false;
    activa.cancelada=true;
    if(dlg.abierto){dlg.cola.length=0;sigLinea();}
    activa.saltar();
    return true;
  }
  addEventListener("keydown",e=>{
    if(!activa||e.code!=="Escape")return;
    e.preventDefault();e.stopImmediatePropagation();omitir();
  },true);
  function salir(){
    viajeAhora++;
    posteTaller.visible=true;
    if(NPC.papa)NPC.papa.cartelito.visible=true;
    document.body.classList.remove("llegada","cine","inicio-cine");
    cine.activa=false;cine.lugar="";pausa=false;
    boton.textContent="Saltar ⏭";fin.hidden=true;
    document.getElementById("pagina").style.opacity=0;
    fundido.style.opacity=0;rotulo("");activa=null;sinPulsos();
  }
  async function rodar(fn){
    if(activa)return;
    const token={cancelada:false};activa=token;
    const corte=Symbol("corte"),salida=new Promise(res=>token.saltar=()=>res(corte));
    const paso=async accion=>{if(await Promise.race([accion,salida])===corte || token.cancelada)throw corte};
    const esperarPlano=seg=>paso(esperar(seg*1000));
    // Curva continua con dos controles para la cámara y otros dos para su mirada.
    function arco(seg,pos,mira){
      const curva=p=>new THREE.CubicBezierCurve3(...p.map(a=>new THREE.Vector3(...a)));
      const p=curva(pos),m=curva(mira);
      const ubicar=t=>{p.getPoint(t,cine.pos);m.getPoint(t,cine.mira)};
      ubicar(breve.matches ? .55 : 0);
      camera.position.copy(cine.pos);cine.miraAhora.copy(cine.mira);
      if(breve.matches)return esperarPlano(Math.min(1.4,seg));
      return paso(tw(seg,k=>{
        if(activa===token && !token.cancelada)ubicar(suave(k));
      }));
    }
    pausa=true;cine.activa=true;cine.lugar="mundo";cartel.style.opacity=0;viajeAhora++;
    document.body.classList.add("cine","llegada");
    posteTaller.visible=false;
    if(NPC.papa)NPC.papa.cartelito.visible=false;
    boton.textContent="Omitir »";
    try {await fn({arco,paso,esperarPlano});}
    catch(e){if(e!==corte) console.error("Presentación de capítulo",e)}
    finally{salir()}
  }
  async function pradera(){
    if(activa||cueva.saliendo)return;
    cueva.saliendo=true;
    for(const el of [document.getElementById("b-salto"),elKira,elLola])el.classList.remove("titila");
    const [px,pz]=LUG.papa,py=suelo(px,pz);
    let afuera=false;
    function mundo(){
      if(afuera)return;
      afuera=true;enCueva=false;P.tut=true;delete P.pasoCueva;delete P.piedraCueva;
      Object.assign(J,{x:0,z:5,rumbo:Math.PI,alto:0,vy:0,vel:0});
      Object.assign(PK,{x:1,z:6});Object.assign(PL,{x:-1,z:6.2});
      cam.yaw=-.085;cam.pitch=.25;cam.libre=0;
      PASO2.seguro=[0,5];actualizarGuia();pintarEstrellas();guardar(true);
      if(NPC.papa)NPC.papa.p.rotation.y=Math.atan2(-px,5-pz);
    }
    await rodar(async({arco,paso,esperarPlano})=>{
      toma(CUE,[0,1.54,-25.3],[0,1.1,-29.3]);
      sonido.estrella();fundido.style.opacity=1;
      fin.hidden=false;
      if(!breve.matches)fin.animate([{opacity:0,scale:".82"},{opacity:1,scale:"1.04",offset:.72},{opacity:1,scale:"1"}],{duration:420});
      await esperarPlano(.91);mundo();
      toma(B0,[.46,1.71,9.5],[0,1.19,-1]);
      await esperarPlano(.61);fin.hidden=true;fundido.style.opacity=0;sonido.magia();
      await esperarPlano(.57);
      RUTA.titulo(1,2600);
      await arco(3.13,[[.46,1.71,9.5],[-.78,3.45,6],[-7,14.4,2],[-8.4,10.2,-8.5]],
        [[0,1.19,-1],[-.25,3,-20],[-5,3.92,-46],[3.3,2.67,-32]]);
      // Contraplano de Santino y las perritas. Las voces existentes se conservan.
      toma(B0,[-.05,1.09,1.82],[0,.659,5]);
      await paso(hablar([
        ["Santino","¡Uaaa! Las lomas, el camino, la torre con el timbre..."],
        ["Santino","¡Es mi dibujo! ¡Son las Tierras de Primaria, como me contó Martina!"]
      ]));
      const ola=NPC.papa?.ola;
      if(ola){ola.reset().setEffectiveWeight(1).fadeIn(.18).play();ola.timeScale=ola.getClip().duration/1.8;}
      await arco(1.55,[[px-3.1,py+2.5,pz+6],[px-2.4,py+2.44,pz+5.18],[px-1.81,py+1.82,pz+4.3],[px-1.31,py+1.57,pz+3.95]],
        [[px+.2,py+1.88,pz-1.95],[px+.36,py+1.41,pz-1],[px+.23,py+1.1,pz],[px+.24,py+1.04,pz]]);
      if(ola)ola.fadeOut(.32);
      await paso(hablar([["Papá","¡Santinooo! ¡Acá, en el taller! ¡Vení que te cuento dónde estás!"]]));
      await arco(1.04,[[-1,2.86,9.81],[-.73,2.7,9.63],[-.4,2.42,9.43],[-.36,2.07,9.14]],
        [[px,py+2.3,pz],[3,1.68,-16],[1.6,1.17,-5],[.26,.93,3.46]]);
    });
    mundo();cueva.saliendo=false;
    if(NPC.papa?.ola) NPC.papa.ola.fadeOut(.2);
    CAMS.ok=false;camera.position.set(-.36,2.07,9.14);
    gesticular("saludo",1.2);SENDEROS.mostrar();
    decir("💭 ¡Allá está papá! Voy por el camino hasta la luz.");
  }
  async function zona(z){
    const [cx,cz]=z.c, Y=Math.max(hT(cx,cz),0);
    const escenas={
      bosque:[acto2.martina.userData.x,acto2.martina.userData.z,7],
      montes:[148,-181,9],valle:[...VALLE.porton,9],pueblo:[...PC,12],
      laguna:[LC[0]+1.5,LC[1]-1,12],torre:[...DUN.PUERTA,17]
    };
    const [x,s,d]=escenas[z.id]||[cx,cz,12],y=suelo(x,s);
    const a=Math.atan2(J.x-cx,J.z-cz),alto=z.id==="torre", R=Math.max(40,z.r*1.06);
    function desde(x,z,h,r,o){return [x+Math.sin(a+o)*r,h,z+Math.cos(a+o)*r]}
    const ini=desde(cx,cz,Y+(alto?46:37),R*.84,.33),obj=[cx,Y+(alto?25:3),cz];
    const fin=desde(x,s,y+d*.69+2.1,d*1.25,.01),foco=[x,y+1.6,s];
    const respaldo={yaw:cam.yaw,pitch:cam.pitch,pos:camera.position.clone()};
    await rodar(async({arco,paso})=>{
      RUTA.titulo(RUTA.indice(z.id),2470);sonido.magia();
      if(z.id==="torre"){
        // Desde el campanario hasta los candados, mirando en el eje del puente.
        const rumbo=Math.atan2(x-cx,s-cz);
        const grua=(h,r,o)=>[cx+r*Math.sin(rumbo+o),h,cz+r*Math.cos(rumbo+o)];
        await arco(5.8,[grua(89,75,.58),grua(68,31,.28),grua(16,39,-.48),grua(6,24,0)],
          [[cx,68,cz],[cx,56,cz],[x,9,s],[x,5.01,s]]);
      }else if(z.id==="laguna"){
        await arco(5.8,[[224,32,-25],[251,21,-25],[250,6,-53],[221,3.9,-48]],
          [[264,5,-49],[273,5,-63],[262,2.1,-49],[232,1.2,-48]]);
      }else if(z.id==="pueblo"){
        await arco(5.3,[[-192,25,-25],[-228,18,-29],[-201,11,-49],[-177,3.1,-42]],
          [[-215,4,-47],[-218,3,-46],[-211,2,-44],[-184,1.94,-44]]);
      }else if(z.id==="valle"){
        await arco(4.2,[[34,19,-104],[42,27,-129],[75,18,-129],[79,2,-98]],
          [[58,3,-132],[61,2,-134],[67,0,-121],[72,.68,-111]]);
      }else if(z.id==="montes"){
        await vueloMontes(arco);
      }else if(z.id==="bosque"){
        const b=PUENTE.y;
        await arco(4.4,[[-88,b+6,-165],[-102,b+4.9,-173],[-110,b+2.75,-172.4],[-116,y+2.1,-175]],
          [[-114,b+3.7,-173],[-122,y+5.35,-178],[-126,y+3.9,-179],[-121,y+1.19,-178]]);
      }else await arco(3.6,[ini,desde(cx,cz,Y+(alto?54:36),R*.77,-.13),desde(x,s,y+d+4,d*1.75,-.37),fin],
        [obj,obj,[x,y+2.38,s],foco]);
      if(z.frase)await paso(hablar([["Santino",z.frase]]));
    });
    camera.position.copy(respaldo.pos);cam.yaw=respaldo.yaw;cam.pitch=respaldo.pitch;CAMS.ok=false;
  }
  return {omitir,pradera,zona,rodar};
})();

