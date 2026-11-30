import * as THREE from 'three';
import {COMMON,SKYMAP} from './engine/glsl.js';
import {SKY_SAMPLE,SH_GLSL} from './engine/sky.js';
import {TERRAIN_SAMPLING} from './world/terrain.js';
import {LIGHTING} from './engine/lighting.js';
const VERT=`varying vec3 vW;varying vec3 vN;
void main(){vec4 p=vec4(position,1.0);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vW=(modelMatrix*p).xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.0);}`;
const FRAG=`${COMMON}\n${SKYMAP}\n${SKY_SAMPLE}\n${SH_GLSL}\n${TERRAIN_SAMPLING}\n${LIGHTING}
uniform vec3 uBase;uniform float uRough;uniform float uMetal;varying vec3 vW;varying vec3 vN;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);
float grain=.95+.05*sin(vW.x*7.4+vW.z*3.1)*sin(vW.y*8.9+vW.z*2.4);
vec3 c=shadeSurface(uBase*grain,uRough,uMetal,N,V,sunVisibility(vW+N*.08),.95,0.0);
gl_FragColor=vec4(c,1.0);}`;
export function materialAdapter(pipe){
 const cache=new Map();
 return (m,name='')=>{
  if(cache.has(m))return cache.get(m);
  const label=(m.name+' '+name).toLowerCase();
  const col=/gold|bronze|metal/.test(label)?0xb5a071:/roof|terracotta/.test(label)?0x9a6142:/wood/.test(label)?0x76604b:/leaf|grass|ivy|plant/.test(label)?0x6c8551:/water/.test(label)?0x408b9a:/marble|statue|temple/.test(label)?0xd7cfc0:0xbeb5a6;
  const base=m.color&&m.color.r<.97&&m.color.g<.97&&m.color.b<.97?m.color.clone():new THREE.Color(col);
  const mat=new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,defines:pipe.depthDefines,uniforms:{...pipe.lit(),uBase:{value:base},uRough:{value:Math.max(.25,m.roughness??.8)},uMetal:{value:m.metalness??0}},side:m.side??THREE.FrontSide});
  cache.set(m,mat);return mat;
 };
}
