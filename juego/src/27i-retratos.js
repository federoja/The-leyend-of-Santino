// Seguir la intensidad y las pausas de la pista local sin añadir nodos de audio.
function nivelDialogo(t) {
  if (!dlg.abierto) return 0;
  if (HABLA.grabada) {
    if (!HABLA.fuente || !HABLA.muestras) return 0;
    const i=Math.floor((audio.currentTime-HABLA.comienzo)*HABLA.fuente.buffer.sampleRate);
    let sum=0;
    for(let k=0;k<64;k++) sum+=Math.abs(HABLA.muestras[i+k*13]||0);
    return Math.min(1,Math.max(0,sum*.205-.035));
  }
  // Síntesis del navegador o sin audio. Dejar la cara en reposo al final de la frase.
  const edad=(performance.now()-dlg.desde)/1000;
  if (edad>.42+elDlgTexto.textContent.length*.061) return 0;
  return Math.max(0,.32+.36*Math.sin(29*t)+.21*Math.cos(17*t));
}
function expresionSantino(){
  if(fiesta && cine.lugar!=="sala" || gestoT>0 && /baile|saludo|festejo/.test(gesto))return "alegría";
  if(dlg.abierto){
    const texto=elDlgTexto.textContent;
    if(/no dan nada de miedo|lo logr|gracias|felicita|ganamos|genial|bienvenid|¡vamos|amig[oa]/i.test(texto))return "alegría";
    if(/miedo|nervios|asusta|auxilio|cuidado|peligro|¡grr/i.test(texto))return "miedo";
    if(/perdí|extrañ|triste|se llevó|no puedo|sin colores|llor/i.test(texto))return "tristeza";
    if(/¡oh|¡guau|¡uy|¡wow|¿qué|¿dónde|¿cómo|¡mirá|sorpresa/i.test(texto))return "sorpresa";
  }
  if(!cine.activa&&jugando){
    if(animActual==="dolor")return "miedo";
    if(J.alto>.4&&J.vy>0)return "sorpresa";
  }
  return "";
}
function animarRetratos(t,dt){
  const quien=dlg.abierto?elDlgQuien.textContent:"", v=nivelDialogo(t);
  const tono=expresionSantino();
  for (const [id,actor] of retratosVivos) {
    if (!actor.tick) continue;
    if(id!=="santino" && !NPC[id]?.p.visible) continue;
    const esSanti=id==="santino";
    let mirada=0;
    if(esSanti){
      const otro=quien&&quien!=="Santino"&&Object.values(NPC).find(n=>n.nombre===quien);
      if(otro&&!cine.activa){
        const rumbo=Math.atan2(otro.x-J.x,otro.z-J.z);
        mirada=Math.sin(rumbo-J.rumbo)*1.8;
      }else if(!cine.activa&&jugando)mirada=-santino.rotation.z*4;
      else mirada=.44*Math.sin(2.1*Math.floor(t*.84));
    }
    const hablando=quien===(esSanti?"Santino":NPC[id].nombre);
    const saluda=!esSanti&&!cine.activa&&NPC[id].saludo>0;
    if(!esSanti)mirada=cine.activa?0:(NPC[id].mira||0)*.74;
    const emocion=apertura.animo(esSanti?"Santino":NPC[id].nombre)||(esSanti?tono:hablando?(tono||"alegría"):saluda?"alegría":"");
    actor.tick(t,dt,hablando?v:0,emocion,mirada,saluda,hablando);
  }
}

