import {visibleBodyBounds} from './p653-body-bounds.js';
const pairs=[["Evening.","Buenas tardes."],["It sings. Listen.","Canta. Escuchá."],["Mind the edge.","Cuidado con el borde."],["There you are.","Ahí estás."],["Still in one piece, I see.","Veo que seguís de una pieza."],["You hum when you walk. Did you know?","Tarareás al caminar. ¿Lo sabías?"],["Good light for it.","Hay buena luz para eso."],["Go well.","Que te vaya bien."],["Do not let me keep you.","No quiero demorarte."],["Fine evening for mending a valley.","Linda tarde para reparar un valle."],["I had forgotten how the air sounds.","Había olvidado cómo suena el aire."],["They talk of you at every court.","Hablan de vos en cada patio."],["Listen to that. Three, four voices now.","Escuchá. Ya son tres, cuatro voces."],["The strings are humming again. You can feel it in your teeth.","Las cuerdas vuelven a vibrar. Lo sentís hasta en los dientes."],["Hello!","¡Hola!"],["Is that sword heavy?","¿Pesa mucho esa espada?"],["I counted the lights again.","Volví a contar las luces."],["Watch this. No, wait. Watch.","Mirá esto. No, esperá. Mirá."],["Are you going to the Crown?","¿Vas a la Corona?"],["Behind you!","¡Detrás tuyo!"],["That is the way!","¡Así se hace!"],["Do not let it settle!","¡No dejes que se asiente!"],["Again! Again!","¡Otra vez! ¡Otra vez!"],["Mind the big one!","¡Cuidado con el grande!"],["We are with you!","¡Estamos con vos!"],["Sing it down!","¡Vencelo con el canto!"],["You are bleeding light. Sit a moment.","Estás perdiendo luz. Sentate un momento."],["Hum the note. Go on.","Tarareá la nota. Vamos."],["That looks worse than it is, I hope.","Espero que parezca peor de lo que es."]];
const es=new Map(pairs);

export function installApexRuntime(g,world,q){
 if(window.__hfApex)return window.__hfApex;
 let wen=null,bram=null,wenHolder=null,wenBody=[],wenSkinDraws=0,wenSkinFrame=-100,repairs=0,wenDraws=0,portalDraws=0,frames=0,lastWenDraw=0,lastPortalDraw=0,lastSync=0,portal=null,portalSite=null,wenPlaced=false,wenPlacement=null,wenHeight=0,wenOffset=0,wenHidden=false,wenScreen=null,comparison=null;
 const pipe=g.people?.pipe??g.pipe,scene=pipe?.scene,renderer=pipe?.renderer;
 const originalRender=renderer?.render;
 const monitor=(obj,kind)=>{if(obj.userData.hf631Watched)return;obj.userData.hf631Watched=true;const old=obj.onAfterRender;obj.onAfterRender=function(...a){old?.apply(this,a);if(a[1]!==scene)return;if(kind==='wen'){wenDraws++;lastWenDraw=performance.now()}else{portalDraws++;lastPortalDraw=performance.now()}}};
 if(world==='aetheria'){
  wen=g.people?.list?.find(n=>n.def?.id==='wen');bram=g.people?.list?.find(n=>n.def?.id==='bram');if(wen)wen.def.role='Hijo de un cantor';
  // Keep Wen's original identity, native dialogue and skin. If his authored
  // location is out of sight, choose a clear point on the same Dawn court.
  function placeWen(p){
   if(wenPlaced||!wen||!p||g.state!=='playing')return;wenPlaced=true;
   const W=g.world,spawn=g.sites?.spawn??{x:-519,z:-70,y:p.y},sx=spawn.x,sz=spawn.z,sy=p.y;
   const origin=p.clone().set(sx,sy+1.35,sz),dir=p.clone(),point=p.clone();
   const original={x:wen.x,y:wen.y,z:wen.z},options=[];
   for(const radius of [6,8,10])for(const angle of [0,.45,-.45,.9,-.9,1.6,-1.6,Math.PI]){const yaw=(g.player.yaw??0)+angle,x=sx+Math.sin(yaw)*radius,z=sz+Math.cos(yaw)*radius;W.stream(x,z,5);const y=W.floorBelow(x,sy+2.4,z,5);if(!Number.isFinite(y)||Math.abs(y-sy)>.7)continue;const water=W.waterLevel?.(x,z);if(Number.isFinite(water)&&y<water+.05)continue;
    if(g.people.list.some(n=>n!==wen&&Math.hypot(n.x-x,n.z-z)<1.8))continue;
    if(Math.hypot(x+512,z+70)<2.2)continue;
    point.set(x,y+1.1,z);dir.copy(point).sub(origin);const L=dir.length();dir.normalize();const hit=W.raycast(origin,dir,L+.3);if(hit<L-.3)continue;
    const floorOK=[[-.65,0],[.65,0],[0,-.65],[0,.65]].every(([dx,dz])=>Math.abs(W.floorBelow(x+dx,y+1.1,z+dz,2)-y)<.28);if(!floorOK)continue;
    options.push({x,y,z,score:Math.abs(angle)*2+radius*.08+(bram?Math.hypot(x-bram.x,z-bram.z)*.035:0),clear:hit});
   }
   options.sort((a,b)=>a.score-b.score);
   const chosen=options[0];if(!chosen){wenPlacement={original,changed:false,reason:'no verified clear court point'};return}
   const {x,y,z}=chosen,oldA=wen.a,oldB=wen.b;
   wen.x=x;wen.y=y;wen.z=z;wen.root.position.set(x,y,z);
   // Short validated walking path, not the old displaced patrol.
   let path=null;for(const [dx,dz] of [[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]]){const L=Math.hypot(dx,dz);if(g.people.list.some(n=>n!==wen&&Math.hypot(n.x-x-dx,n.z-z-dz)<1.5))continue;let ok=true;for(let i=1;i<=6;i++)if(Math.abs(W.floorBelow(x+dx*i/6,y+1.1,z+dz*i/6,2)-y)>.2)ok=false;if(!ok)continue;point.set(x,y+.9,z);dir.set(dx/L,0,dz/L);if(W.raycast(point,dir,L+.7)<L+.55)continue;path=[x+dx,z+dz];break}
   wen.a=[x,z];wen.b=path??[x,z];wen.to=wen.b;wen.moving=false;wen.wt=5;wen.yawA=wen.yaw;wen.yawB=wen.yaw;wen.home=wen.yaw;wen.root.updateMatrixWorld(true);
   wenPlacement={original,chosen:{x,y,z},changed:true,patrol:!!path,oldA,oldB,clear:chosen.clear};
  }
  const emit=g.emit;g.emit=function(type,data,...rest){if((type==='bark'||type==='dialogue')&&typeof data?.text==='string'&&es.has(data.text))data={...data,text:es.get(data.text)};return emit.call(this,type,data,...rest)};
  if(wen)for(const m of wen.meshes)monitor(m,'wen');
  if(renderer&&scene&&typeof originalRender==='function'){
   // Last writer: run after all native and asynchronous reskin before-scene hooks.
   // No extra renderer, frame, context, model or shadow caster.
   renderer.render=function(sc,cam,...rest){
    if(sc===scene){frames++;const p=g.player?.pos,now=performance.now();
     if(wen&&p&&!g.cine){placeWen(p)}
     if(wen&&p&&!g.cine&&Math.hypot(p.x-wen.x,p.z-wen.z)<65){
      const holder=scene.getObjectByName('HIGHFLY_PEOPLE_VISUAL_wen');
      if(holder&&holder!==wenHolder){wenHolder=holder;wenBody=[];holder.traverse(m=>{if(!m.isSkinnedMesh||/sword|shield|helmet|visor|cape|dagger|bow|staff/i.test(m.name))return;wenBody.push(m);const old=m.onAfterRender;m.onAfterRender=function(...a){old?.apply(this,a);if(a[1]===scene){wenSkinDraws++;wenSkinFrame=frames;wenDraws++;lastWenDraw=performance.now()}}})}
      if(wenHolder){if(wenHolder.parent!==scene)scene.add(wenHolder);wenHolder.visible=!wenHidden;wenHolder.position.set(wen.x,wen.y+wenOffset,wen.z);wenHolder.rotation.y=wen.yaw;for(const m of wenBody){m.visible=true;m.frustumCulled=false}wenHolder.updateMatrixWorld(true);
       if(!wenHeight&&wenBody.length>=5){const bh=bram&&scene.getObjectByName('HIGHFLY_PEOPLE_VISUAL_bram');if(bh){const bm=[];bh.traverse(m=>{if(m.isSkinnedMesh&&m.visible&&!/sword|shield|helmet|visor|cape|dagger|bow|staff/i.test(m.name))bm.push(m)});if(bm.length>=5){bh.updateWorldMatrix(true,true);const b=visibleBodyBounds(bm);comparison={bramHeight:b.height,bramMeshes:bm.length,material:bm[0].material.type}}}
        const b=visibleBodyBounds(wenBody),target=1.40;if(b.height>.2&&b.height<5){wenHolder.scale.multiplyScalar(target/b.height);wenHolder.updateMatrixWorld(true);const scaled=visibleBodyBounds(wenBody);wenHeight=scaled.height;wenOffset=wen.y-scaled.min.y;wenHolder.position.y=wen.y+wenOffset;wenHolder.updateMatrixWorld(true)}
       }
      }
      if(wen.root.parent!==scene)scene.add(wen.root);
      if(now-lastSync>250){lastSync=now;const floor=g.world.floorBelow(wen.x,Math.max(p.y,wen.y)+3,wen.z,12);if(Number.isFinite(floor)&&Math.abs(floor-wen.y)>.22&&Math.abs(floor-p.y)<4){wen.y=floor;repairs++}}
      wen.root.visible=true;wen.root.position.set(wen.x,wen.y,wen.z);const fallback=!wenHolder||wenBody.length<5||frames-wenSkinFrame>2;for(const m of wen.meshes){m.visible=!wenHidden&&fallback;m.frustumCulled=false}wen.root.updateWorldMatrix(true,true);if(wenHolder){wenHolder.position.set(wen.x,wen.y+wenOffset,wen.z);wenHolder.updateMatrixWorld(true)}
      const v=wen.root.position.clone();v.y+=(wenHeight||1.4)*.7;cam.updateMatrixWorld(true);v.project(cam);wenScreen={x:v.x,y:v.y,visible:v.z>-1&&v.z<1&&Math.abs(v.x)<.94&&Math.abs(v.y)<.94};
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
 const measure=()=>({world,engine:world==='monolith'?'Unsung post backend':'Unsung native',native:window.__hfUniversal?.measure?.()??window.__hfAndroidPixels?.measure?.()??null,fps:window.__hfGpuStats?.fps??window.__gov?.fps??window.__hfUniversal?.measure?.()?.fps??null,wen:wen?{id:wen.def.id,x:wen.x,y:wen.y,z:wen.z,meshes:wen.meshes.length,visible:wen.root.visible,attached:wen.root.parent===scene,repairs,draws:wenDraws,lastDraw:lastWenDraw,skinDraws:wenSkinDraws,skinMeshes:wenBody.length,skinAttached:wenHolder?.parent===scene,skinMaterial:wenBody[0]?.material.type,height:wenHeight,placement:wenPlacement,comparison,screen:wenScreen}:null,portal:portal?{draws:portalDraws,lastDraw:lastPortalDraw,attached:portal.parent===scene,visible:portal.visible,...portalSite}:null,frames,translatedBarks:es.size});
 const api={world,measure,proofWenHidden(v){if(q.has('hfqa'))wenHidden=!!v},registerPortal(o,site){portal=o;portalSite=site;o.traverse(m=>{if(m.isMesh||m.isSprite){m.frustumCulled=false;monitor(m,'portal')}})}};window.__hfApex=api;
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
