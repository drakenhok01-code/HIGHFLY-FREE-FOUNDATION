import * as THREE from 'three';
import {createEngine} from './core/engine.js';
import {getQuality} from './core/quality.js';
import {buildWorld,MODULE_ORDER} from './world/index.js';
import * as L from './world/layout.js';
import {heightAt,normalAt,slopeAt} from './world/heightfield.js';
import {installAvatar} from './hf-avatar.js';
import {build as buildPost} from './hf-universal.js';
import {installMobileScene} from './hf-mobile.js';
import {installP505FramePacing} from './highfly/p505-frame-pacing.mjs';
const P=new URLSearchParams(location.search);P.delete('skip');P.delete('only');
const t0=performance.now(),timings={modules:{}};window.__hf611Load=timings;
const stage=name=>{timings.stage=name;timings.elapsed=Math.round(performance.now()-t0);const el=document.getElementById('loading');if(el)el.textContent='ATHENAION · '+name+' · '+Math.round(timings.elapsed/1000)+' s';console.log('HF611_STAGE '+JSON.stringify({name,ms:timings.elapsed}));};
async function boot(){
 stage('Iniciando motor');
 const quality=getQuality('preview');quality.shadowMapSize=1024;quality.cascades=2;quality.shadowMaxFar=240;quality.cloudSteps=12;quality.msaa=0;
 const e=await createEngine({width:innerWidth,height:innerHeight,quality,params:P});window.engine=e;
 e.camera.near=.15;e.camera.far=60000;e.camera.fov=62;e.camera.updateProjectionMatrix();
 e.hfStage=stage;e.hfModuleTimes=timings.modules;
 await buildWorld(e);
 timings.worldMs=Math.round(performance.now()-t0);
 const missing=MODULE_ORDER.filter(n=>!Object.hasOwn(e.moduleRoots??{},n));if(missing.length)throw Error('Missing Athenaion modules '+missing.join(','));
 stage('Iluminación y materiales');e.prepareScene();timings.lightingMs=Math.round(performance.now()-t0)-timings.worldMs;
 const landmarks=[{id:'acro',name:'Acrópolis',x:L.ACROPOLIS.center[0],z:L.ACROPOLIS.center[1],radius:100},{id:'temple',name:'Templo de Atenea',x:L.TEMPLE.center[0],z:L.TEMPLE.center[2],radius:40},{id:'harbour',name:'Puerto',x:L.HARBOUR.center[0],z:L.HARBOUR.center[2],radius:90},{id:'island',name:'Santuario de la Laguna',x:L.ISLAND.center[0],z:L.ISLAND.center[1],radius:17},{id:'ruins',name:'Ruinas antiguas',x:L.RUINS_TERRACE.center[0],z:L.RUINS_TERRACE.center[1],radius:66},{id:'hill',name:'Templo de la colina',x:L.HILL_TEMPLE.center[0],z:L.HILL_TEMPLE.center[1],radius:48},...L.AQUEDUCTS.map(a=>({id:a.id,name:'Acueducto '+a.id,x:(a.a[0]+a.b[0])/2,z:(a.a[1]+a.b[1])/2,radius:25}))];
 // Spawn on the actual grand stair's lower landing, not a cinematic camera in mid-air.
 const stair=e.registry.acropolis?.stair;if(!stair?.segs?.length)throw Error('Missing original stair plan');
 const landing=stair.segs.at(-1),x=stair.x,z=(landing.z0+landing.z1)/2,y=landing.y0;
 const ctx={...e,engine:e,scene:e.scene,renderer:e.renderer,camera:e.camera,canvas:e.canvas,heightAt,normalAt:(x,z)=>{const n=normalAt(x,z);return {x:n[0],y:n[1],z:n[2]}},slopeAt,layout:{WORLD:{half:6000,playRadius:5500,maxAltitude:3400},SPAWN:{position:[x,y,z]},LANDMARKS:landmarks},water:{level:0,ponds:[]},hfTrunks:[]};
 const MW={ctx,ready:false,modules:MODULE_ORDER,errors:[]};window.__MW=MW;
 stage('Cartografía precalculada');const image=new Image();image.src=new URL('../floor02-p611/generated/hf611-atlas.png',location.href).href;await image.decode();ctx.hfAtlasImage=image;
 stage('Personaje y física');const beforeAvatar=performance.now();const tick=await installAvatar(ctx,MW);timings.avatarMs=Math.round(performance.now()-beforeAvatar);e.ensurePatched();stage('Motor SUPREMA');ctx.hfMobile=installMobileScene(e,ctx);await buildPost(ctx);installP505FramePacing(ctx);window.addEventListener('resize',()=>ctx.resize());
 timings.terrainBake=e.registry.hfTerrainBake;timings.bakes=window.__hf611Bakes??[];timings.misses=window.__hf611CacheMisses??[];
 stage('Primer fotograma');MW.ready=true;window.__READY=true;
 // The real Android loop remains unchanged. The software CI renderer must not
 // queue dozens of expensive frames while the browser is trying to capture one.
 const qa=P.get('hfqa')==='1',gl=e.renderer.getContext();
 let last=performance.now(),frame=0,pending=null,paused=false,capture=null,finished=0,submitted=0;
 if(qa)window.__hf614Benchmark=async()=>{
  if(!paused||pending)throw Error('Benchmark requires frozen QA scene');
  const waitGPU=async()=>{const sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);if(!sync)throw Error('No fence');gl.flush();try{const start=performance.now();for(;;){const s=gl.clientWaitSync(sync,0,0);if(s===gl.ALREADY_SIGNALED||s===gl.CONDITION_SATISFIED)return;if(s===gl.WAIT_FAILED||performance.now()-start>120000)throw Error('GPU wait failed');await new Promise(r=>setTimeout(r,8))}}finally{gl.deleteSync(sync)}};
  const warm=await ctx.hfMobile.warm(),results=[];
  const sample=async(mode,frames)=>{ctx.hfMobile.setMode(mode);ctx.hfUniversal.resetHistory();ctx.render();await waitGPU();const ms=[];for(let i=0;i<frames;i++){const t=performance.now();ctx.render();await waitGPU();ms.push(performance.now()-t)}return {mode,ms,scene:ctx.hfUniversal.measure(),camera:e.camera.position.toArray(),warm}};
  try{results.push(await sample('reference',2));results.push(await sample('mobile',3));return results}finally{ctx.hfMobile.setMode('mobile');ctx.hfUniversal.resetHistory()}
 };
 if(qa)window.__hf610Capture=()=>new Promise((resolve,reject)=>{
  if(capture||paused){reject(Error('Capture already requested'));return}
  capture={resolve,reject};
 });
 function loop(now){
  requestAnimationFrame(loop);
  if(qa&&pending){
   const s=gl.clientWaitSync(pending,0,0);
   if(s===gl.TIMEOUT_EXPIRED)return;
   gl.deleteSync(pending);pending=null;
   if(s===gl.WAIT_FAILED)throw Error('Athenaion GPU fence failed');
   finished++;
  }
  if(qa&&paused)return;
  const elapsed=Math.min(.12,(now-last)/1000);last=now;let remaining=elapsed;while(remaining>0){const dt=Math.min(1/60,remaining);tick(dt);remaining-=dt}e.setTime(e.time+elapsed);frame++;ctx.render();submitted++;
  if(submitted===1){timings.firstSubmitMs=Math.round(performance.now()-t0);document.getElementById('loading')?.remove();console.log('HF611_BOOT '+JSON.stringify(timings));}
  if(qa){
   if(capture){
    // Real production shaders and full scene: capture the canvas in the SAME
    // render callback before preserveDrawingBuffer=false invalidates it.
    const c=capture;capture=null;paused=true;
    try{gl.finish();finished++;c.resolve({png:e.canvas.toDataURL('image/png'),submitted,finished,width:e.canvas.width,height:e.canvas.height,paused})}
    catch(err){c.reject(err)}
   }else{
    pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
    if(!pending){gl.finish();finished++}
   }
  }
 }
 requestAnimationFrame(loop);
}
boot().catch(e=>{console.error(e);window.__RENDER_ERROR=String(e);document.documentElement.classList.remove('hf594-transit');const loading=document.getElementById('loading');if(loading)loading.textContent='No se pudo cargar Athenaion: '+e.message});
