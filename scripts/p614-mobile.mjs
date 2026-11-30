import * as THREE from 'three';
import {FullscreenPass,makeTarget} from './unsung-engine/fullscreen.js';
import {SKY} from './core/sky.js';
import {CLOUDS} from './modules/clouds.js';
import {installGeometryLOD} from './hf-lod.js';
import {installSpatial} from './hf-spatial.js';
export function installMobileScene(e,ctx){
 const r=e.renderer,cam=e.camera,scene=e.scene,volumes=new THREE.Scene(),nodes=[];
 for(const o of e.moduleRoots.clouds??[])if(o.userData.hfNativeVolume){nodes.push(o);volumes.add(o)}
 const grabber=scene.getObjectByName('sceneDepthGrabber');if(grabber)grabber.visible=false;
 const flora=[];e.registry.flora?.root?.traverse(o=>{if(o.isInstancedMesh&&o.name.startsWith('flora-')){if(!o.boundingSphere)o.computeBoundingSphere();flora.push({o,visible:o.visible,cast:o.castShadow,c:o.boundingSphere.center.clone().applyMatrix4(o.matrixWorld),radius:o.boundingSphere.radius})}});
 const lod=installGeometryLOD(e,ctx),spatial=installSpatial(e,ctx);
 const skySteps=SKY.uCloudSteps.value,volSteps=CLOUDS.uVolSteps.value,oldColor=new THREE.Color();
 let target=null,mode='mobile',w=0,h=0,culled=0;
 const composite=new FullscreenPass({fragment:'uniform sampler2D uVol;void main(){outColor=texture(uVol,vUv);}',uniforms:{uVol:{value:null}},blending:THREE.CustomBlending});
 Object.assign(composite.material,{blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});
 function setMode(next){mode=next;SKY.uCloudSteps.value=8;CLOUDS.uVolSteps.value=16;lod.setEnabled(true);spatial.setEnabled(mode!=='reference');}
 setMode('mobile');
 function before(){culled=0;for(const a of flora){const d=Math.max(0,cam.position.distanceTo(a.c)-a.radius),limit=a.o.name==='flora-shrub'?(mode==='reference'?140:95):(mode==='reference'?65:38);const visible=d<(a.o.visible?limit*1.15:limit);a.o.visible=a.visible&&visible;a.o.castShadow=a.cast&&d<35;if(!visible)culled++}lod.apply();spatial.before()}
 function draw(main){
  if(!nodes.length)return;
  const factor=.25,nw=Math.max(2,Math.ceil(main.width*factor)),nh=Math.max(2,Math.ceil(main.height*factor));
  if(nw!==w||nh!==h||!target){target?.dispose();target=makeTarget(nw,nh);w=nw;h=nh;composite.uniforms.uVol.value=target.texture}
  e.hf612Depth=main.depthTexture;e.hf612VolumeTarget=target;
  r.getClearColor(oldColor);const alpha=r.getClearAlpha(),auto=r.autoClear;
  try{
   r.setClearColor(0x000000,0);r.autoClear=false;r.setRenderTarget(target);r.clear(true,false,false);r.render(volumes,cam);
   r.setRenderTarget(main);composite.render(r,main);
  }finally{r.setClearColor(oldColor,alpha);r.autoClear=auto;e.hf612Depth=null;e.hf612VolumeTarget=null}
 }
 return {setMode,before,draw,warm:lod.warm,begin:spatial.begin,end:spatial.end,stats:()=>({mode,volume:[w,h],volumeNodes:nodes.length,floraCells:flora.length,culled,skySteps:SKY.uCloudSteps.value,volSteps:CLOUDS.uVolSteps.value,lod:lod.stats(),spatial:spatial.stats()}),shadowRate:()=>mode==='reference'?6:12};
}
