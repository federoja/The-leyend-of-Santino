// Juegos cortos sobre la mesa de cada casa. No se pierden: el que se equivoca prueba de nuevo y recibe una pista.
// Todo avanza con tick(): en pausa se queda quieto, y al salir a mitad de camino lo que estaba esperando se descarta.
const MESAS=(()=>{
  const X=3.2,Y=.99,NUM=["cero","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce"];
  const FRUTA={cubo:new THREE.BoxGeometry(),bola:new THREE.SphereGeometry(1,18,12),tubo:new THREE.CylinderGeometry(1,1,1,24),
    cono:new THREE.ConeGeometry(1,1,18),plano:new THREE.PlaneGeometry(1,1),aro:new THREE.TorusGeometry(1,.09,8,28)};
  const ROJO=0xe8413f,AZUL=0x2f7fe0,AMARILLO=0xffc928,VERDE=0x3fae55,VIOLETA=0x9654c4,NARANJA=0xf58a22,ROSA=0xff8fc0,CREMA=0xfff3d6,NOGAL=0x713e34,MIEL=0xc98146;
  const azar=n=>Math.floor(Math.random()*n);
  const mezclar=l=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
  let S=null,elegida=0,conTeclas=false;
  const cartel=document.createElement("div");cartel.id="mesaTexto";cartel.hidden=true;hud.append(cartel);
  const estilo=document.createElement("style");
  estilo.textContent=`
    #mesaTexto{position:absolute;z-index:7;top:3%;left:50%;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:47%;text-align:center;color:#4a2a10;
      border:solid transparent;border-width:calc(var(--k)*8px) calc(var(--k)*36px);border-image:url(hud/cartel_objetivo.webp) 26 120 fill/calc(var(--k)*8px) calc(var(--k)*36px) stretch;
      padding:calc(var(--k)*4px) calc(var(--k)*8px);font:bold clamp(16px,5vh,30px) "Trebuchet MS",sans-serif;filter:drop-shadow(0 2px 2px #0004);pointer-events:none}
    #mesaTexto[hidden]{display:none!important}
    #hud.enMesa #joy,#hud.enMesa #b-ataque,#hud.enMesa #rotuloCasa{display:none!important}
  `;
  document.head.append(estilo);

  // ---------- piezas ----------
  const pieza=(padre,forma,col,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
    const m=new THREE.Mesh(FRUTA[forma]||forma,typeof col==="number"?toon(col):col);
    m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);padre.add(m);return m;
  };
  const grupo=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);S.g.add(g);return g;};
  function dibujo(pintar){
    const c=document.createElement("canvas");c.width=c.height=192;pintar(c.getContext("2d"));
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    const m=new THREE.MeshBasicMaterial({map:t,transparent:true});S.basura.push(t,m);return m;
  }
  const letra=(txt,color="#46291c",tam=132)=>dibujo(c=>{c.font=`bold ${tam}px "Trebuchet MS",sans-serif`;c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;c.fillText(txt,96,104);});
  // Ficha de madera inclinada hacia la cámara con un número, una letra o un dibujo.
  function ficha(x,z,txt,col=AMARILLO,lado=.5,color){
    const g=grupo(x,.24*lado/.5,z);
    pieza(g,"cubo",NOGAL,0,0,-.03,lado*1.12,lado*1.12,.08,-.62);
    pieza(g,"cubo",col,0,.012,-.01,lado,lado,.09,-.62);
    const p=pieza(g,"plano",letra(txt,color),0,.012+.05*Math.sin(.62),-.01+.05*Math.cos(.62),lado*.92,lado*.92,1,-.62);
    p.position.y+=.004;p.position.z+=.004;return g;
  }
  function frutilla(x,z,y=.13){
    const g=grupo(x,y,z);pieza(g,"cono",ROJO,0,-.02,0,.115,.23,.115,Math.PI);pieza(g,"bola",ROJO,0,.07,0,.115,.07,.115);
    for(let i=0;i<5;i++)pieza(g,"cono",VERDE,Math.sin(i*1.257)*.05,.14,Math.cos(i*1.257)*.05,.03,.1,.03,Math.cos(i*1.257)*1.2,0,-Math.sin(i*1.257)*1.2);
    return g;
  }
  function arandano(x,z,y=.1){const g=grupo(x,y,z);pieza(g,"bola",0x3d4fae,0,0,0,.105,.1,.105);pieza(g,"aro",0x26337c,0,.085,0,.045,.045,.045,Math.PI/2);return g;}
  function velita(x,z,y=.16){const g=grupo(x,y,z);pieza(g,"tubo",0x7fd3f5,0,0,0,.045,.3,.045);pieza(g,"tubo",CREMA,0,.04,0,.047,.05,.047);pieza(g,"bola",AMARILLO,0,.21,0,.04,.075,.04);return g;}
  function pan(x,z,y=.1){const g=grupo(x,y,z);pieza(g,"bola",0xdf8a3b,0,0,0,.155,.12,.12);for(let i=-1;i<=1;i++)pieza(g,"bola",0xffdf90,i*.07,.1,0,.015,.02,.055,0,.4);return g;}
  function bolsa(x,z,k){
    const g=grupo(x,0,z);g.scale.setScalar(k);pieza(g,"bola",0xe9cf9d,0,.3,0,.27,.31,.22);pieza(g,"tubo",ROJO,0,.58,0,.115,.05,.115);
    pieza(g,"cono",0xe9cf9d,0,.68,0,.17,.2,.17,Math.PI);pieza(g,"cubo",CREMA,0,.31,.2,.2,.18,.06);pieza(g,"bola",MIEL,0,.31,.235,.05,.07,.015);return g;
  }
  function pez(x,z,k){
    const g=grupo(x,0,z);g.scale.setScalar(k);const c=[NARANJA,AZUL,ROSA,VERDE,AMARILLO][Math.round(k*17)%5];
    pieza(g,"bola",c,0,.3,0,.3,.21,.13);pieza(g,"cono",c,-.36,.3,0,.18,.24,.07,0,0,-Math.PI/2);pieza(g,"bola",CREMA,.15,.36,.1,.055,.06,.03);
    pieza(g,"bola",0x26283a,.16,.36,.13,.025,.03,.015);pieza(g,"cono",c,-.02,.52,0,.12,.13,.04);return g;
  }
  function ovillo(x,z,col,y=.17){const g=grupo(x,y,z);pieza(g,"bola",col,0,0,0,.17,.17,.17);for(let i=0;i<3;i++)pieza(g,"aro",CREMA,0,0,0,.168,.168,.06,i*.9,i*1.1);return g;}
  function flor(x,z,col,y=.18){
    const g=grupo(x,y,z);for(let i=0;i<6;i++)pieza(g,"bola",col,Math.sin(i*1.047)*.115,Math.cos(i*1.047)*.115,0,.075,.075,.035);
    pieza(g,"bola",AMARILLO,0,0,.03,.07,.07,.04);pieza(g,"tubo",VERDE,0,-.17,-.03,.018,.2,.018);return g;
  }
  const forma=(()=>{
    const hechas={},pts={tri:[[0,1],[-.95,-.7],[.95,-.7]],cua:[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]],est:Array.from({length:10},(_,i)=>{const r=i%2?.45:1.05,a=i*Math.PI/5;return[Math.sin(a)*r,Math.cos(a)*r];})};
    return k=>{
      if(hechas[k])return hechas[k];
      const s=new THREE.Shape();
      if(k==="cir")s.absarc(0,0,.88,0,Math.PI*2);
      else if(k==="cor"){s.moveTo(0,-.95);s.bezierCurveTo(-1.6,.1,-.9,1.15,0,.45);s.bezierCurveTo(.9,1.15,1.6,.1,0,-.95);}
      else pts[k].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
      return hechas[k]=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false,curveSegments:20});
    };
  })();
  function reloj(x,z,hora){
    const g=grupo(x,.33,z),r=.31,c=new THREE.Group();c.rotation.x=-.42;g.add(c);
    pieza(c,"tubo",NOGAL,0,0,-.03,r*1.1,.07,r*1.1,Math.PI/2);pieza(c,"tubo",AMARILLO,0,0,-.015,r,.07,r,Math.PI/2);
    pieza(c,"plano",dibujo(d=>{
      d.fillStyle="#fffbe9";d.beginPath();d.arc(96,96,92,0,7);d.fill();d.fillStyle="#46291c";d.font='bold 29px "Trebuchet MS",sans-serif';d.textAlign="center";d.textBaseline="middle";
      for(let i=1;i<=12;i++)d.fillText(i,96+Math.sin(i*Math.PI/6)*74,97-Math.cos(i*Math.PI/6)*74);
      const aguja=(a,l,w,col)=>{d.strokeStyle=col;d.lineWidth=w;d.lineCap="round";d.beginPath();d.moveTo(96,96);d.lineTo(96+Math.sin(a)*l,96-Math.cos(a)*l);d.stroke();};
      aguja(0,56,6,"#2f7fe0");aguja(hora*Math.PI/6,42,12,"#e8413f");d.fillStyle="#46291c";d.beginPath();d.arc(96,96,9,0,7);d.fill();
    }),0,0,.024,r*1.9,r*1.9);
    return g;
  }
  function vagon(x,z,num,col,maquina){
    const g=grupo(x,0,z);pieza(g,"cubo",NOGAL,0,.13,0,.44,.06,.3);pieza(g,"cubo",col,0,.3,0,.4,.3,.3);
    for(const a of [-1,1])pieza(g,"tubo",0x36384c,a*.12,.09,.17,.085,.05,.085,Math.PI/2);
    if(maquina){pieza(g,"cubo",col,-.08,.52,0,.22,.2,.28);pieza(g,"tubo",NOGAL,.12,.53,0,.055,.2,.055);pieza(g,"bola",AMARILLO,.21,.3,0,.05,.05,.05);}
    else if(num!=="")pieza(g,"plano",letra(num,"#fff",150),0,.31,.156,.29,.29);
    return g;
  }
  function campana(x,z,col){
    const g=grupo(x,0,z);pieza(g,"cono",col,0,.24,0,.21,.36,.21);pieza(g,"tubo",col,0,.07,0,.225,.06,.225);pieza(g,"bola",AMARILLO,0,.44,0,.055,.055,.055);return g;
  }
  function tarro(x,z,col,y=0){
    const g=grupo(x,y,z);pieza(g,"tubo",CREMA,0,.15,0,.17,.3,.17);pieza(g,"tubo",col,0,.302,0,.15,.02,.15);pieza(g,"cubo",col,0,.15,.14,.22,.17,.08);return g;
  }

  // ---------- tiempo, movimiento y toques ----------
  const espera=s=>new Promise(r=>S.relojes.push({t:s,r}));
  const mover=(g,x,y,z,s=.45,salto=.35)=>new Promise(r=>S.mov.push({g,a:g.position.clone(),b:new THREE.Vector3(x,y,z),t:0,s,salto,r}));
  const quitar=(...l)=>{for(const g of l.flat()){g.removeFromParent();S.piezas=S.piezas.filter(p=>p.g!==g);}};
  const tocable=(g,alto,fn)=>{const p={g,alto,fn,x0:g.position.x};S.piezas.push(p);return p;};
  function di(texto,leer=texto){cartel.textContent=texto;voz(leer,VOCES["Santino 💭"]?1.5:1.4,.95,"Chispa");}
  const erro=(p,texto)=>{S.errores++;S.fallas++;p.tiembla=.45;bip(260,.16,"sine",.12,0,190);voz(texto,1.5,.95,"Chispa");};
  const pistaDesde=()=>[1,2,3][dificultad()];
  const acierto=n=>bip([523,587,659,698,784,880,988,1047,1175,1319][Math.min(9,n)],.28,"triangle",.16);
  function chispas(x,y,z,n=16){
    for(let i=0;i<n;i++){const m=pieza(S.g,"bola",[ROJO,AZUL,AMARILLO,VERDE,ROSA][i%5],x,y,z,.028,.028,.028),a=Math.random()*6.3,v=.5+Math.random()*.9;S.papel.push({m,x:Math.cos(a)*v,y:1.3+Math.random()*1.3,z:Math.sin(a)*v*.6,t:1.1});}
  }
  // Espera hasta que se toque la correcta; con varios errores, la buena empieza a saltar.
  function elegir(opciones,buena,alto,mal="¡Casi! Probá con otra."){
    return new Promise(r=>{
      S.errores=0;const lista=opciones.map((g,i)=>tocable(g,alto,p=>{
        if(i!==buena){erro(p,mal);if(S.errores>=pistaDesde())lista[buena].pista=true;return;}
        S.piezas=[];acierto(S.ronda*2+3);chispas(g.position.x,g.position.y+.2,g.position.z);r(g);
      }));
      S.correcta=()=>lista[buena];
    });
  }
  const fila=(n,ancho,i)=>n<2?0:-ancho/2+ancho*i/(n-1);

  // ---------- los juegos ----------
  const JUEGOS={
    torta:{
      invita:"Mamá dejó una torta sin terminar. ¿La decorás?",gracias:"¡Qué torta más rica!",
      async jugar(){
        const base=grupo(0,0,-.28);pieza(base,"tubo",CREMA,0,.03,0,.58,.05,.4);pieza(base,"tubo",0xe28952,0,.17,0,.47,.25,.32);pieza(base,"tubo",0xffeee4,0,.31,0,.485,.07,.335);
        const pasos=[["frutilla",frutilla,3,.46,"frutillas"],["arándano",arandano,4,.42,"arándanos"],["velita",velita,5,.49,"velitas"]];
        let total=0;
        for(const [k,[,hacer,n,alto,nombre]] of pasos.entries()){
          S.ronda=k;const otra=pasos[(k+1)%3];
          const bien=Array.from({length:n+1},()=>1),l=mezclar([...bien,0,0]).map((b,i,a)=>{const g=(b?hacer:otra[1])(fila(a.length,1.95,i),.46);g.userData.b=b;return g;});
          di(`Poné ${n} ${nombre} en la torta`,`Poné ${NUM[n]} ${nombre} en la torta.`);S.errores=0;
          await new Promise(listo=>{
            let c=0;const ps=l.map(g=>tocable(g,.05,p=>{
              if(!g.userData.b){erro(p,`Esa no. Buscá las ${nombre}.`.replace("las ar","los ar"));if(S.errores>=pistaDesde())ps.forEach(q=>q.pista=!!q.g.userData.b);return;}
              S.piezas=S.piezas.filter(q=>q!==p);const a=total*2.4,r=k===2?.22:.36;total++;c++;acierto(c);
              const aa=k===2?(c-3)*.75:a;
              mover(g,k===2?aa*.22:Math.sin(a)*r,alto,-.28+(k===2?0:Math.cos(a)*r*.66));
              cartel.textContent=c+" de "+n;voz(NUM[c],1.5,.95,"Chispa");
              if(c===n){S.piezas=[];listo();}
            }));
            S.correcta=()=>ps.find(p=>p.g.userData.b&&S.piezas.includes(p));
          });
          await espera(.75);quitar(l.filter(g=>g.position.z>.3));chispas(0,.5,-.28);await espera(.5);
        }
      }},
    panes:{
      invita:"Salió el pan del horno. ¿Contás cuántos hay?",gracias:"¡Cuenta perfecta!",
      async jugar(){
        const bandeja=grupo(0,0,0);for(const [y,z] of [[.52,-.5],[.24,-.2]]){pieza(bandeja,"cubo",NOGAL,0,y/2,z,1.95,y,.3);pieza(bandeja,"cubo",MIEL,0,y+.01,z,1.88,.03,.27);}
        for(let k=0;k<3;k++){
          S.ronda=k;const n=[2+azar(3),4+azar(3),6+azar(4)][k],panes=[];
          for(let i=0;i<n;i++){const arriba=Math.min(5,Math.ceil(n/2)),f=i<arriba?0:1,m=f?n-arriba:arriba;panes.push(pan(fila(m,Math.min(1.5,(m-1)*.37),i-f*arriba),-.5+f*.3,(f?.24:.52)+.12));}
          di("¿Cuántos panes hay?");
          const cerca=mezclar([n-2,n-1,n+1,n+2].filter(v=>v>0)).slice(0,2),op=mezclar([n,...cerca]);
          const fs=op.map((v,i)=>ficha((i-1)*.58,.54,v,[AMARILLO,0x8fd6f2,0xffb3cf][i],.38));
          await elegir(fs,op.indexOf(n),.1,"¡Casi! Contalos despacito.");
          for(let i=0;i<n;i++){panes[i].position.y+=.09;cartel.textContent="¡"+(i+1)+"!";if(i===n-1)voz(NUM[n]+" panes",1.5,.95,"Chispa");acierto(i);await espera(.17);}
          await espera(.8);quitar(fs,panes);
        }
      }},
    tamanos:{
      invita:"Las bolsas de harina están desordenadas. ¿Las ordenás?",gracias:"¡Quedaron en fila perfecta!",
      async jugar(tema){
        const peces=tema==="peces";
        for(let k=0;k<3;k++){
          S.ronda=k;const n=3+k,ks=Array.from({length:n},(_,i)=>(.42+i*(n===5?.17:.24))*(peces?.8:1)),orden=mezclar(ks.keys());
          if(orden.every((v,i)=>v===i))orden.reverse();
          const l=orden.map((v,i)=>{const g=(peces?pez:bolsa)(fila(n,1.8,i),.28,ks[v]);g.userData.v=v;return g;});
          di(peces?"Tocá los peces: del más chiquito al más grande":"Tocá las bolsas: de la más chiquita a la más grande");
          await new Promise(listo=>{
            let c=0;S.errores=0;const ps=l.map(g=>tocable(g,.3*ks[g.userData.v],p=>{
              if(g.userData.v!==c){erro(p,peces?"Buscá uno más chiquito.":"Buscá una más chiquita.");if(S.errores>=pistaDesde())S.correcta().pista=true;return;}
              S.piezas=S.piezas.filter(q=>q!==p);p.pista=false;S.errores=0;mover(g,fila(n,1.8,c),0,-.36);acierto(c*2);if(++c===n)listo();
            }));
            S.correcta=()=>ps.find(p=>p.g.userData.v===c);
          });
          await espera(.6);chispas(0,.6,-.3);await espera(.8);quitar(l);
        }
      }},
    formas:{
      invita:"Papá está armando un rompecabezas de madera. ¿Lo ayudás?",gracias:"¡Todas las piezas en su lugar!",
      async jugar(){
        const F=[["cir","el círculo",ROJO],["cua","el cuadrado",AZUL],["tri","el triángulo",VERDE],["est","la estrella",AMARILLO],["cor","el corazón",ROSA]],orden=mezclar(F).slice(0,3);
        const tabla=grupo(0,.34,-.36);tabla.rotation.x=-.42;pieza(tabla,"cubo",NOGAL,0,0,-.06,2,.68,.08);pieza(tabla,"cubo",MIEL,0,0,-.03,1.9,.6,.08);
        orden.forEach(([f],i)=>pieza(tabla,forma(f),0x4c2a22,(i-1)*.6,0,.008,.235,.235,.02));
        for(let k=0;k<3;k++){
          S.ronda=k;const [f,nombre,col]=orden[k],op=mezclar([orden[k],...mezclar(F.filter(q=>q!==orden[k])).slice(0,2)]);
          const marco=pieza(tabla,"aro",AMARILLO,(k-1)*.6,0,.03,.29,.29,.12);
          di("¿Qué pieza entra en el hueco marcado?");
          const l=op.map(([q,,c],i)=>{const g=grupo((i-1)*.62,.2,.48);pieza(g,forma(q),c,0,0,-.03,.2,.2,.22,-.62);return g;});
          const g=await elegir(l,op.indexOf(orden[k]),.03,"Mirá bien la forma del hueco.");
          voz(nombre,1.5,.95,"Chispa");cartel.textContent="¡"+nombre[0].toUpperCase()+nombre.slice(1)+"!";
          await mover(g,(k-1)*.6,.36,-.3,.5,.3);quitar(l);pieza(tabla,forma(f),col,(k-1)*.6,0,.01,.225,.225,.2);marco.removeFromParent();
          chispas((k-1)*.6,.4,-.3);await espera(.9);
        }
      }},
    serie:{
      invita:"La Abuela está tejiendo una guirnalda. ¿Qué color sigue?",gracias:"¡Una guirnalda preciosa!",
      async jugar(tema){
        const hacer=tema==="flores"?flor:ovillo,C=[ROJO,AZUL,AMARILLO,VERDE,VIOLETA];
        for(let k=0;k<3;k++){
          S.ronda=k;const c=mezclar(C),regla=[[0,1],[0,1,2],[0,0,1]][k],todos=Array.from({length:7},(_,i)=>regla[i%regla.length]),toca=todos[6];
          const l=[];for(let i=0;i<6;i++)l.push(hacer(fila(7,1.98,i),-.3,c[todos[i]],.24));
          const hueco=ficha(fila(7,1.98,6),-.3,"?",CREMA,.32);
          di("¿Cuál sigue?");
          const op=mezclar([0,1,2]),o=op.map((v,i)=>hacer((i-1)*.6,.46,c[v]));
          const g=await elegir(o,op.indexOf(toca),.02,"Mirá cómo se repiten los colores.");
          quitar(hueco);await mover(g,fila(7,1.98,6),.24,-.3);[...l,g].forEach((q,i)=>mover(q,q.position.x,q.position.y,q.position.z,.3+i*.07,.16));
          await espera(1.2);quitar(l,o);
        }
      }},
    estrellas:{
      invita:"El Abuelo dibuja figuras con las estrellas. ¿Unís los números?",gracias:"¡El cielo quedó lleno de dibujos!",
      async jugar(){
        const cielo=grupo(0,.46,-.3);cielo.rotation.x=-.42;pieza(cielo,"cubo",NOGAL,0,0,-.05,2.2,1.1,.06);pieza(cielo,"cubo",0x263a80,0,0,-.03,2.1,1.01,.06);
        const D=[["una casita",[[-.4,-.42],[-.4,.1],[0,.45],[.4,.1],[.4,-.42]]],["un barco",[[-.7,-.1],[-.4,-.45],[.4,-.45],[.7,-.1],[0,-.05],[0,.47]]],
          ["un corazón",[[0,-.47],[-.55,0],[-.5,.36],[-.2,.44],[0,.2],[.2,.44],[.5,.36],[.55,0]]]];
        for(const [k,[nombre,pts]] of D.entries()){
          S.ronda=k;const dib=new THREE.Group();cielo.add(dib);di("Tocá las estrellas en orden: 1, 2, 3…","Tocá las estrellas en orden. Empezá por el uno.");
          const l=pts.map(([x,y],i)=>{
            const g=new THREE.Group();g.position.set(x*1.25,y*.82-.01,.02);dib.add(g);const s=pieza(g,forma("est"),AMARILLO,0,0,0,.125,.125,.08);
            pieza(g,"plano",letra(i+1,"#46291c",120),0,-.005,.045,.17,.17);g.userData.s=s;return g;});
          const linea=(a,b,col=0xfff3a8)=>{const dx=b.x-a.x,dy=b.y-a.y;pieza(dib,"cubo",col,(a.x+b.x)/2,(a.y+b.y)/2,.012,Math.hypot(dx,dy),.026,.012,0,0,Math.atan2(dy,dx));};
          await new Promise(listo=>{
            let c=0;S.errores=0;const ps=l.map((g,i)=>tocable(g,0,p=>{
              if(i!==c){erro(p,"Buscá el "+NUM[c+1]+".");if(S.errores>=pistaDesde())S.correcta().pista=true;return;}
              S.piezas=S.piezas.filter(q=>q!==p);p.pista=false;S.errores=0;if(c)linea(l[c-1].position,g.position);g.scale.setScalar(1.25);acierto(c);voz(NUM[c+1],1.5,.95,"Chispa");
              if(++c===l.length)listo();
            }));
            S.correcta=()=>ps[c];
          });
          linea(l.at(-1).position,l[0].position);cartel.textContent="¡Es "+nombre+"!";await espera(.45);voz("¡Es "+nombre+"!",1.5,.95,"Chispa");chispas(0,.7,-.2,22);await espera(1.6);dib.removeFromParent();
        }
      }},
    hora:{
      invita:"El Tío arregló tres relojes. ¿Sabés leer la hora?",gracias:"¡Justo a tiempo!",
      async jugar(){
        for(let k=0;k<3;k++){
          S.ronda=k;const h=mezclar(Array.from({length:12},(_,i)=>i+1)).slice(0,3),b=azar(3),t=h[b]===1?"la 1":"las "+h[b];
          di("¿Qué reloj marca "+t+"?","¿Qué reloj marca "+(h[b]===1?"la una":"las "+NUM[h[b]])+"? Mirá la aguja roja.");
          const l=h.map((v,i)=>reloj((i-1)*.76,.12,v));
          await elegir(l,b,.06,"Mirá a qué número apunta la aguja roja.");
          for(let i=0;i<Math.min(3,h[b]);i++)bip(988,.35,"triangle",.12,i*.32);
          await espera(1.3);quitar(l);
        }
      }},
    letras:{
      invita:"¡Se mezclaron las letras de los cuentos! ¿Me ayudás?",gracias:"¡Ya casi leés un cuento entero!",
      async jugar(){
        const V=mezclar([["🐻","OSO"],["🐝","ABEJA"],["⭐","ESTRELLA"],["🦎","IGUANA"],["🍇","UVA"]]),C=mezclar([["☀️","SOL"],["🌙","LUNA"],["🐱","GATO"],["🍎","MANZANA"],["🐟","PEZ"],["🌸","FLOR"],["🚂","TREN"],["🐶","PERRO"]]);
        for(let k=0;k<3;k++){
          S.ronda=k;const [dib,pal]=k<2?V[k]:C[0],i0=pal[0],abc=k<2?["A","E","I","O","U"]:["S","L","G","M","P","F","T"];
          const op=mezclar([i0,...mezclar(abc.filter(q=>q!==i0)).slice(0,2)]),libro=grupo(0,.36,-.32);
          for(const s of [-1,1])pieza(libro,"cubo",CREMA,s*.4,0,0,.8,.66,.05,-.42,s*.1);
          pieza(libro,"cubo",ROJO,0,-.01,-.05,1.72,.74,.03,-.42);
          pieza(libro,"plano",letra(dib,"#000",120),-.42,.02,.09,.55,.55,1,-.42);
          const pone=t=>pieza(libro,"plano",letra(t,"#46291c",Math.min(80,250/t.length)),.42,.02,.09,.72,.72,1,-.42);
          let palabra=pone("_"+pal.slice(1));
          di("¿Con qué letra empieza "+pal+"?","¿Con qué letra empieza "+pal.toLowerCase()+"?");
          const l=op.map((v,i)=>ficha((i-1)*.62,.5,v,[AMARILLO,0x8fd6f2,0xffb3cf][i],.46));
          await elegir(l,op.indexOf(i0),.1,"Decila despacito: "+pal.toLowerCase()+".");
          palabra.removeFromParent();palabra=pone(pal);cartel.textContent=pal;voz(pal.toLowerCase(),1.5,.8,"Chispa");await espera(1.7);quitar(l,libro);
        }
      }},
    tren:{
      invita:"Al tren le falta un vagón. ¿Encontrás el número?",gracias:"¡Chu-chú! ¡El tren está completo!",
      async jugar(){
        const H=.3,Z=-.34,sobre=g=>{g.position.y=H;return g;};
        const via=grupo(0,H,-.34);pieza(via,"cubo",0x9aa4bd,0,-H/2,.03,2.3,H,.5);for(const z of [-.1,.17])pieza(via,"cubo",0x8c93a8,0,.025,z,2.28,.03,.035);for(let i=0;i<11;i++)pieza(via,"cubo",NOGAL,-1.05+i*.21,.01,.03,.07,.02,.42);
        const col=[ROJO,AZUL,VERDE,NARANJA];
        for(let k=0;k<3;k++){
          S.ronda=k;const a=[1,2+azar(3),5+azar(3)][k],falta=k===0?2:1+azar(3),n=a+falta;
          const l=[sobre(vagon(.95,Z,"",VIOLETA,true))];
          for(let i=0;i<4;i++)if(i!==falta)l.push(sobre(vagon(-.95+i*.475,Z,a+i,col[i])));
          const hueco=ficha(-.95+falta*.475,Z+.04,"?",CREMA,.32);hueco.position.y+=H;di("¿Qué número falta?");
          const op=mezclar([n,...mezclar([n-1>=a&&falta>0?n+4:n-1,n+3,n+5].filter(v=>v>0&&(v<a||v>a+3))).slice(0,2)]),o=op.map((v,i)=>vagon((i-1)*.62,.45,v,col[falta]));
          const g=await elegir(o,op.indexOf(n),.25,"Contá los vagones en voz alta.");
          quitar(hueco);await mover(g,-.95+falta*.475,H,Z);for(let i=0;i<4;i++){cartel.textContent=a+i;voz(NUM[a+i],1.5,1.1,"Chispa");acierto(i*2);await espera(.55);}
          bip(740,.3,"triangle",.12);bip(740,.4,"triangle",.12,.35);[...l,g].forEach(q=>mover(q,q.position.x+3.4,H,Z,1.1,0));await espera(1.15);quitar(l,o);
        }
      }},
    musica:{
      invita:"Las campanitas tocan una canción. ¿La repetís?",gracias:"¡Qué lindo concierto!",
      async jugar(){
        const col=[ROJO,AMARILLO,VERDE,AZUL],l=col.map((c,i)=>campana(fila(4,1.7,i),.12,c)),song=[azar(4)];
        const tocar=i=>{sonido.nota(i);S.saltos.push({g:l[i],t:0});};
        for(let k=0;k<3;k++){
          S.ronda=k;let nuevo=azar(4);if(nuevo===song.at(-1))nuevo=(nuevo+1)%4;song.push(nuevo);
          for(let bien=false;!bien;){
            S.piezas=[];di("Escuchá…");await espera(1.1);
            for(const i of song){tocar(i);await espera(.72);}
            di("¡Ahora vos!");
            bien=await new Promise(listo=>{
              let c=0;const ps=l.map((g,i)=>tocable(g,.2,p=>{
                if(i!==song[c]){erro(p,"¡Casi! Escuchala otra vez.");S.piezas=[];listo(false);return;}
                tocar(i);c++;ps.forEach(q=>q.pista=false);if(c===song.length){S.piezas=[];listo(true);}
                else if(S.seguidas>=pistaDesde())ps[song[c]].pista=true;
              }));
              S.correcta=()=>ps[song[c]];if(S.seguidas>=pistaDesde())ps[song[0]].pista=true;
            });
            S.seguidas=bien?0:(S.seguidas||0)+1;await espera(.8);
          }
          chispas(0,.5,.1);await espera(.5);
        }
      }},
    colores:{
      invita:"En esta casa mezclan pinturas. ¿Qué color va a salir?",gracias:"¡Sos un pintor de primera!",
      async jugar(){
        const M=mezclar([[ROJO,"rojo",AMARILLO,"amarillo",NARANJA,"naranja"],[AZUL,"azul",AMARILLO,"amarillo",VERDE,"verde"],[ROJO,"rojo",AZUL,"azul",VIOLETA,"violeta"],[ROJO,"rojo",0xffffff,"blanco",ROSA,"rosa"]]);
        for(let k=0;k<3;k++){
          S.ronda=k;const [a,na,b,nb,c,nc]=M[k],A=tarro(-.75,-.3,a),B=tarro(-.05,-.3,b),mas=grupo(-.4,.22,-.26),q=ficha(.75,-.3,"?",CREMA,.42);
          pieza(mas,"cubo",CREMA,0,0,0,.2,.05,.05);pieza(mas,"cubo",CREMA,0,0,0,.05,.2,.05);
          for(const y of [-.045,.045])pieza(mas,"cubo",CREMA,.74,y,0,.18,.045,.05);
          di("¿Qué color sale?",`Si mezclás ${na} con ${nb}, ¿qué color sale?`);
          const op=mezclar([c,...mezclar([NARANJA,VERDE,VIOLETA,ROSA].filter(v=>v!==c)).slice(0,2)]),l=op.map((v,i)=>tarro((i-1)*.62,.46,v));
          const g=await elegir(l,op.indexOf(c),.15,"¡Casi! Probá con otro color.");
          voz("¡"+nc+"!",1.5,.95,"Chispa");cartel.textContent="¡"+nc[0].toUpperCase()+nc.slice(1)+"!";quitar(q);await mover(g,.75,0,-.3);chispas(.75,.4,-.3);await espera(1);quitar(A,B,mas,l);
        }
      }}
  };
  const DE_TIPO={mama:"torta",panaderia:"panes",molino:"tamanos",papa:"formas",abuela:"serie",abuelo:"estrellas",tio:"hora",libreria:"letras",jugueteria:"tren"};
  const PROPIOS={vecino3:["serie","flores","Con flores se arma una guirnalda. ¿Cuál sigue?"],vecino5:["tamanos","peces","Los peces quieren ponerse en fila. ¿Los ordenás?"],
    vecino6:["colores"],vecino7:["musica"],vecino8:["colores"],vecino10:["serie","flores","Con flores se arma una guirnalda. ¿Cuál sigue?"]};
  function de(casa){const [id,tema,invita]=PROPIOS[casa.id]||[DE_TIPO[casa.tipo]];return {id,tema,invita:invita||JUEGOS[id].invita};}
  const hecha=casa=>!!P.mesas?.includes(casa.id);

  // ---------- abrir, cerrar y avanzar ----------
  function abrir(casa,sala,alCerrar){
    const j=de(casa),g=new THREE.Group();g.position.set(X,Y,0);sala.add(g);
    const s=S={casa,g,sala,alCerrar,piezas:[],relojes:[],mov:[],papel:[],saltos:[],basura:[],errores:0,fallas:0,ronda:0,k:0,t:0,id:j.id};
    elegida=0;conTeclas=false;soltarControles();document.exitPointerLock?.();
    s.pos=santino.position.clone();s.giro=santino.rotation.y;santino.position.set(X-1.72,.04,-.1);santino.rotation.y=.42;animar("quieto");
    s.marca=pieza(g,"aro",0xffffff,0,0,0,.26,.26,.26,-Math.PI/2);s.marca.visible=false;
    hud.classList.add("enMesa");cartel.hidden=false;
    (async()=>{
      await JUEGOS[j.id].jugar(j.tema);if(S!==s)return;
      const nueva=!hecha(casa);
      if(nueva){(P.mesas??=[]).push(casa.id);P.monedas+=5;guardar();pintarEstrellas();}
      s.piezas=[];s.fin=true;sonido.fiesta();for(let i=0;i<3;i++)chispas((i-1)*.7,.5,0,20);
      di(JUEGOS[j.id].gracias+(nueva?" +5 monedas":""),JUEGOS[j.id].gracias+(nueva?" Ganaste cinco monedas.":""));
      if(acciones.festejo){aTiempo("festejo",1.6);animar("festejo",true,.2);}
      await espera(2.8);cerrar();
    })().catch(e=>{console.warn("Mesa",j.id,e);if(S===s)cerrar();});
  }
  function cerrar(){
    if(!S)return;const s=S;S=null;callar();
    s.g.removeFromParent();for(const b of s.basura)b.dispose();
    santino.position.copy(s.pos);santino.rotation.y=s.giro;animar("quieto");
    hud.classList.remove("enMesa");cartel.hidden=true;soltarControles();s.alCerrar?.();
  }
  const V=new THREE.Vector3();
  function enPantalla(p){p.g.getWorldPosition(V);V.y+=p.alto;V.project(vista);return[(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight];}
  let vista=null;
  // El dedo no tiene que ser exacto: vale la pieza más cercana.
  lienzo.addEventListener("pointerdown",e=>{
    if(!S||!vista||PAUSA.abierta)return;
    pulso.ataque=false;ten.ataque=false;conTeclas=false;
    let mejor=null,d=Math.max(58,innerHeight*.15);
    for(const p of S.piezas){const [x,y]=enPantalla(p),r=Math.hypot(x-e.clientX,y-e.clientY);if(r<d){d=r;mejor=p;}}
    mejor?.fn(mejor);
  });
  function tick(dt,t,camara){
    const s=S;vista=camara;s.t+=dt;s.k=Math.min(1,s.k+dt*2.2);
    // Con teclado o mando: izquierda y derecha eligen, saltar o pegar confirma.
    const orden=[...s.piezas].sort((a,b)=>a.g.position.x-b.g.position.x);
    if(pulso.izq||pulso.der){
      if(conTeclas)elegida+=pulso.der?1:-1;conTeclas=true;
      elegida=(elegida+orden.length)%Math.max(1,orden.length);
    }
    elegida=Math.min(elegida,Math.max(0,orden.length-1));
    if(pulso.ataque||pulso.salto){if(conTeclas)orden[elegida]?.fn(orden[elegida]);else conTeclas=true;}
    sinPulsos();
    if(S!==s)return;
    const sel=conTeclas&&s.piezas.length?orden.filter(p=>s.piezas.includes(p))[Math.min(elegida,s.piezas.length-1)]:null;s.marca.visible=!!sel;
    if(sel){sel.g.getWorldPosition(V);s.g.worldToLocal(V);s.marca.position.set(V.x,Math.max(.02,V.y-.12),V.z+.02);}
    for(const l of ["relojes","mov"]){
      const lista=s[l];s[l]=[];
      for(const o of lista){
        if(l==="relojes"){if((o.t-=dt)<=0)o.r();else s.relojes.push(o);continue;}
        o.t+=dt;const k=Math.min(1,o.t/o.s),u=suave(k);o.g.position.lerpVectors(o.a,o.b,u);o.g.position.y+=Math.sin(Math.PI*k)*o.salto;
        if(k<1)s.mov.push(o);else o.r();
      }
    }
    for(const p of s.piezas){
      p.tiembla=Math.max(0,(p.tiembla||0)-dt);p.g.rotation.z=p.tiembla?Math.sin(p.tiembla*42)*.22:0;
      if(p.pista){p.e0??=p.g.scale.x;p.g.scale.setScalar(p.e0*(1.08+.12*Math.sin(s.t*7)));}
    }
    for(const o of s.saltos){o.t+=dt;const k=Math.min(1,o.t/.4);o.g.rotation.z=Math.sin(k*Math.PI*3)*.25*(1-k);o.g.position.y=Math.sin(k*Math.PI)*.14;}
    s.saltos=s.saltos.filter(o=>o.t<.4);
    for(const o of s.papel){o.t-=dt;o.y-=4*dt;o.m.position.x+=o.x*dt;o.m.position.y+=o.y*dt;o.m.position.z+=o.z*dt;if(o.t<=0)o.m.removeFromParent();}
    s.papel=s.papel.filter(o=>o.t>0);
  }
  // Se acerca a la mesa desde donde estaba la cámara de la casa.
  function camara(v){
    const k=suave(S.k),lejos=Math.max(1,1.75/v.aspect);
    v.position.lerp(V.set(X-.12,1+1.68*lejos,.1+2.6*lejos),k);
    const y=.94+(1.22-.94)*k;v.lookAt(santino.position.x*.64*(1-k)+(X-.12)*k,y,-.2*k);v.updateMatrixWorld();
  }
  return {de,hecha,abrir,cerrar,tick,camara,enPantalla,JUEGOS,get activa(){return !!S;},get sesion(){return S;}};
})();
