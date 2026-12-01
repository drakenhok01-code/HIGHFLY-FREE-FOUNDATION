const pairs=[["Evening.","Buenas tardes."],["It sings. Listen.","Canta. Escuchá."],["Mind the edge.","Cuidado con el borde."],["There you are.","Ahí estás."],["Still in one piece, I see.","Veo que seguís de una pieza."],["You hum when you walk. Did you know?","Tarareás al caminar. ¿Lo sabías?"],["Good light for it.","Hay buena luz para eso."],["Go well.","Que te vaya bien."],["Do not let me keep you.","No quiero demorarte."],["Fine evening for mending a valley.","Linda tarde para reparar un valle."],["I had forgotten how the air sounds.","Había olvidado cómo suena el aire."],["They talk of you at every court.","Hablan de vos en cada patio."],["Listen to that. Three, four voices now.","Escuchá. Ya son tres, cuatro voces."],["The strings are humming again. You can feel it in your teeth.","Las cuerdas vuelven a vibrar. Lo sentís hasta en los dientes."],["Hello!","¡Hola!"],["Is that sword heavy?","¿Pesa mucho esa espada?"],["I counted the lights again.","Volví a contar las luces."],["Watch this. No, wait. Watch.","Mirá esto. No, esperá. Mirá."],["Are you going to the Crown?","¿Vas a la Corona?"],["Behind you!","¡Detrás tuyo!"],["That is the way!","¡Así se hace!"],["Do not let it settle!","¡No dejes que se asiente!"],["Again! Again!","¡Otra vez! ¡Otra vez!"],["Mind the big one!","¡Cuidado con el grande!"],["We are with you!","¡Estamos con vos!"],["Sing it down!","¡Vencelo con el canto!"],["You are bleeding light. Sit a moment.","Estás perdiendo luz. Sentate un momento."],["Hum the note. Go on.","Tarareá la nota. Vamos."],["That looks worse than it is, I hope.","Espero que parezca peor de lo que es."]];
const es=new Map(pairs);

export function installApexRuntime(g,world,q){
 if(window.__hfApex)return window.__hfApex;
 let wen=null,wenHolder=null,wenBody=[],wenSkinDraws=0,wenSkinFrame=-100,repairs=0,wenDraws=0,portalDraws=0,frames=0,lastWenDraw=0,lastPortalDraw=0,lastSync=0,portal=null,portalSite=null;
 const pipe=g.people?.pipe??g.pipe,scene=pipe?.scene,renderer=pipe?.renderer;
 const originalRender=renderer?.render;
 const monitor=(obj,kind)=>{if(obj.userData.hf631Watched)return;obj.userData.hf631Watched=true;const old=obj.onAfterRender;obj.onAfterRender=function(...a){old?.apply(this,a);if(a[1]!==scene)return;if(kind==='wen'){wenDraws++;lastWenDraw=performance.now()}else{portalDraws++;lastPortalDraw=performance.now()}}};
 if(world==='aetheria'){
  wen=g.people?.list?.find(n=>n.def?.id==='wen');if(wen)wen.def.role='Hijo de un cantor';
  const emit=g.emit;g.emit=function(type,data,...rest){if((type==='bark'||type==='dialogue')&&typeof data?.text==='string'&&es.has(data.text))data={...data,text:es.get(data.text)};return emit.call(this,type,data,...rest)};
  if(wen)for(const m of wen.meshes)monitor(m,'wen');
  if(renderer&&scene&&typeof originalRender==='function'){
   // Last writer: run after all native and asynchronous reskin before-scene hooks.
   // No extra renderer, frame, context, model or shadow caster.
   renderer.render=function(sc,cam,...rest){
    if(sc===scene){frames++;const p=g.player?.pos,now=performance.now();
     if(wen&&p&&!g.cine&&Math.hypot(p.x-wen.x,p.z-wen.z)<65){
      const holder=scene.getObjectByName('HIGHFLY_PEOPLE_VISUAL_wen');
      if(holder&&holder!==wenHolder){wenHolder=holder;wenBody=[];holder.traverse(m=>{if(!m.isSkinnedMesh||/sword|shield|helmet|visor|cape|dagger|bow|staff/i.test(m.name))return;wenBody.push(m);const old=m.onAfterRender;m.onAfterRender=function(...a){old?.apply(this,a);if(a[1]===scene){wenSkinDraws++;wenSkinFrame=frames;wenDraws++;lastWenDraw=performance.now()}}})}
      if(wenHolder){if(wenHolder.parent!==scene)scene.add(wenHolder);wenHolder.visible=true;wenHolder.position.set(wen.x,wen.y,wen.z);wenHolder.rotation.y=wen.yaw;for(const m of wenBody){m.visible=true;m.frustumCulled=false}wenHolder.updateMatrixWorld(true)}
      if(wen.root.parent!==scene)scene.add(wen.root);
      if(now-lastSync>250){lastSync=now;const floor=g.world.floorBelow(wen.x,Math.max(p.y,wen.y)+3,wen.z,12);if(Number.isFinite(floor)&&Math.abs(floor-wen.y)>.22&&Math.abs(floor-p.y)<4){wen.y=floor;repairs++}}
      wen.root.visible=true;wen.root.position.set(wen.x,wen.y,wen.z);const fallback=!wenHolder||wenBody.length<5||frames-wenSkinFrame>2;for(const m of wen.meshes){m.visible=fallback;m.frustumCulled=false}wen.root.updateWorldMatrix(true,true);if(wenHolder){wenHolder.position.set(wen.x,wen.y,wen.z);wenHolder.updateMatrixWorld(true)}
     }
     if(portal&&portalSite&&p){
      const near=Math.hypot(p.x-portalSite.x,p.z-portalSite.z)<650;
      if(portal.parent!==scene)scene.add(portal);if(!portal.userData.hfNexus)portal.visible=near;
      if(near){if(!portal.userData.hfNexus)portal.rotation.y=Math.atan2(cam.position.x-portalSite.x,cam.position.z-portalSite.z);portal.updateWorldMatrix(true,true)}
     }
    }
    return originalRender.call(this,sc,cam,...rest);
   };
  }
 }
 const measure=()=>({world,engine:world==='monolith'?'Unsung post backend':'Unsung native',native:window.__hfUniversal?.measure?.()??window.__hfAndroidPixels?.measure?.()??null,fps:window.__hfGpuStats?.fps??window.__gov?.fps??window.__hfUniversal?.measure?.()?.fps??null,wen:wen?{id:wen.def.id,x:wen.x,y:wen.y,z:wen.z,meshes:wen.meshes.length,visible:wen.root.visible,attached:wen.root.parent===scene,repairs,draws:wenDraws,lastDraw:lastWenDraw,skinDraws:wenSkinDraws,skinMeshes:wenBody.length,skinAttached:wenHolder?.parent===scene,skinMaterial:wenBody[0]?.material.type}:null,portal:portal?{draws:portalDraws,lastDraw:lastPortalDraw,attached:portal.parent===scene,visible:portal.visible,...portalSite}:null,frames,translatedBarks:es.size});
 const api={world,measure,registerPortal(o,site){portal=o;portalSite=site;o.traverse(m=>{if(m.isMesh||m.isSprite){m.frustumCulled=false;monitor(m,'portal')}})}};window.__hfApex=api;
 if(q.has('hfdebug')){const el=document.createElement('div');el.style.cssText='position:fixed;left:8px;bottom:8px;z-index:100020;pointer-events:none;background:#181029d9;padding:6px;border-radius:6px;color:white;font:11px monospace';document.body.append(el);setInterval(()=>{const m=measure();el.textContent='APEX R4 '+world+' · '+(Number.isFinite(m.fps)?Math.round(m.fps)+' FPS':'FPS n/d')+(m.wen?' | Wen '+m.wen.draws+' · Portal '+(m.portal?.draws??0):'')},1000)}
 return api;
}
export function placeApexPortal(g,gate,origin,install){
 const base=Number.isFinite(origin.y)?origin.y:g.player.pos.y;let chosen=null;
 for(const [dx,dz] of [[7,0],[0,7],[-7,0],[0,-7],[5,5]]){const x=gate.x+dx,z=gate.z+dz;g.world.stream(x,z,8);const y=g.world.floorBelow(x,base+4,z,12);if(Number.isFinite(y)&&Math.abs(y-base)<2.8){chosen={x,y,z};break}}
 if(!chosen)chosen={x:gate.x+5,z:gate.z,y:base};
 const o=install(g,chosen,'VALLE DE LOS TITANES');if(!o)throw Error('Portal físico ausente');o.position.set(chosen.x,chosen.y+4.05,chosen.z);
 const ring=o.children[0];if(ring?.isMesh){const halo=ring.clone();halo.scale.setScalar(1.12);halo.position.z=-.45;o.add(halo)}
 // Keep opaque gold rim readable in the native depth/atmosphere pipeline.
 for(const child of o.children){if(child.material?.isShaderMaterial&&child.geometry?.type==='CircleGeometry'){child.material.transparent=false;child.material.depthWrite=true;child.material.needsUpdate=true}}
 o.updateWorldMatrix(true,true);window.__hfApexPortal={...chosen,visible:o.visible,meshCount:o.children.length};window.__hfApex?.registerPortal(o,chosen);return o;
}
