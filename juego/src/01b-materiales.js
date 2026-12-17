// Texturas del cuento. El mismo dibujo se repite en todo el camino, sin descargas.
function pintura(w,h,semilla,dibujar) {
  const c=document.createElement("canvas"); c.width=w; c.height=h;
  const ctx=c.getContext("2d"), azar=mulberry32(semilla);
  const r=(a,b)=>a+azar()*(b-a);
  const mancha=(x,y,rx,ry,col,ang=0)=>{
    ctx.fillStyle=col; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,ang,0,Math.PI*2); ctx.fill();
  };
  dibujar(ctx,r,mancha);
  const mapa=new THREE.CanvasTexture(c); mapa.colorSpace=THREE.SRGBColorSpace;
  mapa.wrapS=mapa.wrapT=THREE.RepeatWrapping;
  mapa.anisotropy=2;
  return mapa;
}
function tablones() {
  return pintura(512,512,49,(c,r,oval)=>{
    c.fillStyle="#9b5c3d"; c.fillRect(0,0,512,512);
    for(let j=0;j<8;j++) for(let i=-1;i<2;i++) {
      const x=i*256+j%2*128,y=j*64;
      c.fillStyle=["#d99e6d","#deaa78","#e6b681","#e8b078"][(i+3+j*3)%4];
      c.fillRect(x+1,y+1,254,62);
      c.fillStyle="#fff0bd77"; c.fillRect(x+1,y+1,254,3);
      for(let n=0;n<9;n++) oval(x+r(60,196),y+r(6,58),r(14,57),r(.45,1.6),n%2?"#974a2926":"#ffebc047",r(-.02,.02));
      oval(x+8,y+10,1.6,1.6,"#783d28aa");
    }
  });
}
function caminoPintado() {
  return pintura(384,1024,486,(c,r,oval)=>{
    const g=c.createLinearGradient(0,0,384,0);
    for(const [f,col] of [[0,"#9fa253"],[.085,"#c29152"],[.23,"#e2b671"],[.45,"#efc586"],[.77,"#e8b773"],[.92,"#c39655"],[1,"#a7ac61"]])g.addColorStop(f,col);
    c.fillStyle=g; c.fillRect(0,0,384,1024);
    for(let i=0;i<670;i++) {
      const x=r(0,384),y=r(0,1024);
      oval(x,y,r(3,26),r(1,9),i%2?"#91493510":"#ffefba2e",r(-.35,.35));
    }
    // Piedritas con sombra en un borde y luz en el otro.
    for(let i=0;i<245;i++) {
      const a=r(0,1), x=i%2?384-a*a*188:a*a*188, y=r(8,1016),s=r(.9,6.4);
      oval(x,y+1.4,s*1.4,s*.81,"#75422b6f");
      oval(x,y,s*1.35,s*.78,["#fbda9f","#c18854","#da9c63","#ffdfa1"][i%4]);
    }
    for(let i=0;i<390;i++) {
      const x=r(-6,24), y=r(0,1024);
      oval(i%2?384-x:x,y,r(3,12),r(2,8),["#8eb045","#799e3c","#b0c655","#bbab54"][i%4],r(-1,1));
    }
  });
}
function corteza() {
  return pintura(256,1024,34,(c,r,oval)=>{
    c.fillStyle="#874529"; c.fillRect(0,0,256,1024);
    for(let i=0;i<20;i++) {
      c.fillStyle=["#bd6e38","#96502f","#a65b2e","#ce7c44"][i%4];
      c.fillRect(i*12.8,0,11.7,1024);
    }
    for(let i=0;i<450;i++)oval(r(0,256),r(0,1024),r(.6,3),r(4,48),i%2?"#5b302d88":"#ffc67964",r(-.06,.06));
    for(let y=81;y<980;y+=185)for(let j=0;j<3;j++)oval(60+(y%96),y,10-3*j,22-7*j,j===1?"#efa15d":"#6c3625");
  });
}
function paredCueva() {
  return pintura(512,256,123,(c,r,oval)=>{
    c.fillStyle="#413953";c.fillRect(0,0,512,256);
    for(let row=0;row<4;row++)for(let j=-1;j<4;j++){
      const x=j*128+row%2*64,y=row*64;
      c.fillStyle=["#82759f","#736890","#8b80a4","#796a99","#9484b1"][(j+1+row*3)%5];
      c.beginPath(); c.roundRect(x+1,y+1,126,62,r(7,15));c.fill();
      c.fillStyle="#d0c1dc6b";c.fillRect(x+12,y+2,104,4);
      c.fillStyle="#42365c50";c.fillRect(x+10,y+55,108,7);
      for(let k=0;k<6;k++)oval(x+r(14,108),y+r(11,49),r(2,8),r(2,5),"#4b356328");
    }
  });
}
