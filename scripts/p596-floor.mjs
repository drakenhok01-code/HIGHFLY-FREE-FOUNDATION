// HIGHFLY floor 01: local coordinates; source relief/monuments MIT Leon Lin.
// Use the exact upstream height function with a coordinate offset. No other landmark builds.
import * as THREE from 'three';
import * as original from './core/layout.js';
import {heightAt as originalHeight} from './core/terrain-height.js';
import {forestDensity} from './core/biome.js';
import {spireConifer,parasolPine} from './world/vegetation-geo.js';
import {makeNoiseTexture} from './world/terrain-material.js';
import {makeGroundMaterial,makeWaterMaterial} from './hf-materials.js';
const OX=-1125,OZ=-525,HALF=1500,N=512,STEP=2*HALF/N,TILE=64;
const ids=['wardens','choir'];
const LANDMARKS=original.LANDMARKS.filter(s=>ids.includes(s.id)).map(s=>({...s,x:s.x-OX,z:s.z-OZ,name:s.id==='wardens'?'Los Guardianes Arrodillados':'El Coro de los Monolitos'}));
const LANDMARK_BY_ID=Object.fromEntries(LANDMARKS.map(s=>[s.id,s]));
const WORLD={...original.WORLD,half:HALF,playRadius:1150,maxAltitude:650,defaultHour:17.6};
const LAKE={...original.LAKE,x:original.LAKE.x-OX,z:original.LAKE.z-OZ};
function isReserved(x,z,m=0){return LANDMARKS.some(s=>Math.hypot(x-s.x,z-s.z)<s.clear+m)}
function nearestLandmark(x,z){let landmark=null,distance=Infinity;for(const s of LANDMARKS){const d=Math.hypot(x-s.x,z-s.z);if(d<distance){landmark=s;distance=d}}return {landmark,distance}}
export const layout={...original,WORLD,LAKE,LANDMARKS,LANDMARK_BY_ID,isReserved,nearestLandmark,SPAWN:{position:[100,0,570],heightAboveGround:2.5,lookAt:[-350,90,0]}};
const H=new Float32Array((N+1)*(N+1));let sampled=false;
const at=(i,j)=>H[j*(N+1)+i];
const lerp=(a,b,t)=>a+(b-a)*t;
function sample(x,z){
 const u=Math.max(0,Math.min(N,(x+HALF)/STEP)),v=Math.max(0,Math.min(N,(z+HALF)/STEP));
 const i=Math.min(N-1,Math.floor(u)),j=Math.min(N-1,Math.floor(v)),a=u-i,b=v-j;
 // PlaneGeometry triangles: (top-left,bottom-left,top-right) then (bottom-left,bottom-right,top-right).
 return a+b<=1?at(i,j)+(at(i+1,j)-at(i,j))*a+(at(i,j+1)-at(i,j))*b:at(i+1,j+1)+(at(i,j+1)-at(i+1,j+1))*(1-a)+(at(i+1,j)-at(i+1,j+1))*(1-b);
}
function terrainHeight(x,z){return sampled?sample(x,z):originalHeight(x+OX,z+OZ)}
function normalAt(x,z,out={x:0,y:1,z:0}){const d=2,dx=terrainHeight(x+d,z)-terrainHeight(x-d,z),dz=terrainHeight(x,z+d)-terrainHeight(x,z-d),l=Math.hypot(dx,2*d,dz);out.x=-dx/l;out.y=2*d/l;out.z=-dz/l;return out}
export function installFloorContext(ctx){
 ctx.layout=layout;ctx.heightAt=terrainHeight;ctx.normalAt=normalAt;ctx.slopeAt=(x,z)=>{const n=normalAt(x,z);return Math.hypot(n.x,n.z)/Math.max(.001,n.y)};ctx.surfaceAt=(x,z)=>Math.max(0,terrainHeight(x,z));
 ctx.camera.far=4500;ctx.camera.updateProjectionMatrix();
}
const yieldFrame=()=>new Promise(r=>requestAnimationFrame(r));
export async function build(ctx){
 const started=performance.now();
 for(let j=0;j<=N;j++){
  for(let i=0;i<=N;i++)H[j*(N+1)+i]=originalHeight(i*STEP-HALF+OX,j*STEP-HALF+OZ);
  if(j%16===0)await yieldFrame();
 }
 sampled=true;
 const root=new THREE.Group();root.name='HF_FLOOR01_TERRAIN';
 const noiseTex=makeNoiseTexture(ctx.noise.createRng('hf596-native-terrain-noise'));
 noiseTex.anisotropy=Math.min(4,ctx.renderer.capabilities.getMaxAnisotropy());
 const mat=makeGroundMaterial(noiseTex);
 const grass=new THREE.Color('#687d42'),dry=new THREE.Color('#a49b65'),stone=new THREE.Color('#847a70'),sand=new THREE.Color('#b6ab88'),c=new THREE.Color(),n={};
 const noise=ctx.noise;
 for(let j=0;j<N;j+=TILE)for(let i=0;i<N;i+=TILE){
  const geo=new THREE.PlaneGeometry(TILE*STEP,TILE*STEP,TILE,TILE);geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position,colors=new Float32Array(p.count*3),normals=new Float32Array(p.count*3);
  for(let k=0;k<p.count;k++){
   const ix=i+k%(TILE+1),iz=j+Math.floor(k/(TILE+1)),x=ix*STEP-HALF,z=iz*STEP-HALF,y=at(ix,iz);
   p.setY(k,y);normalAt(x,z,n);normals.set([n.x,n.y,n.z],k*3);
   const f=forestDensity(x+OX,z+OZ,y,n.y);
   c.copy(dry).lerp(grass,Math.min(1,.45+f*.8)).lerp(stone,THREE.MathUtils.smoothstep(1-n.y,.12,.46));
   if(y<5)c.lerp(sand,1-THREE.MathUtils.smoothstep(y,0,5));
   colors.set([c.r,c.g,c.b],k*3);
  }
  geo.setAttribute('normal',new THREE.BufferAttribute(normals,3));geo.setAttribute('color',new THREE.BufferAttribute(colors,3));geo.computeBoundingSphere();
  const mesh=new THREE.Mesh(geo,mat);mesh.position.set((i+TILE/2)*STEP-HALF,0,(j+TILE/2)*STEP-HALF);mesh.receiveShadow=true;root.add(mesh);
  if(root.children.length%8===0)await yieldFrame();
 }
 ctx.scene.add(root);
 ctx.terrain={heightApprox:terrainHeight,grid:{data:H,n:N+1,x0:-HALF,z0:-HALF,step:STEP}};
 // Water confined to the generated square; terrain occludes it where dry.
 const water=new THREE.Group();water.name='HF_FLOOR01_LAKE';
 const waterMat=makeWaterMaterial(noiseTex);
 let wetTiles=0,maxDepth=0;
 for(let j=0;j<N;j+=TILE)for(let i=0;i<N;i+=TILE){
  let wet=false;for(let z=j;z<=j+TILE&&!wet;z++)for(let x=i;x<=i+TILE;x++)if(at(x,z)<0){wet=true;break}
  if(!wet)continue;
  const geo=new THREE.PlaneGeometry(TILE*STEP,TILE*STEP,TILE,TILE);geo.rotateX(-Math.PI/2);
  const d=new Float32Array(geo.attributes.position.count);
  for(let k=0;k<d.length;k++){d[k]=-at(i+k%(TILE+1),j+Math.floor(k/(TILE+1)));maxDepth=Math.max(maxDepth,d[k])}
  geo.setAttribute('hfDepth',new THREE.BufferAttribute(d,1));
  const m=new THREE.Mesh(geo,waterMat);m.position.set((i+TILE/2)*STEP-HALF,.015,(j+TILE/2)*STEP-HALF);m.name='HF_DEPTH_WATER_TILE';water.add(m);wetTiles++;
 }
 ctx.scene.add(water);water.updateMatrixWorld(true);
 water.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false});
 ctx.water={ponds:[],level:0,depthAt:(x,z)=>Math.max(0,-terrainHeight(x,z)),isUnderwater:p=>p.y<0&&terrainHeight(p.x,p.z)<0};
 ctx.onUpdate((dt,elapsed)=>{waterMat.userData.hfTime.value=elapsed},90);
 // Original Monolith tree geometries, lightweight LOD, capped and batched by tiles.
 const models=[spireConifer(ctx.noise.worldNoise,ctx.noise.createRng('hf590-spire')),parasolPine(ctx.noise.worldNoise,ctx.noise.createRng('hf590-pine'))];
 const leafMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});
 const rng=ctx.noise.createRng('hf590-floor-forest');const random=()=>typeof rng==='function'?rng():rng.next();
 const dummy=new THREE.Object3D();let trees=0;const batches=[];
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const lists=[[],[]];
  for(let k=0;k<34;k++){
   const x=-HALF+(i+random())*375,z=-HALF+(j+random())*375,y=terrainHeight(x,z);
   if(Math.hypot(x,z)>1400||isReserved(x,z,28)||y<3||ctx.slopeAt(x,z)>.65||random()>forestDensity(x+OX,z+OZ,y,normalAt(x,z).y)*.9)continue;
   lists[random()<.72?0:1].push({x,y,z,s:.55+random()*.7,r:random()*Math.PI*2});
  }
  for(let m=0;m<2;m++)if(lists[m].length){
   const g=models[m].lods.at(-1),mesh=new THREE.InstancedMesh(g,leafMat,lists[m].length);
   lists[m].forEach((p,k)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.y=p.r;dummy.scale.setScalar(p.s);dummy.updateMatrix();mesh.setMatrixAt(k,dummy.matrix)});
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.name='HF_FLOOR01_TREES';ctx.scene.add(mesh);batches.push({mesh,model:models[m],x:-HALF+(i+.5)*375,z:-HALF+(j+.5)*375,lod:models[m].lods.length-1});trees+=lists[m].length;
  }
 }
 let lastLod=-Infinity,nearBatches=0;
 ctx.onUpdate((dt,elapsed)=>{if(elapsed-lastLod<.35)return;lastLod=elapsed;nearBatches=0;const p=ctx.camera.position;for(const b of batches){const d=Math.hypot(p.x-b.x,p.z-b.z),last=b.model.lods.length-1,next=d<290?Math.max(0,last-2):d<620?last-1:last;if(next!==last)nearBatches++;if(next!==b.lod){b.mesh.geometry=b.model.lods[next];b.mesh.computeBoundingSphere();b.lod=next}}},110);
 ctx.hfSurfaceQuality={terrain:'native mipmapped procedural noise + detail normal',water:'heightfield-conforming depth absorption',wetTiles,maxDepth,treeBatches:batches.length,get nearBatches(){return nearBatches},heightSamples:H.length};
 ctx.hfFloor={id:'floor_01',size:[3000,3000],sourceOffset:[OX,OZ],tiles:root.children.length,samples:H.length,trees,landmarks:ids,buildMs:Math.round(performance.now()-started),terrainTriangles:N*N*2};
 return {object:root};
}
