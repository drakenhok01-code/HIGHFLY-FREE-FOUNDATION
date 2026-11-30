import * as THREE from 'three';
import {complete} from './hf-complete.js';
import {installAndroidPhysicalResolution} from './highfly/p498-android-resolution.mjs';
import {Pipeline} from './engine/pipeline.js';import {Terrain} from './world/terrain.js';import {Water} from './world/water.js';import {Governor} from './engine/governor.js';import {installP505FramePacing} from './highfly/p505-frame-pacing.mjs';import {buildGreek} from './hf-world.js';import {avatar} from './hf-avatar.js';
const q=new URLSearchParams(location.search),qa=q.has('hfqa'),boot=document.getElementById('boot'),canvas=document.getElementById('view'),start=performance.now(),times={};
const stage=async n=>{boot.textContent=n;times[n]=Math.round(performance.now()-start);await new Promise(r=>setTimeout(r,0))};
try{
 await stage('Motor nativo Unsung');const pipe=new Pipeline(canvas,{renderScale:qa?1:.8,sky:{azimuthDeg:238,elevationDeg:q.get('hfsky')==='day'?46:18,cloudSteps:32,tilesPerFrame:0},shadows:{size:768,staticSize:[1536,1536]}});window.__pipe=pipe;pipe.ao.enabled=false;pipe.shadows.enabled=true;pipe.shadows.soft=false;pipe.shadows.rate=2;pipe.sky.tilesPerFrame=0;
 await stage('Terreno CDLOD Grecia');const terrain=await Terrain.load(pipe);window.__terrain=terrain;pipe.attachWorld();pipe.volumetrics.enabled=false;pipe.scene.add(terrain.mesh);terrain.lodScale=1.5;terrain.bakePaths([],[]);
 // Complete native terrain light maps before first render. Same grid for CPU and shaders.
 await stage('Iluminación precalculada');while(terrain.bakeStep(2)>0)await new Promise(r=>setTimeout(r,0));
 const water=new Water(pipe,terrain);pipe.sceneT.add(water.group);
 const data=await buildGreek(pipe,terrain,stage);window.__hfU072={data,pipe,terrain,times,ready:false};
 const additions=await complete(pipe,terrain,data,stage);console.log('U072_COMPLETE '+JSON.stringify(additions.counts));if(additions.counts.falls<1||additions.counts.banners+additions.counts.urns+additions.counts.braziers<1)throw Error('Complete scene missing features');
 await stage('Personaje y física');const actor=await avatar(pipe,data);window.__hfApex={world:'athenaion',engine:'Unsung Pipeline',measure:()=>({pixels:window.__hfAndroidPixels?.measure(),culling:data.cullStats()})};pipe.scene.updateMatrixWorld(true);pipe.sceneT.updateMatrixWorld(true);
 const governor=new Governor(pipe);governor.min=.80;governor.setLimits(1,qa?0:60);
 if(qa)pipe.setRenderScale(1);
 const px=new URLSearchParams(location.search);if(!px.has('hfpx'))px.set('hfpx',qa?'mid':'sharp');
 const pixel=installAndroidPhysicalResolution(pipe,{search:px.toString()});
 let lockedHD=px.get('hfpx')==='fullhd';if(lockedHD){governor.min=1;pipe.setRenderScale(1)}
 function resize(){pipe.camera.aspect=innerWidth/innerHeight;pipe.camera.updateProjectionMatrix();pixel.resize()}
 resize();window.addEventListener('resize',resize);installP505FramePacing(pipe);
 const stats={frames:0,intervals:[],completed:0,scene:null},gl=pipe.renderer.getContext();let previous=performance.now(),lastRender=0,pending=null,paused=false;
 function render(dt){additions.update((performance.now()-start)/1000);pipe.camera.updateMatrixWorld(true);terrain.select(pipe.camera);data.cull();pipe.render(dt);stats.frames++;stats.scene={triangles:pipe.renderer.info.render.triangles,calls:pipe.renderer.info.render.calls,terrainPatches:terrain.geometry.instanceCount};}
 async function gpuWait(){const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();try{const t=performance.now();while(true){const v=gl.clientWaitSync(s,0,0);if(v===gl.ALREADY_SIGNALED||v===gl.CONDITION_SATISFIED)return;if(v===gl.WAIT_FAILED||performance.now()-t>120000)throw Error('GPU fence');await new Promise(r=>setTimeout(r,10))}}finally{gl.deleteSync(s)}}
 if(qa){
  data.setLodEnabled(false);render(1/60);await gpuWait();render(1/60);await gpuWait();const baseline={...stats.scene};data.setLodEnabled(true);render(1/60);await gpuWait();render(1/60);await gpuWait();const optimized={...stats.scene};if(optimized.triangles>baseline.triangles)throw Error('LOD increased triangle count');console.log('U072_LOD_AB '+JSON.stringify({baseline,optimized,lod:data.cullStats()}));const ms=[];for(let i=0;i<3;i++){const t=performance.now();render(1/60);await gpuWait();ms.push(performance.now()-t)}
  render(1/60);gl.finish();const png=canvas.toDataURL('image/png');await gpuWait();
  const material=data.materialStats();if(material.sculptMasks<1)throw Error('Missing native sculpt mask materials');console.log('U072_SCULPT_MASKS '+JSON.stringify(material));const walk=data.walkProbe();if(!walk.edges?.length||!walk.edges.every(x=>x.ok))throw Error('Lateral stair recovery failed');window.__hfU072.report={ms,walk,stats,complete:additions.counts,lodAB:{baseline,optimized},groups:data.groups,solids:data.solids,times,png,world:data.adapter.worldId,renderer:'Unsung Pipeline',terrain:'Unsung CDLOD',water:'Unsung Water',size:[canvas.width,canvas.height],pixels:pixel.measure(),culling:data.cullStats(),material:data.materialStats()};paused=true;
 }else{
  function loop(now){requestAnimationFrame(loop);const elapsed=Math.min(.15,(now-previous)/1000);previous=now;let left=elapsed;while(left>0){const dt=Math.min(left,1/60);actor.tick(dt);left-=dt}
   if(pending){const s=gl.clientWaitSync(pending,0,0);if(s===gl.TIMEOUT_EXPIRED)return;if(s===gl.WAIT_FAILED){gl.deleteSync(pending);pending=null;console.error('GPU fence failed');return}gl.deleteSync(pending);pending=null;stats.completed++}
   if(lastRender){const d=now-lastRender;stats.intervals.push(d);if(stats.intervals.length>120)stats.intervals.shift();if(!lockedHD)governor.end(d/1000)}lastRender=now;
   render(elapsed);pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
  }requestAnimationFrame(loop);
 }
 if(!qa){
  const panel=document.createElement('div');panel.style.cssText='position:fixed;top:6px;right:6px;z-index:1100;display:flex;align-items:center;gap:6px;color:white;font:11px system-ui;pointer-events:none';
  const readout=document.createElement('div');readout.style.cssText='background:#10182cbb;padding:6px;border-radius:6px;white-space:pre';panel.append(readout);
  const btn=document.createElement('button');btn.textContent='⛶';btn.title='Pantalla completa';btn.setAttribute('aria-label','Pantalla completa');btn.style.cssText='pointer-events:auto;background:#211638df;color:white;border:1px solid #b295ef;border-radius:6px;padding:8px;font:16px system-ui';
  btn.onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen()}else if(document.documentElement.requestFullscreen){await document.documentElement.requestFullscreen();try{await screen.orientation?.lock?.('landscape')}catch{}}else{btn.title='Pantalla completa no compatible'}}catch(e){btn.title='Pantalla completa no disponible';console.warn(e)}};
  panel.append(btn);const hd=document.createElement('button');hd.textContent=lockedHD?'HD ✓':'HD';hd.title='Full HD fijo (hasta 1920 px de ancho) / adaptativo';hd.style.cssText=btn.style.cssText;hd.onclick=()=>{lockedHD=!lockedHD;governor.min=lockedHD?1:.8;pixel.set(lockedHD?'fullhd':'sharp');pipe.setRenderScale(lockedHD?1:.9);hd.textContent=lockedHD?'HD ✓':'HD'};panel.append(hd);document.body.append(panel);
  setInterval(()=>{const a=stats.intervals,p=pixel.measure(),sorted=[...a].sort((x,y)=>x-y),fps=a.length?1000*a.length/a.reduce((x,y)=>x+y,0):0,p95=sorted.length?sorted[Math.floor((sorted.length-1)*.95)]:0;readout.textContent=(fps?fps.toFixed(0):'–')+' FPS | '+(p95?p95.toFixed(1):'–')+' ms p95\n'+p.renderTargets.join('×')+' / '+p.drawingBuffer.join('×')+' | '+Math.round(pipe.renderScale*100)+'%\n'+((stats.scene?.triangles??0)/1e6).toFixed(2)+' M tris';},800);
 }
 window.__hfU072.ready=true;boot.remove();
 if(q.has('hfdebug')&&qa){const el=document.createElement('div');el.id='diag';document.body.append(el);setInterval(()=>{const a=stats.intervals;el.textContent=(a.length?(1000*a.length/a.reduce((x,y)=>x+y,0)).toFixed(1):'–')+' FPS\\n'+JSON.stringify(stats.scene)+'\\nEscala '+pipe.renderScale.toFixed(2)},800)}
}catch(e){console.error(e);window.__RENDER_ERROR=String(e);boot.textContent='Error U0.2: '+e.message}
