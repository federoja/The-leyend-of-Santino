// Cada canal guarda un dibujo independiente. Se comparten dos texturas de 512
// entre todas las regiones, incluso en mallas sin coordenadas UV.
const pinceles = new Map();
function muestras(tipo) {
  if (pinceles.has(tipo)) return pinceles.get(tipo);
  const N=512, lienzo=document.createElement("canvas");
  lienzo.width=lienzo.height=N;
  const c=lienzo.getContext("2d",{willReadFrequently:true}), datos=c.createImageData(N,N);
  const azar=mulberry32(8507), r=(a,b)=>a+(b-a)*azar();
  const gris=v=>"rgb("+Math.round(v)+" "+Math.round(v)+" "+Math.round(v)+")";
  function canal(i,fondo,dibujo){
    c.fillStyle=gris(fondo);c.fillRect(0,0,N,N);
    dibujo();
    const pixels=c.getImageData(0,0,N,N).data;
    for(let j=0;j<pixels.length;j+=4){datos.data[j+i]=pixels[j];datos.data[j+3]=255;}
  }
  // Repetir sólo las pinceladas que cruzan el borde, sin volver a sortearlas.
  function repetir(x,y,w,h,dibujar){
    for(let u=x+w>N?-N:0;u<=(x-w<0?N:0);u+=N)
      for(let v=y+h>N?-N:0;v<=(y-h<0?N:0);v+=N)dibujar(x+u,y+v);
  }
  function oval(x,y,w,h,v,a=0){
    c.fillStyle=gris(v);c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill();
  }
  function motas(n,ancho,alto,contraste){
    for(let j=0;j<n;j++){
      const w=r(.4,ancho),h=r(.4,alto),v=r(128-contraste,128+contraste),a=r(-.38,.38);
      repetir(r(0,N),r(0,N),w+h,w+h,(x,y)=>oval(x,y,w,h,v,a));
    }
  }
  if(tipo==="relieve"){
    canal(0,36,()=>{ // adoquines con canto iluminado y junta hundida
      for(let j=0;j<10;j++){
        let x=j%2*51;
        for(let i=0;i<5;i++){
          const fin=i===4?N+j%2*51:(i+1)*N/5+j%2*51+r(-14,14);
          const w=fin-x-3,h=N/10-3,v=r(104,162),radio=r(5,13);
          repetir(x+1.5,j*N/10+1,w,h,(a,b)=>{
            function bloque(d,alto,color){
              c.fillStyle=gris(color);c.beginPath();c.roundRect(a,b+d,w,alto,radio);c.fill();
            }
            bloque(0,h,v-54);bloque(0,h-4,v+60);bloque(3,h-7,v);
            oval(a+w*.3,b+6,w*.15,1.5,v+36);
            oval(a+w*.79,b+h-10,3,1.9,v-24);
          });
          x=fin;
        }
      }
    });
    canal(1,128,()=>{ // vetas y ojos de la madera
      for(let i=0;i<84;i++){
        const a=r(0,N),b=r(0,N),w=r(.7,5.7),l=r(41,244),g=r(-14,14),v=r(49,193);
        repetir(a,b,24,l,(x,y)=>{
          for(const d of [2,0]){
            c.fillStyle=gris(d?179:v);c.beginPath();c.moveTo(x+d,y);
            c.bezierCurveTo(x+g+w+d,y+l*.35,x-g+w+d,y+l*.61,x+d,y+l);
            c.bezierCurveTo(x-g-w+d,y+l*.58,x+g-w+d,y+l*.35,x+d,y);c.fill();
          }
        });
      }
      for(let j=0;j<7;j++){
        const w=r(6,13),h=w*r(2,3);
        repetir(r(0,N),r(0,N),w+2,h,(x,y)=>{
          for(const s of [1,.81,.53,.34])oval(x,y,w*s,h*s,s===1||s===.53?66:175,.08);
        });
      }
    });
    canal(2,112,()=>{ // ramilletes, con una cara clara y otra a la sombra
      for(let i=0;i<156;i++){
        const a=r(0,6.28),v=r(78,165),s=r(.55,1.25);
        repetir(r(0,N),r(0,N),60,60,(x,y)=>{
          for(const giro of [a,a+1.47,a+3.38]){
            c.save();c.translate(x,y);c.rotate(giro);c.scale(s,s);
            oval(15,3,19,11,v-41);oval(16,0,18,11,v+9);
            c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,-23,36,0);
            c.fillStyle=gris(v+53);c.fill();oval(10,0,12,1,v-15);c.restore();
          }
        });
      }
    });
  }else{
    canal(0,126,()=>{ // pasto corto, tréboles y flores pequeñas
      motas(380,30,12,29);
      for(let i=0;i<245;i++){
        const s=r(.48,1.18),v=r(62,108);
        repetir(r(0,N),r(0,N),30,30,(x,y)=>{
          oval(x,y,13*s,4*s,v);
          for(const j of [-1,0,1])oval(x+j*7*s,y-6*s,3*s,(j?8:11)*s,v+65+j*31,j*.79);
          if(i%11===0){
            for(let k=0;k<5;k++)oval(x+5*Math.cos(k*1.257),y-12+5*Math.sin(k*1.257),3,3,254);
            oval(x,y-12,3,3,166);
          }
        });
      }
    });
    canal(1,128,()=>{ // granulado de la piedra, la nieve y la pintura
      motas(280,34,16,26);motas(1250,9,4,45);motas(5600,2.1,1.5,69);
    });
    canal(2,0,()=>{ // reflejos que se mueven en el agua
      for(let i=0;i<92;i++){
        const w=r(5,32),v=r(85,255);
        repetir(r(0,N),r(0,N),w+13,10,(x,y)=>{
          oval(x,y,w,2.1,v,.06);oval(x+9,y+6,w*.41,1.2,v*.75,-.04);
        });
      }
    });
  }
  c.putImageData(datos,0,0);
  const t=new THREE.CanvasTexture(lienzo);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  pinceles.set(tipo,t);
  return t;
}

// Proyección local: la veta acompaña al tren y las hojas siguen a las ramas.
// Se mezclan las proyecciones en las curvas para que no se corte el dibujo.
function acabado(mat,tipo="pueblo"){
  const anterior=mat.onBeforeCompile, clave=mat.customProgramCacheKey();
  const plano=["calle","pasto","pista","piedra"].includes(tipo);
  const relieve=!plano||tipo==="calle";
  mat.customProgramCacheKey=()=>clave+"|acabado2:"+tipo;
  mat.onBeforeCompile=function(sh,motor){
    anterior.call(this,sh,motor);
    sh.uniforms.tMancha={value:muestras("mancha")};
    if(relieve)sh.uniforms.tRelieve={value:muestras("relieve")};
    const vars="varying vec3 vPincel;"+(plano?"":"varying vec3 vCara;")+"\n";
    sh.vertexShader=vars+sh.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\nvPincel=position;"+(plano?"":"vCara=normal;")+"\n");
    let dibujo;
    if(plano){
      dibujo=`
        vec2 sitio=vPincel.${tipo==="pasto"?"xz":"xy"};
        vec3 golpe=texture2D(tMancha,sitio/5.2).rgb;
        float tiza=golpe.g-.502;
        float luzTinta=tiza*.49;
      `;
      if(tipo==="calle"||tipo==="pasto")dibujo+=`
        float verde=smoothstep(.015,.14,base.g-base.r);
        float mancha=texture2D(tMancha,sitio.yx/14.7).g-.502;
        luzTinta+=mancha*.48+verde*(golpe.r-.495)*1.14;
        base+=verde*smoothstep(.82,.98,golpe.r)*vec3(.49,.32,.25);
        ${tipo==="calle"?`
        float calle=(1.-verde)*(1.-smoothstep(.56,.79,base.g));
        luzTinta+=calle*(texture2D(tRelieve,sitio/3.7).r-.49)*.91;
        `:""}
      `;
      if(tipo==="piedra")dibujo+="luzTinta+=texture2D(tMancha,sitio.yx/9.3).g-.502;";
    }else{
      dibujo=`
        vec3 n=abs(vCara);
        n*=n;n*=n;
        n/=max(dot(n,vec3(1.)),.0001);
        vec3 p=vPincel/3.8;
        vec3 patron=texture2D(tRelieve,p.zy).rgb*n.x+
                    texture2D(tRelieve,p.zx).rgb*n.y+
                    texture2D(tRelieve,p.xy).rgb*n.z;
        float tiza=texture2D(tMancha,p.xy+p.z*vec2(.68,-.56)).g-.502;
        float luzTinta=tiza*.64;
        float hojas=max(smoothstep(.0,.08,base.g-max(base.r,base.b)),
                        smoothstep(.04,.18,base.b-base.g)*smoothstep(.01,.15,base.r-base.g));
        float madera=smoothstep(.005,.085,base.r-base.g)*(1.-smoothstep(.12,.44,base.g));
        // Las molduras doradas y la nieve comparten malla con las paredes.
        float muro=smoothstep(.13,.52,base.g)*smoothstep(.04,.12,base.b)
                  *(1.-smoothstep(-.04,.04,base.b-base.r));
        ${tipo==="montes"?"muro*=1.-smoothstep(.37,.48,base.b);":""}
        float ornamento=mix((patron.r-.49)*muro*.54,(patron.g-.5)*.91,madera);
        ${tipo==="madera"?"ornamento=(patron.g-.50)*.92;hojas=0.;":""}
        ${tipo==="hojas"?"hojas=1.;":""}
        luzTinta+=mix(ornamento,(patron.b-.47)*mix(1.12,.72,smoothstep(.15,.5,base.b)),hojas);
        base+=vec3(.06,.073,.026)*max(0.,patron.b-.64)*hojas;
      `;
    }
    sh.fragmentShader=vars+"uniform sampler2D tMancha;uniform sampler2D tRelieve;\n"+
      sh.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      {
        vec3 base=diffuseColor.rgb;
        ${dibujo}
        diffuseColor.rgb=base*max(vec3(.46),1.+luzTinta*vec3(1.08,1.,.87));
      }
      `);
  };
  return mat;
}
