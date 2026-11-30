// P595: native Unsung post-processing backend for a foreign world.
// MIT source modules copied from pinned upstream; Monolith's scene, sky, fog,
// lights, materials, collision and geometry remain authoritative.
import * as THREE from 'three';
import {FullscreenPass,makeTarget} from './unsung-engine/fullscreen.js';
import {TAAPass,BloomPass} from './unsung-engine/post.js';
import {TONEMAP} from './unsung-engine/grade.js';
import {physicalFrameSize} from './highfly/p498-android-resolution.mjs';
import {selectP504HdrFormat} from './highfly/p504-hdr-options.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const profiles={performance:{min:.50,max:1,target:60},balanced:{min:.75,max:1,target:55},quality:{min:.85,max:1,target:50}};
export async function build(ctx){
 const r=ctx.renderer,cam=ctx.camera,scene=ctx.scene,q=new URLSearchParams(location.search);
 // No second WebGL context, no duplicate atmosphere or shadow system.
 const compact=selectP504HdrFormat(r,q.get('hfcompact')==='0'?'':'hfcompact=1');
 const hdr=compact.enabled?compact.options:{};
 const fast=true,quarter=true;
 const proxy={depthDefines:{},hfFastTaa:fast,camUniforms:{uProjInv:{value:new THREE.Matrix4()},uCamWorld:{value:new THREE.Matrix4()},uCamPos:{value:new THREE.Vector3()}}};
 const taa=new TAAPass(proxy),bloom=new BloomPass();
 taa.hfHdr=hdr;bloom.hfHdr=q.get('hfbloomcompact')==='0'?{}:hdr;
 if(quarter)bloom.levels=5;
 // Same Unsung sharpening and AgX curve, world-specific exposure/look.
 const grade=new FullscreenPass({fragment:TONEMAP,uniforms:{uColor:{value:null},uBloom:{value:null},uBloomStrength:{value:.085},uExposure:{value:1},uSaturation:{value:1.12},uContrast:{value:1.02},uVignette:{value:.13},uSharpen:{value:.52},uTexel:{value:new THREE.Vector2()}}});
 const viewProj=new THREE.Matrix4(),gl=r.getContext();
 let savedPx=null;try{savedPx=localStorage.getItem('highfly-android-pixels-v1')}catch{}
 const px=q.get('hfpx')||'css',fixed=q.get('hffixed')==='1'||q.get('hfqa')==='1';
 let savedProfile=null;try{savedProfile=localStorage.getItem('highfly-graphics-profile-v1')}catch{};let profile=profiles[q.get('hfquality')||savedProfile]?q.get('hfquality')||savedProfile:'performance',scale=fixed?1:.80,rt=null,w=0,h=0,rw=0,rh=0,lastFrame=0,acc=0,frames=0,good=0,cool=0,resizeCount=0,drawFrames=0;
 const sample=[],cpu=[],gpu=[];
 const timer=q.has('hfdebug')||q.get('hfqa')==='1'?gl.getExtension('EXT_disjoint_timer_query_webgl2'):null;let pending=[],activeQuery=null;
 function gpuBegin(){if(!timer||pending.length>=4)return;try{activeQuery=gl.createQuery();gl.beginQuery(timer.TIME_ELAPSED_EXT,activeQuery)}catch{if(activeQuery)gl.deleteQuery(activeQuery);activeQuery=null}}
 function gpuEnd(){if(!activeQuery)return;try{gl.endQuery(timer.TIME_ELAPSED_EXT);pending.push(activeQuery)}catch{gl.deleteQuery(activeQuery)}finally{activeQuery=null}}
 function gpuPoll(){if(!timer)return;if(gl.getParameter(timer.GPU_DISJOINT_EXT)){for(const x of pending)gl.deleteQuery(x);pending=[];gpu.length=0;return}while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){const x=pending.shift(),ms=gl.getQueryParameter(x,gl.QUERY_RESULT)/1e6;gl.deleteQuery(x);if(Number.isFinite(ms)&&ms>=0){gpu.push(ms);if(gpu.length>90)gpu.shift()}}}
 let shadowFrame=0,sceneStats={calls:0,triangles:0},lastShadowPos=new THREE.Vector3(Infinity,Infinity,Infinity);
 const limits={maxTextureSize:Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)),maxPixels:3088*1440};
 function size(force=false){
  const f=physicalFrameSize(innerWidth,innerHeight,devicePixelRatio,px,limits);
  const nw=f.w,nh=f.h,nrw=Math.max(2,Math.round(nw*scale)),nrh=Math.max(2,Math.round(nh*scale));
  if(!force&&nw===w&&nh===h&&nrw===rw&&nrh===rh)return;
  const outputChanged=nw!==w||nh!==h;
  w=nw;h=nh;rw=nrw;rh=nrh;
  // CSS layout remains physical-independent; renderer DPR is not multiplied twice.
  if(outputChanged||r.getPixelRatio()!==1){r.setPixelRatio(1);r.setSize(w,h,false)}ctx.canvas.style.width=innerWidth+'px';ctx.canvas.style.height=innerHeight+'px';
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  rt?.dispose();rt=makeTarget(rw,rh,{...hdr,depthBuffer:true});
  rt.depthTexture=new THREE.DepthTexture(rw,rh,THREE.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=THREE.NearestFilter;
  if(outputChanged||!taa.history){taa.setSize(w,h);bloom.setSize(quarter?Math.max(2,Math.floor(w/2)):w,quarter?Math.max(2,Math.floor(h/2)):h)}
  taa.reset=true;grade.uniforms.uTexel.value.set(1/w,1/h);grade.uniforms.uSharpen.value=.48+.42*(1-scale);resizeCount++;
 }
 const oldResize=ctx.resize;
 ctx.resize=()=>size();
 function setProfile(name){if(!profiles[name])return false;profile=name;try{localStorage.setItem('highfly-graphics-profile-v1',name)}catch{};scale=clamp(scale,profiles[name].min,profiles[name].max);good=0;cool=3;size();return true}
 function frameBudget(now){
  if(lastFrame&&now-lastFrame<60000&&document.visibilityState==='visible'&&window.__game?.state==='playing'){
   const dt=now-lastFrame;sample.push(dt);if(sample.length>180)sample.shift();acc+=dt;frames++;
   if(acc>900){
    const avg=acc/frames,goal=1000/profiles[profile].target,old=scale;acc=frames=0;
    if(cool>0)cool--;else if(!fixed&&avg>goal*1.18){scale=Math.max(profiles[profile].min,scale-.10);good=0;cool=1}
    else if(!fixed&&avg<goal*.94){if(++good>=3){scale=Math.min(1,scale+.05);good=0;cool=3}}else good=0;
    if(Math.abs(old-scale)>.001)size();
   }
  }
  lastFrame=now;
 }
 const quant=(a,p)=>a.length? [...a].sort((a,b)=>a-b)[Math.floor((a.length-1)*p)]:null;
 const measure=()=>({engine:'unsung-post-backend',physical:[w,h],internal:[rw,rh],css:[innerWidth,innerHeight],dpr:devicePixelRatio,scale,profile,packedHDR:compact.enabled,hdrReason:compact.reason,bloomPacked:!!bloom.hfHdr.type,taa:true,taaTaps:fast?5:9,bloomStart:quarter?'quarter':'half',bloomLevels:bloom.levels,samples:sample.length,medianMs:quant(sample,.5),p90Ms:quant(sample,.9),cpuSubmitMedianMs:quant(cpu,.5),fps:sample.length?1000/(sample.reduce((a,b)=>a+b,0)/sample.length):null,drawCalls:sceneStats.calls,triangles:sceneStats.triangles,mobile:ctx.hfMobile?.stats(),textures:r.info.memory.textures,resizeCount,drawFrames,renderContexts:1,gpuMs:quant(gpu,.5),gpuTimerAvailable:!!timer,gpuSamples:gpu.length});
 ctx.hfUniversal={setProfile,measure,size,resetHistory:()=>{taa.reset=true;shadowFrame=0}};
 window.__hfUniversal=ctx.hfUniversal;
 size(true);
 ctx.render=()=>{
  const now=performance.now();frameBudget(now);gpuPoll();gpuBegin();
  cam.updateMatrixWorld();cam.updateProjectionMatrix();viewProj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  taa.applyJitter(cam,rw,rh);
  const u=proxy.camUniforms;u.uProjInv.value.copy(cam.projectionMatrixInverse);u.uCamWorld.value.copy(cam.matrixWorld);u.uCamPos.value.copy(cam.position);
  const previousTone=r.toneMapping,previousColor=r.outputColorSpace,previousAuto=r.autoClear;
  try{
   r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;r.autoClear=true;
   // Preserve Monolith lighting and shadows, update shadow map every second frame on Android.
   ctx.hfMobile?.before();
   if(r.shadowMap.enabled){r.shadowMap.autoUpdate=false;const rate=ctx.hfMobile?.shadowRate()??2;const moved=cam.position.distanceToSquared(lastShadowPos)>16;const at=shadowFrame++;r.shadowMap.needsUpdate=at===0||at%rate===0||(moved&&at%3===0);if(r.shadowMap.needsUpdate){lastShadowPos.copy(cam.position);ctx.engine?.lighting.update();for(const l of ctx.engine?.lighting.csm.lights??[]){l.shadow.autoUpdate=false;l.shadow.needsUpdate=true}}}
   r.setRenderTarget(rt);r.clear(true,true,true);ctx.hfMobile?.begin();try{r.render(scene,cam)}finally{ctx.hfMobile?.end()}
   sceneStats={calls:r.info.render.calls,triangles:r.info.render.triangles};
   r.autoClear=false;ctx.hfMobile?.draw(rt);
   const color=taa.render(r,rt.texture,rt.depthTexture,rw,rh);taa.prevViewProj.copy(viewProj);
   const glow=bloom.render(r,color);
   grade.uniforms.uColor.value=color;grade.uniforms.uBloom.value=glow;grade.uniforms.uExposure.value=Math.max(.15,r.toneMappingExposure);grade.uniforms.uBloomStrength.value=quarter?.085*6/5:.085;
   grade.render(r,null);drawFrames++;
  }finally{
   gpuEnd();r.toneMapping=previousTone;r.outputColorSpace=previousColor;r.autoClear=previousAuto;cam.updateProjectionMatrix();
   cpu.push(performance.now()-now);if(cpu.length>180)cpu.shift();
  }
 };
 if(q.has('hfdebug')){
  const plate=document.createElement('button');plate.id='hf595-diag';plate.type='button';plate.style.cssText='position:fixed;right:8px;top:8px;z-index:99999;white-space:pre;text-align:left;background:#110e22e8;color:white;font:11px monospace;border:1px solid #bda0df;border-radius:7px;padding:7px';let mini=false;plate.onclick=()=>mini=!mini;document.body.append(plate);
  setInterval(()=>{const m=measure();plate.textContent=(m.fps?.toFixed(1)??'–')+' FPS · '+Math.round(m.scale*100)+'%'+(mini?'':'\n'+m.physical.join('×')+' → '+m.internal.join('×')+'\nHDR '+(m.packedHDR?'RGB11F':'RGBA16F')+' · TAA\nCPU envío '+(m.cpuSubmitMedianMs?.toFixed(1)??'–')+' ms · GPU '+(m.gpuMs?.toFixed(1)??'n/d')+'\n'+m.drawCalls+' llamadas · '+m.triangles+' tris')},750);
 }
 return {};
}
