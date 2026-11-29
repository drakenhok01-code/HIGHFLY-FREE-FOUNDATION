// P596: reusable surface adapters for compact imported heightfields.
// Uses the pinned MIT Monolith noise baker, standard Three lighting and one existing render path.
import * as THREE from 'three';
export function makeGroundMaterial(tex){
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93});m.name='HF_SUPREMA_GROUND';
 m.customProgramCacheKey=()=> 'hf596-ground-v1';
 m.onBeforeCompile=s=>{
  s.uniforms.hfNoise={value:tex};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 hfWorld;').replace('#include <project_vertex>','#include <project_vertex>\nhfWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D hfNoise; varying vec3 hfWorld;').replace('#include <color_fragment>',`#include <color_fragment>
   float hfDist=length(cameraPosition-hfWorld);
   vec4 hfMacro=texture2D(hfNoise,hfWorld.xz*.013);
   vec4 hfFine=texture2D(hfNoise,hfWorld.xz*.31);
   float hfFade=1.0-smoothstep(80.0,370.0,hfDist);
   float hfDetail=(hfFine.a-.5)*hfFade;
   diffuseColor.rgb*=.84+.34*hfMacro.r+.22*hfDetail;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.82,.89,.70),smoothstep(.55,.87,hfMacro.g)*.23);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   float hfH=hfDetail*.13;
   vec3 hfDx=dFdx(-vViewPosition),hfDy=dFdy(-vViewPosition);
   vec3 hfR1=cross(hfDy,normal),hfR2=cross(normal,hfDx);
   float hfDet=dot(hfDx,hfR1);
   if(abs(hfDet)>1e-7)normal=normalize(abs(hfDet)*normal-sign(hfDet)*(dFdx(hfH)*hfR1+dFdy(hfH)*hfR2));
  `);
 };
 return m;
}
export function makeWaterMaterial(tex){
 const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.24,metalness:.12,transparent:true,opacity:1,depthWrite:false,side:THREE.FrontSide});m.name='HF_SUPREMA_DEPTH_WATER';
 m.userData.hfTime={value:0};m.customProgramCacheKey=()=> 'hf596-water-v1';
 m.onBeforeCompile=s=>{
  s.uniforms.hfNoise={value:tex};s.uniforms.hfTime=m.userData.hfTime;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float hfDepth; varying float hfWaterDepth; varying vec3 hfWaterPos;').replace('#include <project_vertex>','#include <project_vertex>\nhfWaterDepth=hfDepth;hfWaterPos=(modelMatrix*vec4(transformed,1.0)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D hfNoise; uniform float hfTime; varying float hfWaterDepth; varying vec3 hfWaterPos;').replace('#include <color_fragment>',`#include <color_fragment>
   if(hfWaterDepth<=.015)discard;
   float hfAbsorb=1.0-exp(-hfWaterDepth*.095);
   float hfRipple=texture2D(hfNoise,hfWaterPos.xz*.035+vec2(hfTime*.008,-hfTime*.005)).g;
   float hfView=abs(normalize(cameraPosition-hfWaterPos).y);
   float hfFresnel=pow(1.0-hfView,4.0);
   vec3 hfShallow=vec3(.055,.235,.19),hfDeep=vec3(.012,.062,.105);
   diffuseColor.rgb=mix(hfShallow,hfDeep,hfAbsorb)*(0.9+.2*hfRipple);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.26,.33),hfFresnel*.42);
   float hfShore=smoothstep(.015,.65,hfWaterDepth);
   diffuseColor.a=hfShore*clamp(.22+.67*hfAbsorb+.16*hfFresnel,0.0,.97);
  `);
 };
 return m;
}
