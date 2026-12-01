import * as THREE from 'three';
import {COMMON,SKYMAP} from './engine/glsl.js';
import {SKY_SAMPLE,SH_GLSL} from './engine/sky.js';
import {TERRAIN_SAMPLING} from './world/terrain.js';
import {LIGHTING} from './engine/lighting.js';
function stoneTile(){const n=256,a=new Uint8Array(n*n*4),tau=2*Math.PI;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*tau,v=y/n*tau,w=.65*Math.sin(3*u+2*v)+.25*Math.sin(7*v-5*u),vein=Math.pow(.5+.5*Math.sin(3*u+4*v+w),22),f=.5+.22*Math.sin(11*u+7*v)+.15*Math.sin(17*u-13*v)+.08*Math.sin(39*u+29*v),i=(y*n+x)*4;a[i]=Math.round(255*(.96-.19*vein));a[i+1]=Math.round(255*Math.max(0,Math.min(1,f)));a[i+2]=Math.round(255*(.88+.12*Math.sin(u*5+v*3)**2));a[i+3]=255}const t=new THREE.DataTexture(a,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
const VERT=`varying vec3 vW;varying vec3 vN;varying vec3 vTint;varying vec2 vUV;varying vec4 vAux;
#ifdef HF_HONDO
attribute float aAO;attribute float aTint;varying vec2 vHondo;
#endif
#ifdef HF_AUX
attribute vec4 aux;
#endif
void main(){vec4 p=vec4(position,1.0);vec3 n=normal;vTint=vec3(1.);vUV=uv;vAux=vec4(0.);
#ifdef HF_HONDO
vHondo=vec2(aAO,aTint);
#endif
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
p=instanceMatrix*p;vec3 s2=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));n=mat3(instanceMatrix)*(n/max(s2,vec3(.00001)));
#endif
vW=(modelMatrix*p).xyz;vN=normalize(mat3(modelMatrix)*n);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.0);}`;
const FRAG=`${COMMON}\n${SKYMAP}\n${SKY_SAMPLE}\n${SH_GLSL}\n${TERRAIN_SAMPLING}\n${LIGHTING}
uniform vec3 uBase;uniform float uRough;uniform float uMetal;uniform sampler2D uStone;uniform sampler2D uMap;uniform mat3 uMapTransform;uniform float uOpacity;uniform vec3 uEmission;uniform float uAlphaCut;uniform sampler2D uAlphaMap;uniform float uKind;uniform float uMaskTint;
varying vec3 vW;varying vec3 vN;varying vec3 vTint;varying vec2 vUV;varying vec4 vAux;
#ifdef HF_HONDO
varying vec2 vHondo;
#endif
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(cameraPosition-vW);
vec3 base=uBase*mix(vec3(1.),vTint,uMaskTint);float rough=uRough,ao=1.,alpha=uOpacity;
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
#ifdef HF_ALPHA
alpha*=texture2D(uAlphaMap,vUV).g;
#endif
if(alpha<uAlphaCut)discard;
#ifdef HF_HONDO
base*=mix(.73,1.10,vHondo.y);ao*=mix(.32,1.,vHondo.x);
#endif
vec3 wp=vW;float grain=sin(wp.x*34.+sin(wp.z*3.+wp.y*4.)*2.5)*.5+.5;
float fine=sin(wp.y*47.+wp.z*26.+sin(wp.x*11.))*0.5+0.5;
if(uKind>0.5&&uKind<1.5){base*=mix(.83,1.12,grain*.65+fine*.35);rough=clamp(rough+(fine-.5)*.12,.18,1.);}
if(uKind>1.5&&uKind<2.5){base*=mix(.82,1.12,fine);rough=clamp(rough+(grain-.5)*.16,.18,1.);}
if(uKind>2.5&&uKind<3.5){base*=mix(.78,1.16,grain);rough=clamp(rough+(fine-.5)*.18,.18,1.);}

vec3 c=shadeSurface(max(base,vec3(.005)),rough,uMetal,N,V,sunVisibility(vW+N*.08),ao,uMaskTint*.38);c+=base*lampLight(vW,N)*ao; c+=base*.065;
gl_FragColor=vec4(c+uEmission,alpha);}`;
export function materialAdapter(pipe){
 const cache=new Map(),tile=stoneTile(),stats={variants:0,mapped:0,vertexTint:0,aux:0,stone:0,japanese:0,emissive:0};
 const adapt=(m,name='',g)=>{
  const label=(m.name+' '+name).toLowerCase();
 const stone=/granite|stone|paving|rock|plaster/.test(label)&&!/gold|bronze|metal|mosaic|roof|wood|water|leaf|soil|dark/.test(label);
 const foliage=/fol_|leaf|leaves|blossom|fern|shrub|lotus|pine_core/.test(label),colors=!!(foliage&&m.vertexColors&&g?.attributes.color),aux=!!(stone&&g?.attributes.aux),mapped=!!(m.map&&g?.attributes.uv),alphaMap=!!(m.alphaMap&&g?.attributes.uv),key=[label,colors,aux,mapped,stone,alphaMap].join('|');let variants=cache.get(m);if(!variants){variants=new Map();cache.set(m,variants)}if(variants.has(key))return variants.get(key);
  let col=0xaaa095,kind=0;
 if(/gold|gilt|giboshi|kanagu/.test(label)){col=/recess|aged/.test(label)?0xb78332:0xe7b64e;kind=2}
 else if(/bronze|bell/.test(label)){col=0x776047;kind=2}
 else if(/blacklacquer|darklacquer|bridgedark/.test(label)){col=0x211b18;kind=1}
 else if(/lacquer|hallred|hallbracket|hallpanel|hallsoffit|vermilion|pagodared/.test(label)){col=/dark|soffit|panel/.test(label)?0x762c20:/aged/.test(label)?0xa74830:0xb83b27;kind=1}
 else if(/roof|tile/.test(label)){col=0x44474c;kind=2}
 else if(/wood|deck|bark|intfloor|intwall|intceil/.test(label)){col=/floor|dark|ceil/.test(label)?0x64432b:0x967052;kind=3}
 else if(/granite|stone|paving|rock/.test(label)){col=/moss/.test(label)?0x727c62:0x99938a}
 else if(/plaster|whitepaint/.test(label)){col=0xd9d2bf}
 else if(/latticegreen/.test(label)){col=0x315f42;kind=1}
 else if(foliage){col=/blossom|cherry/.test(label)?0xf1b7ce:/maplered|redmaple/.test(label)?0xb45b30:0x769650}
 const base=colors?new THREE.Color(0xffffff):mapped?(m.color?.clone()??new THREE.Color(0xffffff)):m.color&&(m.color.r<.97||m.color.g<.97||m.color.b<.97)?m.color.clone():new THREE.Color(col);
 const emission=m.emissive?.clone().multiplyScalar(m.emissiveIntensity??1)??new THREE.Color(0);
 if(/lanternglow|flame|glow/.test(label)&&emission.getHex()===0)emission.setRGB(2.4,1.0,.25);
 const defs={...pipe.depthDefines};if(g?.attributes.aAO&&g?.attributes.aTint)defs.HF_HONDO=1;if(stone)defs.HF_STONE=1;if(mapped)defs.HF_MAP=1;if(aux)defs.HF_AUX=1;if(mapped)m.map.updateMatrix();if(alphaMap)defs.HF_ALPHA=1;
  const mat=new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:FRAG,defines:defs,vertexColors:colors,uniforms:{...pipe.lit(),uBase:{value:base},uRough:{value:Math.max(.25,m.roughness??.8)},uMetal:{value:m.metalness??0},uStone:{value:tile},uMap:{value:mapped?m.map:tile},uMapTransform:{value:mapped?m.map.matrix:new THREE.Matrix3()},uOpacity:{value:m.opacity??1},uEmission:{value:emission},uAlphaCut:{value:m.alphaTest>0?m.alphaTest:.12},uAlphaMap:{value:alphaMap?m.alphaMap:tile},uKind:{value:kind},uMaskTint:{value:foliage?1:0}},side:/roof/.test(label)?THREE.DoubleSide:(m.side??THREE.FrontSide),transparent:!!m.transparent,depthWrite:m.depthWrite!==false});
  variants.set(key,mat);stats.variants++;if(kind)stats.japanese++;if(emission.r+emission.g+emission.b>0)stats.emissive++;if(colors)stats.vertexTint++;if(aux)stats.aux++;if(mapped)stats.mapped++;if(stone)stats.stone++;return mat;
 };adapt.stats=()=>({...stats});return adapt;
}
