const pairs=[["Evening.","Buenas tardes."],["It sings. Listen.","Canta. Escuchá."],["Mind the edge.","Cuidado con el borde."],["There you are.","Ahí estás."],["Still in one piece, I see.","Veo que seguís de una pieza."],["You hum when you walk. Did you know?","Tarareás al caminar. ¿Lo sabías?"],["Good light for it.","Hay buena luz para eso."],["Go well.","Que te vaya bien."],["Do not let me keep you.","No quiero demorarte."],["Fine evening for mending a valley.","Linda tarde para reparar un valle."],["I had forgotten how the air sounds.","Había olvidado cómo suena el aire."],["They talk of you at every court.","Hablan de vos en cada patio."],["Listen to that. Three, four voices now.","Escuchá. Ya son tres, cuatro voces."],["The strings are humming again. You can feel it in your teeth.","Las cuerdas vuelven a vibrar. Lo sentís hasta en los dientes."],["Hello!","¡Hola!"],["Is that sword heavy?","¿Pesa mucho esa espada?"],["I counted the lights again.","Volví a contar las luces."],["Watch this. No, wait. Watch.","Mirá esto. No, esperá. Mirá."],["Are you going to the Crown?","¿Vas a la Corona?"],["Behind you!","¡Detrás tuyo!"],["That is the way!","¡Así se hace!"],["Do not let it settle!","¡No dejes que se asiente!"],["Again! Again!","¡Otra vez! ¡Otra vez!"],["Mind the big one!","¡Cuidado con el grande!"],["We are with you!","¡Estamos con vos!"],["Sing it down!","¡Vencelo con el canto!"],["You are bleeding light. Sit a moment.","Estás perdiendo luz. Sentate un momento."],["Hum the note. Go on.","Tarareá la nota. Vamos."],["That looks worse than it is, I hope.","Espero que parezca peor de lo que es."]];
const es=new Map(pairs);
export function installApexRuntime(g,world,q){
 if(window.__hfApex)return window.__hfApex;let wen=null,repairs=0;
 if(world==='aetheria'){
  wen=g.people?.list?.find(n=>n.def?.id==='wen');if(wen)wen.def.role='Hijo de un cantor';
  const emit=g.emit;g.emit=function(type,data,...rest){if((type==='bark'||type==='dialogue')&&typeof data?.text==='string'&&es.has(data.text))data={...data,text:es.get(data.text)};return emit.call(this,type,data,...rest)};
  const before=()=>{if(!wen||!g.player?.pos||g.cine)return;const p=g.player.pos;if(Math.hypot(p.x-wen.x,p.z-wen.z)>35)return;const pipe=g.people.pipe,holder=pipe.scene.getObjectByName('HIGHFLY_PEOPLE_VISUAL_wen');if(holder)holder.visible=false;
   const floor=g.world.floorBelow(wen.x,Math.max(p.y,wen.y)+3,wen.z,12);
   if(Number.isFinite(floor)&&Math.abs(floor-wen.y)>.5&&Math.abs(floor-p.y)<4){wen.y=floor;repairs++}
   wen.root.visible=true;wen.root.position.set(wen.x,wen.y,wen.z);for(const mesh of wen.meshes)mesh.visible=true;wen.root.updateMatrixWorld(true);
  };
  if(Array.isArray(g.people?.pipe?.onBeforeScene))g.people.pipe.onBeforeScene.push(before);
 }
 const measure=()=>({world,engine:world==='monolith'?'Unsung post backend':'Unsung native',native:window.__hfUniversal?.measure?.()??window.__hfAndroidPixels?.measure?.()??null,fps:window.__hfGpuStats?.fps??window.__gov?.fps??window.__hfUniversal?.measure?.()?.fps??null,wen:wen?{id:wen.def.id,x:wen.x,y:wen.y,z:wen.z,meshes:wen.meshes.length,visible:wen.root.visible,repairs}:null,translatedBarks:es.size});
 const api={world,measure};window.__hfApex=api;
 if(q.has('hfdebug')){const el=document.createElement('div');el.style.cssText='position:fixed;left:8px;bottom:8px;z-index:100020;pointer-events:none;background:#181029d9;padding:6px;border-radius:6px;color:white;font:11px monospace';document.body.append(el);setInterval(()=>{const m=measure();el.textContent='APEX '+world+' · '+(Number.isFinite(m.fps)?Math.round(m.fps)+' FPS':'FPS n/d')+(m.native?.internal?' · '+m.native.internal.join('×'):'')},1000)}
 return api;
}
export function placeApexPortal(g,gate,origin,install){
 const base=Number.isFinite(origin.y)?origin.y:g.player.pos.y;let chosen=null;
 for(const [dx,dz] of [[7,0],[0,7],[-7,0],[0,-7],[5,5]]){const x=gate.x+dx,z=gate.z+dz;g.world.stream(x,z,8);const y=g.world.floorBelow(x,base+4,z,12);if(Number.isFinite(y)&&Math.abs(y-base)<2.8){chosen={x,y,z};break}}
 if(!chosen)chosen={x:gate.x+5,z:gate.z,y:base};
 const o=install(g,chosen,'VALLE DE LOS TITANES');if(!o)throw Error('Portal físico ausente');o.position.set(chosen.x,chosen.y+3.65,chosen.z);o.rotation.y=Math.atan2(gate.x-chosen.x,gate.z-chosen.z);
 const ring=o.children[0];if(ring?.isMesh){const halo=ring.clone();halo.scale.setScalar(1.12);halo.position.z=-.45;o.add(halo)}
 o.updateMatrixWorld(true);window.__hfApexPortal={x:chosen.x,y:chosen.y,z:chosen.z,visible:o.visible,meshCount:o.children.length};return o;
}
