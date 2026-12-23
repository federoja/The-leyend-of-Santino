// Los hitos y la estela de estrellas son referencias del mundo, no barreras.
const SENDEROS=(()=>{
  const hitos=[];
  const posiciones={
    pradera:[-2.51,-.95,.44], bosque:[-115.4,-170.4,1.92],
    montes:[133,-172,.48], valle:[VALLE_PORTON[0]-3,VALLE_PORTON[1]+2,.47],
    pueblo:[-173,-39,1.72], laguna:[221,-44,-1.35], torre:[acto5.A[0]+3.2,acto5.A[1]+.5,-.55]
  };
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  acabado(mat);
  PORLUGAR.agregar({nombre:"hitos",r:75,lugares:()=>Object.values(posiciones),cargar:async()=>{
    const {scene:modelos}=await loader.loadAsync("hitos.glb");
    for(const [id,[x,z,angulo]] of Object.entries(posiciones)) {
      const g=modelos.getObjectByName(id); if(!g)continue;
      g.traverse(m=>{if(m.isMesh){m.material=mat;m.castShadow=true;m.receiveShadow=true;}});
      g.position.set(x,suelo(x,z),z); g.rotation.y=angulo;
      scene.add(g); hitos.push({id,x,z,g});
      if(id!=="montes")colisiones.push({x,z,r:.68});
    }
  }});
  // Camino de la pradera al puente de las Montañas: rodea el Recreo, que todavía está cerrado.
  function porSubida(){
    const n=SUBIDA.length-1;
    let i=0,mejor=Infinity;
    for(let j=0;j<n-1;j++){
      const [x,z]=SUBIDA[j],[u,v]=SUBIDA[j+1],dx=u-x,dz=v-z;
      const k=Math.max(0,Math.min(1,((J.x-x)*dx+(J.z-z)*dz)/(dx*dx+dz*dz)));
      const l=Math.hypot(J.x-x-k*dx,J.z-z-k*dz);
      if(l<mejor){mejor=l;i=l>9&&k<.05?j:j+1;}
    }
    if(i<n-1&&Math.hypot(J.x-SUBIDA[i][0],J.z-SUBIDA[i][1])<3)i++;
    return SUBIDA[i];
  }
  // La guía de Chispa indica el extremo correcto del puente antes de apuntar al destino.
  function guia() {
    const d=destino();
    if(DUN.dentro)return d;
    if(!d || enCueva)return null;
    if(P.llaveLaguna&&Math.hypot(J.x-262,J.z+48)<30&&d[0]<230)return [228,-48];
    const dist=p=>Math.hypot(J.x-p[0],J.z-p[1]);
    function cruzar(a,b){
      const dx=b[0]-a[0],dz=b[1]-a[1], k=((J.x-a[0])*dx+(J.z-a[1])*dz)/(dx*dx+dz*dz);
      if(k>=1 || dist(b)<1.4)return d;
      if(dist(a)<1.45 || (k>0&&Math.hypot(J.x-a[0]-k*dx,J.z-a[1]-k*dz)<1.9))return b;
      return a;
    }
    if(P.fin1 && !P.lapiz && J.x>-113 && d[0]<-113)return cruzar(PUENTE.a,PUENTE.b);
    if(P.lapiz){
      const {a,b}=PASARELA,arriba=dist(MESETA)<24.3, puente=MONTES.enPaso(J.x,J.z);
      if(!P.regla&&!arriba){
        if(J.x<-90&&J.z<-162)return cruzar(PUENTE.b,PUENTE.a);
        if(!puente&&dist(a)>9)return porSubida();
        if(puente||dist(a)<1.7)return b;
        return a;
      }
      if(P.regla&&(arriba||puente||enParque(J.x,J.z))){
        if(!puente&&dist(b)>1.5)return b;
        if(dist(a)>1.5)return a;
      }
      if(P.regla&&!P.portonValle&&J.x>92&&J.z<-105)return SUBIDA[3];
    }
    if(P.portonValle&&P.jefeValle&&dist(PATIO)<20.6)return VALLE_PORTON;
    if(P.portonValle&&!P.jefeValle&&dist(PATIO)>20.5&&dist(VALLE_PORTON)>2.9)return VALLE_PORTON;
    if(P.campana){
      if(Math.hypot(J.x+215,J.z+45)<44&&Math.hypot(d[0]+215,d[1]+45)>75)return [-169,-43];
      // El avión de papel ahorra los 400 metros entre las dos islas.
      const vuelo=AVION.parada(d);
      if(vuelo)return vuelo;
      // Primero hay que salir de la isla actual, aunque la otra figure antes en la lista.
      let entrada=null;
      for(let i=0;i<PUENTES_TIERRA.length;i++){
        const {A,B}=PUENTES_TIERRA[i], t=TIERRAS[i];
        if(!t)continue;
        const local=(x,z)=>Math.hypot(x-t.c[0],z-t.c[1]) < t.r;
        const dx=B[0]-A[0],dz=B[1]-A[1],k=((J.x-A[0])*dx+(J.z-A[1])*dz)/(dx*dx+dz*dz);
        if(k>0 && k<1 && Math.hypot(J.x-A[0]-k*dx,J.z-A[1]-k*dz)<2){
          // en los últimos pasos del puente ya se mira hacia lo que sigue
          const sale=local(...d)?B:A;
          if(dist(sale)>1.4)return sale;
          if(sale===B)return d;
        }
        if(local(J.x,J.z)&&!local(...d))return cruzar(B,A);
        if(!local(J.x,J.z)&&local(...d))entrada=cruzar(A,B);
      }
      if(entrada)return entrada;
      // De la Torre se vuelve por el mismo puente (después del final hay letras en todo el mundo).
      if(P.final&&Math.hypot(d[0]-TORRE[0],d[1]-TORRE[1])>26){
        const {A,B}=acto5,dx=B[0]-A[0],dz=B[1]-A[1],k=((J.x-A[0])*dx+(J.z-A[1])*dz)/(dx*dx+dz*dz);
        if(k>.01&&k<1&&Math.hypot(J.x-A[0]-k*dx,J.z-A[1]-k*dz)<3)return A;
        if(dist(TORRE)<26)return cruzar(B,A);
      }
      // Solo si el destino es la Torre: a Lucía todavía hay que devolverle a Michi.
      if(d===DUN.PUERTA&&dist(TORRE)>26)return cruzar(acto5.A,acto5.B);
    }
    return d;
  }
  // Red de caminos del bosque. Las estrellas pueden doblar e indicar la vuelta
  // hacia Martina aunque las vocales se junten en otro orden.
  const red=[], cruces=new Map();
  function unir(a,b){
    const longitud=Math.hypot(a.x-b.x,a.z-b.z);
    if(longitud>.001){a.lados.push([b,longitud]);b.lados.push([a,longitud]);}
  }
  for(const tramo of [...LIBROS,[PUENTE.a,PUENTE.b],...PUEBLO.calles]){
    const curva=new THREE.CatmullRomCurve3(tramo.map(([x,z])=>new THREE.Vector3(x,0,z)));
    let anterior;
    const n=tramo.length-1;
    for(let i=0;i<n;i++){
      const pasos=Math.ceil(Math.hypot(tramo[i+1][0]-tramo[i][0],tramo[i+1][1]-tramo[i][1])/1.25);
      for(let j=0;j<=pasos;j++){
        if(i&&j===0)continue;
        const {x,z}=curva.getPoint((i+j/pasos)/n), llave=x.toFixed(2)+"/"+z.toFixed(2);
        let nodo=cruces.get(llave);
        if(!nodo){nodo={x,z,lados:[]};cruces.set(llave,nodo);red.push(nodo);}
        if(anterior)unir(anterior,nodo);anterior=nodo;
      }
    }
  }
  function trayectoria(d){
    if(!d||!P.fin1)return;
    const enVilla=P.campana&&Math.hypot(J.x+215,J.z+45)<55&&Math.hypot(d[0]+215,d[1]+45)<55;
    const vuelta=P.lapiz&&!P.regla&&J.x<-90&&J.z<-162;
    if(!enVilla&&(P.lapiz&&!vuelta||d[0]>-86||d[1]>-164||J.x>8||J.z>-101))return;
    let inicio,fin,di=enVilla?11:6.5,df=2.7;
    for(const n of red){
      const a=Math.hypot(n.x-J.x,n.z-J.z),b=Math.hypot(n.x-d[0],n.z-d[1]);
      if(a<di){inicio=n;di=a;} if(b<df){fin=n;df=b;}
    }
    if(!inicio||!fin||inicio===fin)return;
    const cola=[fin], valor=new Map([[fin,0]]), siguiente=new Map();
    for(let i=0;i<cola.length;i++){
      const n=cola[i];
      for(const [v,l] of n.lados){
        const k=valor.get(n)+l;
        if((valor.get(v)??Infinity)<=k)continue;
        valor.set(v,k);siguiente.set(v,n);cola.push(v);
      }
    }
    if(!siguiente.has(inicio))return;
    const puntos=[];let longitud=0,ant=J;
    for(let n=di>1.6?inicio:siguiente.get(inicio);n&&longitud<11;n=siguiente.get(n)){
      const l=Math.hypot(n.x-ant.x,n.z-ant.z);
      if(l>.001)puntos.push({n,l,desde:longitud});
      longitud+=l;ant=n;
    }
    return puntos;
  }
  // Fuera de los caminos la estela rodea piedras, casas y al crayón gigante en vez de cruzarlos.
  // Primero prueba lo más directo. Si así no se llega (detrás del taller iba y venía sin decidirse), da toda la
  // vuelta por un solo lado, el más corto, y no cambia de lado hasta salir.
  let ladoFijo=0,metaFija=null;
  function rodeo(d){
    if(enPuente(J.x,J.z)||puenteEn(J.x,J.z)>-90)return;
    const cosas=[],torre=MUNDO.lugares.crayon;
    if(torre)cosas.push({x:torre.x,z:torre.z,r:5.3});
    for(const c of colisiones)
      if(c.r>0&&!c.montes&&Math.hypot(c.x-J.x,c.z-J.z)<24+c.r)cosas.push(c);
    const total=Math.hypot(d[0]-J.x,d[1]-J.z);
    function trazar(fijo){
      const puntos=[];let x=J.x,z=J.z,desde=0,doblo=false,L=total;
      for(let i=0;i<48;i++){
        let hx=d[0]-x,hz=d[1]-z;L=Math.hypot(hx,hz);
        if(L<1||Math.hypot(x-J.x,z-J.z)>20&&L<total-8)break;
        hx/=L;hz/=L;
        let traba=null,cerca=9;
        for(const c of cosas){
          const cx=c.x-x,cz=c.z-z,l=Math.hypot(cx,cz),proy=cx*hx+cz*hz,R=c.r+.8;
          // Si el destino está pegado a esta cosa hay que poder llegar.
          if(proy<=0||proy-R>L||Math.hypot(d[0]-c.x,d[1]-c.z)<R)continue;
          if(Math.abs(cx*hz-cz*hx)<R&&l-R<cerca){cerca=l-R;traba={cx,cz,l,R};}
        }
        if(traba){
          // Al dar la vuelta por un lado, el rumbo libre tiene que esquivar también lo que está pegado.
          for(let v=0;v<7;v++){
            const {cx,cz,l,R}=traba,lado=fijo||(cx*hz-cz*hx>=0?1:-1);
            const g=(l>R?Math.asin(R/l):Math.PI/2+.35)*lado,s=Math.sin(g),c=Math.cos(g);
            hx=(cx*c-cz*s)/l;hz=(cx*s+cz*c)/l;
            if(!fijo)break;
            traba=null;cerca=2.2;
            for(const o of cosas){
              const ox=o.x-x,oz=o.z-z,ol=Math.hypot(ox,oz),R2=o.r+.8,p=ox*hx+oz*hz;
              if(p<=.05||Math.hypot(d[0]-o.x,d[1]-o.z)<R2)continue;
              if(Math.abs(ox*hz-oz*hx)<R2-.06&&ol-R2<cerca){cerca=ol-R2;traba={cx:ox,cz:oz,l:ol,R:R2};}
            }
            if(!traba)break;
          }
          doblo=true;
        }
        const p={x:x+hx,z:z+hz};puntos.push({n:p,l:1,desde});desde++;x=p.x;z=p.z;
      }
      return {puntos,doblo,llega:L<1||Math.hypot(x-J.x,z-J.z)>20&&L<total-8};
    }
    if(!metaFija||Math.hypot(d[0]-metaFija[0],d[1]-metaFija[1])>4){ladoFijo=0;metaFija=[d[0],d[1]];}
    const libre=trazar(0);
    if(libre.llega){
      if(!libre.doblo){ladoFijo=0;return;}
      if(!ladoFijo)return libre.puntos.slice(0,9);
    }
    const a=trazar(1),b=trazar(-1),de=q=>q>0?a:b;
    if(!ladoFijo||!de(ladoFijo).llega&&de(-ladoFijo).llega)
      ladoFijo=a.llega&&(!b.llega||a.puntos.length<=b.puntos.length)?1:b.llega?-1:0;
    return (ladoFijo?de(ladoFijo):libre).puntos.slice(0,9);
  }
  let recorrido;
  function seguir(dist){
    if(!recorrido)return;
    let ant=J;
    for(const {n,l,desde} of recorrido){
      const k=(dist-desde)/l;
      if(k<=1)return {x:ant.x+(n.x-ant.x)*k,z:ant.z+(n.z-ant.z)*k};
      ant=n;
    }
  }
  // En la primera misión los destellos siguen la curva y doblan en el desvío del taller.
  const primera=new THREE.CatmullRomCurve3([[0,6],[0,1],[pathX(-8),-8],...DESVIOS[0].slice(0,4)]
    .map(([x,z])=>new THREE.Vector3(x,0,z)));
  const caminoPapa=primera.getSpacedPoints(104);
  function sobreSendero(){
    if(P.papaHablo || J.z<-24.6)return -1;
    let cerca=2.9*2.9,mejor=-1;
    for(let j=0;j<caminoPapa.length;j++){
      const p=caminoPapa[j],d=(p.x-J.x)**2+(p.z-J.z)**2;
      if(d<cerca){cerca=d;mejor=j}
    }
    return mejor;
  }
  const silueta=new THREE.Shape();
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5, r=i%2 ? .48 : 1;
    if(i)silueta.lineTo(Math.sin(a)*r,Math.cos(a)*r);else silueta.moveTo(0,1);
  }
  silueta.closePath();
  const guiaMat=new THREE.MeshBasicMaterial({color:0xffdb60,side:THREE.DoubleSide});
  BRILLA.push([guiaMat,1.35]);
  const huellas=new THREE.InstancedMesh(new THREE.ShapeGeometry(silueta),guiaMat,6);
  huellas.frustumCulled=false; huellas.visible=false; scene.add(huellas);
  let hasta=0, luego=0, meta=null;
  const m=new THREE.Object3D();
  function mostrar() {hasta=performance.now()+12500; luego=0;}
  function tick(t,dt) {
    for(const {id,x,z,g} of hitos) {
      g.visible=!enCueva&&cine.lugar!=="sala"&&Math.hypot(camera.position.x-x,camera.position.z-z)<72&&(id!=="montes"||P.lapiz);
      if(g.visible&&id==="montes")g.position.y=suelo(x,z);
    }
    const now=performance.now();
    huellas.visible=false;
    const buscando=P.campana&&!llavesTorre()&&(P.guiaLlave||(!P.llavePueblo&&Math.hypot(J.x+215,J.z+45)<49));
    if (!jugando || cine.activa || pausa || dlg.abierto || enCueva || DUN.dentro || batalla || JEFE.activo || KER.juego ||
        (!buscando&&now>hasta&&(P.papaHablo||P.final)))return;
    if(now>=luego){meta=guia();recorrido=trayectoria(meta)||(meta&&P.papaHablo?rodeo(meta):undefined);luego=now+185;}
    if(!meta)return;
    const dx=meta[0]-J.x,dz=meta[1]-J.z,L=Math.hypot(dx,dz);
    if(L<2.25)return;
    const inicio=sobreSendero();
    huellas.count=0;
    for(let i=0;i<6;i++){
      const a=i+.85, k=a/6, dist=1.25+Math.min(6,L-2)*k;
      const sobre=inicio>=0?caminoPapa[Math.min(104,inicio+Math.round(dist*3.16))]:seguir(dist);
      const x=sobre?sobre.x:J.x+dx/L*dist,z=sobre?sobre.z:J.z+dz/L*dist, y=suelo(x,z);
      if(y< -6.9||aguaEn(x,z)||dist>L-.5)break;
      if(colCerca(x,z).some(c=>(x-c.x)**2+(z-c.z)**2<c.r*c.r))break;
      const onda=Math.sin(t*4-i*1.25);
      m.position.set(x,y+.49+.072*onda,z); m.scale.setScalar(.102+.029*onda);
      m.quaternion.copy(camera.quaternion);m.rotateZ(onda*.15);
      m.updateMatrix(); huellas.setMatrixAt(huellas.count++,m.matrix);
    }
    huellas.visible=huellas.count>0; huellas.instanceMatrix.needsUpdate=true;
  }
  // para las pruebas: hacia dónde mandan las estrellas a esta distancia
  function rumbo(d,dist){recorrido=trayectoria(d)||rodeo(d);return seguir(dist)||null;}
  return {tick,mostrar,guia,huellas,rumbo};
})();
