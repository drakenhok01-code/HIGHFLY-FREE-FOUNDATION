import * as THREE from 'three';
import {COMMON,SKYMAP} from './engine/glsl.js';
import {SKY_SAMPLE,SH_GLSL} from './engine/sky.js';
import {TERRAIN_SAMPLING} from './world/terrain.js';
import {LIGHTING} from './engine/lighting.js';
function stoneTile(){const n=256,a=new Uint8Array(n*n*4),tau=2*Math.PI;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*tau,v=y/n*tau,w=.65*Math.sin(3*u+2*v)+.25*Math.sin(7*v-5*u),vein=Math.pow(.5+.5*Math.sin(3*u+4*v+w),22),f=.5+.22*Math.sin(11*u+7*v)+.15*Math.sin(17*u-13*v)+.08*Math.sin(39*u+29*v),i=(y*n+x)*4;a[i]=Math.round(255*(.96-.19*vein));a[i+1]=Math.round(255*Math.max(0,Math.min(1,f)));a[i+2]=Math.round(255*(.88+.12*Math.sin(u*5+v*3)**2));a[i+3]=255}const t=new THREE.DataTexture(a,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
const VERT=`varying vec3 vW;varying vec3 vN;varying vec3 vTint;varying vec2 vUV;varying vec4 vAux;
#ifdef HF_AUX
attribute vec4 aux;
#endif
void main(){vec4 p=vec4(position,1.0);vec3 n=normal;vTint=vec3(1.);vUV=uv;vAux=vec4(0.);
#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
vTint=color.rgb;
#endif
#ifdef HF_AUX
vAux=aux;
#endif
#ifdef USE_INSTANCING_COLOR
vTint*=instanceColor;
#endif
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vW=(modelMatrix*p).xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.0);}`;
const FRAG=`${COMMON}\n${SKYMAP}\n${SKY_SAMPLE}\n${SH_GLSL}\n${TERRAIN_SAMPLING}\n${LIGHTING}
uniform vec3 uBase;uniform float uRough;uniform float uMetal;uniform sampler2D uStone;uniform sampler2D uMap;uniform mat3 uMapTransform;uniform float uOpacity;
varying vec3 vW;varying vec3 vN;varying vec3 vTint;varying vec2 vUV;varying vec4 vAux;
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);
vec3 base=uBase*vTint;float rough=uRough,ao=1.,alpha=uOpacity;
#ifdef HF_MAP
vec4 tex=texture2D(uMap,(uMapTransform*vec3(vUV,1.)).xy);base*=tex.rgb;alpha*=tex.a;
#endif
#ifdef HF_STONE
vec3 w=pow(abs(N),vec3(4.));w/=max(.0001,w.x+w.y+w.z);
vec3 tile=texture2D(uStone,vW.yz*.35).rgb*w.x+texture2D(uStone,vW.xz*.35).rgb*w.y+texture2D(uStone,vW.xy*.35).rgb*w.z;
base*=mix(.83,1.10,tile.g)*tile.r;rough=clamp(rough+(tile.b-.9)*.22,.24,1.);
#endif
#ifdef HF_AUX
ao=1.-clamp(vAux.x,0.,1.)*.35;base*=mix(1.,1.07,clamp(vAux.y,0.,1.));
#endif
if(alpha<.12)discard;
vec3 c=shadeSurface(max(base,vec3(.005)),rough,uMetal,N,V,sunVisibility(vW+N*.08),ao,0.);
gl_FragColor=vec4(c,alpha);}`;
export function materialAdapter(pipe){
 const cache=new Map(),tile=stoneTile(),stats={variants:0,mapped:0,vertexTint:0,aux:0,stone:0};
 const adapt=(m,name='',g)=>{
  const label=(m.name+' '+name).toLowerCase();
 const stone=/marble|stone|ashlar|statue|temple|acro|paving|limestone|rock|plaster/.test(label)&&!/gold|bronze|metal|mosaic|roof|wood|water|leaf|soil|dark/.test(label);
 const colors=!!(m.vertexColors&&g?.attributes.color),aux=!!(stone&&g?.attributes.aux),mapped=!!(m.map&&g?.attributes.uv),key=[colors,aux,mapped,stone].join('|');let variants=cache.get(m);if(!variants){variants=new Map();cache.set(m,variants)}if(variants.has(key))return variants.get(key);
  const col=/gold|bronze|metal/.test(label)?0xb5a071:/roof|terracotta/.test(label)?0x9a6142:/wood/.test(label)?0x76604b:/leaf|grass|ivy|plant/.test(label)?0x6c8551:/water/.test(label)?0x408b9a:/marble|statue|temple/.test(label)?0xd7cfc0:0xbeb5a6;
  const base=mapped?(m.color?.clone()??new THREE.Color(0xffffff)):m.color&&(m.color.r<.97||m.color.g<.97||m.color.b<.97)?m.color.clone():new THREE.Color(col);
 const defs={...pipe.depthDefines};if(stone)defs.HF_STONE=1;if(mapped)defs.HF_MAP=1;if(aux)defs.HF_AUX=1;if(mapped)m.map.updateMatrix();
  const mat=new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,defines:defs,vertexColors:colors,uniforms:{...pipe.lit(),uBase:{value:base},uRough:{value:Math.max(.25,m.roughness??.8)},uMetal:{value:m.metalness??0},uStone:{value:tile},uMap:{value:mapped?m.map:tile},uMapTransform:{value:mapped?m.map.matrix:new THREE.Matrix3()},uOpacity:{value:m.opacity??1}},side:m.side??THREE.FrontSide,transparent:!!m.transparent,depthWrite:m.depthWrite!==false});
  variants.set(key,mat);stats.variants++;if(colors)stats.vertexTint++;if(aux)stats.aux++;if(mapped)stats.mapped++;if(stone)stats.stone++;return mat;
 };adapt.stats=()=>({...stats});return adapt;
}
