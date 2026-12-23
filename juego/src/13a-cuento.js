// Friso del fondo de la sala. El paisaje anticipa el camino que imagina Santino.
function pintarSalita(sala,pared){
  const lienzo=document.createElement("canvas");lienzo.width=LIVIANO?1024:2048;lienzo.height=lienzo.width/3.2;
  const x=lienzo.getContext("2d"),azar=mulberry32(705);x.scale(lienzo.width/2048,lienzo.width/2048);
  const oval=(a,b,r,s,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,r,s,0,0,Math.PI*2);x.fill()};
  const poli=(col,...p)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
  const caja=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
  const cielo=x.createLinearGradient(0,0,0,550);cielo.addColorStop(0,'#6ac5d7');cielo.addColorStop(1,'#ffedbd');
  caja(0,0,2048,640,cielo);
  for(let j=0;j<30;j++){
    const a=azar()*2048,b=azar()*225,r=10+azar()*28;
    for(let i=-1;i<2;i++)oval(a+i*r,b+Math.abs(i)*r*.31,r*(i?.99:1.31),r*(i?.45:.86),'#fffbe7a8');
  }
  const pal=['#ee7566','#f3aa59','#ffe080','#7bc49c','#6fafd5','#9584cb'];
  for(let i=0;i<6;i++){x.beginPath();x.lineWidth=19;x.strokeStyle=pal[i];x.arc(760,393,292-18*i,Math.PI,Math.PI*2);x.stroke()}
  for(let i=0;i<13;i++){
    const a=i*182-55,b=148+azar()*220;
    poli(i%2?'#75a8bf':'#92b8cc',a-266,530,a,b,a+255,530);
    poli('#fffbe8',a-45,b+(530-b)*.17,a,b,a+43,b+(530-b)*.17,a+9,b+29,a-8,b+43,a-23,b+30);
  }
  for(let i=0;i<8;i++)oval(i*310,467+azar()*100,404,160,i%2?'#79b599':'#84c7ac');
  for(let j=0;j<62;j++){
    const a=azar()*2048,b=390+azar()*138,r=30+azar()*68;
    poli(j%2?'#438e85':'#549e87',a-r*.46,b,a,b-r,a+r*.46,b);
  }
  // Campanario con un reloj y casitas de techos rojos.
  for(const [a,b,w,h] of [[332,414,132,96],[1654,455,116,105],[1310,416,90,222],[1175,422,115,87],[822,475,108,83]]){
    caja(a-w/2,b-h,w,h,'#fff2c1');poli('#d96655',a-w*.67,b-h,a,b-h-w*.64,a+w*.67,b-h);
    caja(a-13,b-58,26,58,'#b37556');
    for(let i of [-1,1])caja(a+i*w*.31-9,b-60,18,29,'#65adc4');
    if(h>180){oval(a,b-h+52,34,34,'#d99442');oval(a,b-h+52,28,28,'#fff6cc');caja(a-2,b-h+33,5,21,'#7c5344');caja(a,b-h+50,17,5,'#7c5344')}
  }
  for(let i=0;i<10;i++)oval(i*240,610+azar()*62,370,168,i%2?'#a6c979':'#8db86f');
  for(let i=0;i<210;i++){
    const a=azar()*2048,b=503+azar()*125;
    oval(a,b,4+azar()*5,6,i%3?'#fff6c5':'#ff9970');
  }
  for(let i=0;i<19500;i++)caja(azar()*2048,azar()*640,azar()*8,1.5,'#fff9e824');
  const tex=new THREE.CanvasTexture(lienzo);tex.colorSpace=THREE.SRGBColorSpace;
  const friso=new THREE.Mesh(new THREE.PlaneGeometry(9.84,3.075),new THREE.MeshBasicMaterial({map:tex}));
  friso.rotation.y=Math.PI;friso.position.set(0,2.20,3.884);sala.add(friso);
  pared(9.9,.65,.1,0x58b1a3,0,.33,3.83);pared(9.9,.072,.16,0xf4bb73,0,.69,3.79);
  pared(9.9,.072,.16,0xf4bb73,0,3.75,3.79);
  const guirnalda=new THREE.CatmullRomCurve3(Array.from({length:17},(_,i)=>new THREE.Vector3(-4.8+i*.6,3.1-.56*Math.abs(Math.sin(Math.PI*i/8)),3.48)));
  sala.add(new THREE.Mesh(new THREE.TubeGeometry(guirnalda,40,.012,5),toon(0xb97f50)));
  for(let i=0;i<16;i++){
    const p=guirnalda.getPoint((i+.5)/16);
    const b=new THREE.Mesh(new THREE.ConeGeometry(.245,.41,3),toon([0xec645b,0xf6c444,0x56b9ac,0x956acc][i%4]));
    b.rotation.x=Math.PI;b.scale.z=.17;b.position.copy(p);b.position.y-=.198;sala.add(b);
  }
}
// Dirección de la apertura. Los movimientos pertenecen al plano que los disparó.
const apertura=(()=>{
  const boton=document.createElement('button');
  boton.id="auto-cuento";boton.type="button";document.body.append(boton);
  const progreso=document.createElement("div");progreso.id="hilo-cuento";document.getElementById("franjaB").append(progreso);
  const fase=document.createElement("div");fase.id="fase-cuento";document.getElementById("franjaA").append(fase);
  let auto=false, paso=0, leido=0, fin=0, linea=-1;
  const poses=new Map();
  function actualizar(){
    boton.setAttribute("aria-pressed",String(auto));
    boton.textContent=auto?"Ⅱ  Pausar avance":"▷  Auto";
    boton.setAttribute("aria-label",auto?"Pausar avance":"Avance automático");
    boton.blur();
  }
  function cambiar(){
    auto=!auto;actualizar();leido=0;
    if(auto&&VISITA_CINE&&dlg.abierto&&!HABLA.grabada&&!HABLA.fuente){
      const q=elDlgQuien.textContent,v=VOCES[q]||[1.2,.95];
      MENU.despertar();
      if(!window.speechSynthesis?.speaking)voz(elDlgTexto.textContent,v[0],v[1],q);
    }
  }
  alTocar(boton,cambiar);
  boton.addEventListener("click",e=>{if(e.detail===0)cambiar()});
  actualizar();
  function seccion(n,nombre){
    paso=n;linea=-1;
    fase.textContent='0'+n+'   ✦   '+nombre;
    progreso.style.transform='scaleX('+((n-1)/4)+')';
  }
  function dialogo(i,total){
    linea=i;leido=0;fin=0;
    progreso.style.transform='scaleX('+((paso-1+(i+1)/total)/4)+')';
  }
  function camara(base,desde,hasta,foco,final,duracion=5.2,arco=.07){
    const a=new THREE.Vector3(...desde).add(base),b=new THREE.Vector3(...hasta).add(base);
    const c=new THREE.Vector3(...foco).add(base),d=new THREE.Vector3(...final).add(base);
    const medio=a.clone().lerp(b,.5),desv=b.clone().sub(a);
    medio.x+=desv.z*arco;medio.y+=Math.abs(arco)*.24;medio.z-=desv.x*arco;
    const curva=new THREE.QuadraticBezierCurve3(a,medio,b);
    toma(base,desde,foco);
    const turno=viajeAhora;
    return tw(duracion,k=>{
      if(turno!==viajeAhora)return;
      const u=k*k*k*(10+k*(6*k-15));
      curva.getPoint(u,cine.pos);cine.mira.lerpVectors(c,d,u);
    });
  }
  function aula(q,i,charla){
    dialogo(i,8);
    for(const n of clase.nenes)n.userData.mano=0;
    if(q==='Seño'){
      if(i===0)camara(SAL,[.04,1.34,-.29],[.58,1.28,-.92],[1.24,.95,-2.52],[1.34,1.03,-2.54],5.2);
      else if(i===1)camara(SAL,[.63,1.29,-.98],[.74,1.31,-1.16],[1.38,1.11,-2.5],[1.37,1.16,-2.5],5);
      else camara(SAL,i===4?[.98,1.29,-.62]:[.06,1.28,-1.34],[.65,1.33,-1.09],[1.37,1.10,-2.5],[1.39,1.13,-2.5],6,-.18);
    }else if(q==='Todos'){
      camara(SAL,[.21,1.59,-3.27],[-.28,1.17,-2.82],[0,.42,1.22],[0,.44,1.22],4);
      sonido.ohh();clase.nenes.forEach((n,j)=>setTimeout(()=>{if(paso===1&&linea===2)n.userData.salto=.74},j*82));
    }else if(q==='Ramiro'){
      camara(SAL,[1.02,.92,.13],[.78,.87,.39],[.37,.69,1.61],[.37,.725,1.61],5);
      AMIGOS.Ramiro.userData.mano=1;
    }else if(q==='Martina'&&!charla){
      camara(SAL,[-1.26,.94,-.53],[-1.63,.86,-.24],[-1.99,.63,1.1],[-1.95,.65,1.1]);
      AMIGOS.Martina.userData.mano=1;
    }else if(q==='Martina'){
      if(i===2)return;
      if(i===3)camara(SAL,[-.85,1.12,-.93],[-.48,.94,-.7],[-1.15,.55,1.36],[-1.16,.53,1.36],6);
      else camara(SAL,[-.48,.88,.64],[-.64,.86,.69],[-1.68,.665,1.15],[-1.72,.705,1.15],7);
    }else if(i===0&&charla){
      camara(SAL,[-.58,1.04,-.61],[-.87,.92,-.46],[-1.15,.65,1.34],[-1.16,.68,1.34],4,-.2);
    }else if(q.startsWith("Santino")){
      if(i===7){camara(SAL,[-.74,.93,.22],[-.60,.88,.38],[-.38,.79,1.62],[-.41,.806,1.62],3);return}
      const pos=charla&&i===4?[-1.44,.97,.53]:[-.77,.99,.03];
      camara(SAL,pos,charla&&i===4?[-1.32,.93,.63]:[-.62,.91,.21],[-.37,.755,1.62],[-.4,.79,1.62],5);
    }
  }
  function restaurar(){
    for(const [h,q] of poses)h.quaternion.copy(q);
    poses.clear();
  }
  const cache=new WeakMap();
  function mover(p,n,x,y,z){
    const h=HUESOS.de(p)[n];if(!h)return;
    if(!poses.has(h)){
      if(!cache.has(h))cache.set(h,new THREE.Quaternion());
      poses.set(h,cache.get(h).copy(h.quaternion));
    }
    HUESOS.girar(p,h,1,0,0,x);HUESOS.girar(p,h,0,1,0,y);HUESOS.girar(p,h,0,0,1,z);
  }
  function animo(nombre){
    if(!paso||!dlg.abierto)return "";
    if(paso===1){
      if(linea===2)return "sorpresa";
      if(nombre==="Santino"&&linea>=5)return linea===7?"alegría":"miedo";
      if(nombre==="Martina"&&linea===6)return "tristeza";
    }
    if(paso===2){
      if(nombre==="Santino")return ["miedo","sorpresa","sorpresa","alegría","miedo","alegría","sorpresa","alegría"][linea];
      if(nombre==="Martina")return linea===0?"sorpresa":"alegría";
    }
    if(paso===4&&nombre==="Santino")return linea>0&&linea<4?"sorpresa":"alegría";
    return "";
  }
  let giro=0,cabeceo=0,mirar=0,guia=0;
  function tick(t,dt){
    if(!paso)return;
    const q=dlg.abierto?elDlgQuien.textContent:"";
    const f=1-Math.exp(-dt*6);
    if(auto&&dlg.abierto&&!document.hidden){
      leido+=dt;
      const ocupado=HABLA.fuente||(!HABLA.grabada&&OP.voz&&window.speechSynthesis?.speaking);
      const minimo=HABLA.grabada?1.38:Math.max(2.6,elDlgTexto.textContent.length*.071+.7);
      if(ocupado)fin=leido;
      if((leido>Math.max(minimo,fin+.63)&&!ocupado)||leido>Math.max(16,minimo*2.3))avanzarDlg();
    }
    if(cine.lugar==="sala" && santino.visible){
      const dib=clase.dibujan&&paso===2&&linea<0;
      const piensa=q.startsWith("Santino ")&&linea!==7;
      const desea=paso===2&&linea<6?-.045:q==="Ramiro"?-.44:q==="Martina"?.45:-.29;
      giro+=(desea-giro)*f;
      cabeceo+=((dib?.42:piensa?.13:q==="Todos"?-.17:-.048)-cabeceo)*f;
      mover(santino,"Head",cabeceo+.021*Math.sin(t*3.6),giro,dib?.07:piensa?.114:Math.sin(t*1.42)*.035);
      mover(santino,"Spine02",dib?.18:0,0,0);
      if(dib)mover(santino,"R_Upperarm",-.64+.1*Math.sin(t*7),0,.05);
      if(NPC.seno?.p.visible){
        mirar+=((q==="Martina"?-.31:q==="Ramiro"?.1:.025)-mirar)*f;
        mover(NPC.seno.p,"Head",.045+.028*Math.sin(t*4),mirar,.04*Math.sin(t*2));
      }
    }else if(cine.lugar==="cueva"&&animActual==="quieto"){
      guia+=((P.chispa?-.23:.02)-guia)*f;
      mover(santino,"Head",guia+.025*Math.sin(t*3),P.chispa?-.12:.23*Math.sin(t*3),q==="Chispa"?.08:0);
    }
  }
  function salir(){
    restaurar();paso=0;giro=cabeceo=mirar=guia=0;auto=false;actualizar();
    fase.textContent="";progreso.style.transform="scaleX(0)";
  }
  return {trazo:k=>progreso.style.transform='scaleX('+(.5+.25*k)+')',automatico(){auto=true;actualizar()},seccion,dialogo,camara,aula,tick,animo,restaurar,salir,get paso(){return paso}};
})();
document.head.insertAdjacentHTML("beforeend",`<style>
#auto-cuento,#fase-cuento,#hilo-cuento{display:none}
body.inicio-cine{--banda:clamp(48px,8vh,64px)}
body.inicio-cine .franja{height:var(--banda);background:#102339}
body.inicio-cine #franjaB{height:4vh}
body.inicio-cine #fase-cuento{display:grid;height:100%;place-items:center;font:800 clamp(14px,2.05vh,17px) system-ui;letter-spacing:.16em;color:#ffe2a2;text-transform:uppercase}
body.inicio-cine #hilo-cuento{display:block;height:3px;background:linear-gradient(90deg,#58d5bd,#ffe9a9,#ffaf42);transform-origin:left;transition:transform .52s}
body.inicio-cine #rotulo{top:calc(var(--banda) + 3.2vh);margin:auto;width:fit-content;max-width:84vw;padding:.43em 1.22em;background:#142538dc;border:1px solid #ffde90a6;border-radius:2em;font:700 clamp(14px,3.3vh,26px) Georgia,serif;color:#fff0cc;line-height:1.16}
body.inicio-cine #auto-cuento,body.inicio-cine #saltar,body.inicio-cine #volver-cuento{display:flex;align-items:center;justify-content:center;position:fixed;z-index:12;top:calc(var(--banda)*.5);transform:translateY(-50%);font:700 clamp(15px,2vh,18px) system-ui;border-radius:30px;box-sizing:border-box;height:calc(var(--banda)*.86);padding:0 1em;background:#214162;border:1px solid #64879b;color:#fff3d4;cursor:pointer;touch-action:manipulation}
body.cine.inicio-cine #saltar{display:flex!important;right:max(2vw,env(safe-area-inset-right))}
body.inicio-cine #auto-cuento{left:max(2vw,env(safe-area-inset-left))}
body.inicio-cine #auto-cuento[aria-pressed=true]{background:#156461;border-color:#73dcca}
body:not(.cine) #volver-cuento::after{content:" · Sin guardar";color:#fadd9c}
body.inicio-cine #volver-cuento{left:auto;right:calc(max(2vw,env(safe-area-inset-right)) + 6.5em);text-decoration:none}
body.inicio-cine #dialogo{bottom:5.6vh;box-sizing:border-box;width:min(71vw,880px);font:700 clamp(16px,3.25vh,26px)/1.28 "Trebuchet MS",system-ui;color:#3f2c23;padding:1.1vh 2.6vw 1.1vh 2vw}
body.inicio-cine #dialogo.con-ret{padding-left:clamp(35px,5vw,72px)}
body.inicio-cine #dialogo b{font-size:clamp(14px,2.9vh,22px)}
body.inicio-cine #dialogo i{bottom:0}
body.inicio-cine.trazando #rotulo{top:auto;bottom:5vh;font:700 clamp(14px,3.3vh,24px) system-ui}
body.inicio-cine #dialogo span{display:block;text-wrap:pretty}
body.inicio-cine #dialogo .ret{height:clamp(58px,14vh,110px);width:clamp(58px,14vh,110px);left:0;transform:translate(-72%,-50%)}
@media (max-height:490px){
body.inicio-cine #dialogo{font-size:clamp(14px,3.92vh,18px);width:76vw;padding-block:0}
body.inicio-cine #dialogo b{font-size:13px}
body.inicio-cine #dialogo.con-ret{padding-left:23px}
}
@media (max-width:670px){body.inicio-cine #fase-cuento{font-size:10px;letter-spacing:.045em}}
@media (max-width:535px){body.inicio-cine #fase-cuento{visibility:hidden}}
</style>`);

