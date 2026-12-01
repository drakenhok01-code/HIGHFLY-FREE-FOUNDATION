import {installTravel} from './hf-travel.js';
import {roadPaths} from './hf-field.js';
import * as THREE from 'three';
import {installAndroidPhysicalResolution} from './highfly/p498-android-resolution.mjs';
import {Pipeline} from './engine/pipeline.js';import {Terrain} from './world/terrain.js';import {Water} from './world/water.js';import {Governor} from './engine/governor.js';import {installP505FramePacing} from './highfly/p505-frame-pacing.mjs';import {buildGolden} from './hf-world.js';import {avatar} from './hf-avatar.js';
const q=new URLSearchParams(location.search),qa=q.has('hfqa'),boot=document.getElementById('boot'),canvas=document.getElementById('view'),start=performance.now(),times={};
const stage=async n=>{boot.textContent=n;times[n]=Math.round(performance.now()-start);await new Promise(r=>setTimeout(r,0))};
try{
 await stage('Motor nativo Unsung');const pipe=new Pipeline(canvas,{renderScale:qa?1:.8,sky:{azimuthDeg:160,elevationDeg:19,tilesPerFrame:1},shadows:{size:768,staticSize:[1536,1536],splits:[26,96]}});window.__pipe=pipe;pipe.ao.enabled=false;pipe.shadows.enabled=true;pipe.shadows.soft='near';pipe.shadows.rate=2;pipe.sky.tilesPerFrame=1;pipe.exposure=.34;pipe.tonemap.uniforms.uBloomStrength.value=.085;
 await stage('Terreno CDLOD · Mizuhara');const terrain=await Terrain.load(pipe);window.__terrain=terrain;pipe.attachWorld();pipe.volumetrics.enabled=!qa&&q.get('hfvol')==='1';pipe.volumetrics.maxDist=180;pipe.scene.add(terrain.mesh);terrain.lodScale=1.25;terrain.bakePaths(roadPaths(),[]);
 // Complete native terrain light maps before first render. Same grid for CPU and shaders.
 await stage('Iluminación precalculada');while(terrain.bakeStep(2)>0)await new Promise(r=>setTimeout(r,0));
 const water=new Water(pipe,terrain);pipe.sceneT.add(water.group);
 const data=await buildGolden(pipe,terrain,stage);window.__hfG01={data,pipe,terrain,times,ready:false};
 await stage('Personaje y física');const actor=await avatar(pipe,data);if(!qa)installTravel(actor,data,terrain,pipe);pipe.scene.updateMatrixWorld(true);pipe.sceneT.updateMatrixWorld(true);
 const governor=new Governor(pipe);governor.min=.70;governor.setLimits(.90,qa?0:60);
 if(qa)pipe.setRenderScale(1);
 const px=new URLSearchParams(location.search);if(!px.has('hfpx'))px.set('hfpx','mid');
 const pixel=installAndroidPhysicalResolution(pipe,{search:px.toString()});
 function resize(){pipe.camera.aspect=innerWidth/innerHeight;pipe.camera.updateProjectionMatrix();pixel.resize()}
 resize();window.addEventListener('resize',resize);installP505FramePacing(pipe);
 const stats={frames:0,intervals:[],completed:0,scene:null},gl=pipe.renderer.getContext();let previous=performance.now(),lastRender=0,pending=null,paused=false;
 function render(dt){data.update(performance.now()/1000);pipe.camera.updateMatrixWorld(true);terrain.select(pipe.camera);data.cull();pipe.render(dt);stats.frames++;stats.scene={triangles:pipe.renderer.info.render.triangles,calls:pipe.renderer.info.render.calls,terrainPatches:terrain.geometry.instanceCount};}
 async function gpuWait(){const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();try{const t=performance.now();while(true){const v=gl.clientWaitSync(s,0,0);if(v===gl.ALREADY_SIGNALED||v===gl.CONDITION_SATISFIED)return;if(v===gl.WAIT_FAILED||performance.now()-t>120000)throw Error('GPU fence');await new Promise(r=>setTimeout(r,10))}}finally{gl.deleteSync(s)}}
 if(qa){
  render(1/60);await gpuWait();const ms=[];for(let i=0;i<3;i++){const t=performance.now();render(1/60);await gpuWait();ms.push(performance.now()-t)}
  render(1/60);gl.finish();const png=canvas.toDataURL('image/png');await gpuWait();
  const walk=data.walkProbe();window.__hfG01.report={ms,walk,stats,groups:data.groups,solids:data.solids,times,png,world:data.adapter.worldId,renderer:'Unsung Pipeline',terrain:'Unsung CDLOD',water:'Unsung Water',size:[canvas.width,canvas.height],pixels:pixel.measure(),culling:data.cullStats(),material:data.materialStats()};paused=true;
 }else{
  function loop(now){requestAnimationFrame(loop);const elapsed=Math.min(.15,(now-previous)/1000);previous=now;let left=elapsed;while(left>0){const dt=Math.min(left,1/60);actor.tick(dt);left-=dt}
   if(pending){const s=gl.clientWaitSync(pending,0,0);if(s===gl.TIMEOUT_EXPIRED)return;if(s===gl.WAIT_FAILED){gl.deleteSync(pending);pending=null;console.error('GPU fence failed');return}gl.deleteSync(pending);pending=null;stats.completed++}
   if(lastRender){const d=now-lastRender;stats.intervals.push(d);if(stats.intervals.length>120)stats.intervals.shift();governor.end(d/1000)}lastRender=now;
   render(elapsed);pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
  }requestAnimationFrame(loop);
 }
 window.__hfG01.ready=true;window.__hfG02=window.__hfG01;window.__hfM01=window.__hfG01;boot.remove();
 if(q.has('hfdebug')){const el=document.createElement('div');el.id='diag';document.body.append(el);setInterval(()=>{const a=stats.intervals;el.textContent=(a.length?(1000*a.length/a.reduce((x,y)=>x+y,0)).toFixed(1):'–')+' FPS\\n'+JSON.stringify(stats.scene)+'\\nEscala '+pipe.renderScale.toFixed(2)},800)}
}catch(e){console.error(e);window.__RENDER_ERROR=String(e);boot.textContent='Error M0.1.1: '+e.message}
