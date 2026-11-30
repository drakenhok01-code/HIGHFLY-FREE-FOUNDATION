import * as THREE from 'three';
import {Footprints} from './greek/core/footprints.js';
import {RNG} from './greek/core/rng.js';
import {loadFarGrid} from './greek/terrain/far.js';
import {materialAdapter} from './hf-material.js';
import {Shadows} from './engine/shadows.js';
import * as L from './greek/world/layout.js';
import {CollisionWorld} from './game/collision.js';
import {Player} from './game/player.js';
const modules=['temple','acropolis','aqueducts','sets','statues','city','ruins'];
const factories={temple:()=>import('./greek/modules/temple.js'),acropolis:()=>import('./greek/modules/acropolis.js'),aqueducts:()=>import('./greek/modules/aqueducts.js'),sets:()=>import('./greek/modules/sets.js'),statues:()=>import('./greek/modules/statues.js'),city:()=>import('./greek/modules/city.js'),ruins:()=>import('./greek/modules/ruins.js')};
export async function buildGreek(pipe,terrain,stage){
 await loadFarGrid();
 // Content generator interface only. No Athenaion Engine, sky, renderer, CSM or pipeline constructor.
 const e={scene:pipe.scene,camera:pipe.camera,renderer:pipe.renderer,quality:{name:'preview',detail:.5,density:.35,terrainRes:.5},params:new URLSearchParams(),footprints:new Footprints(),slots:{banner:[],brazier:[],statue:[],ivy:[],urn:[],planter:[],lamp:[]},registry:{},stats:{},moduleRoots:{},updates:[],rng:s=>new RNG(String(s)),onUpdate(fn){this.updates.push(fn)},onShot(){},add(o){this.scene.add(o);return o}};
 const mat=materialAdapter(pipe),nativeDepth=Shadows.depthMaterial(),solids=[],groups={},batches=[];let decodedColliders=0,removedTreadTriangles=0,filteredTreadMeshes=0;
 for(const n of modules){
  await stage('Arquitectura · '+n);const before=new Set(e.scene.children);await (await factories[n]()).build(e);
  const rs=e.scene.children.filter(c=>!before.has(c));e.moduleRoots[n]=rs;
  let meshes=0,tris=0;
  for(const root of rs){root.updateMatrixWorld(true);root.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position)return;const g=o.geometry;
   if(!g.attributes.normal)g.computeVertexNormals();
   if(Array.isArray(o.material))o.material=o.material.map(m=>mat(m,o.name,g));else o.material=mat(o.material,o.name,g);
   meshes++;tris+=Math.floor((g.index?.count??g.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);
 if(o.isInstancedMesh&&o.count>=8&&!o.material.transparent){if(!g.boundingSphere)g.computeBoundingSphere();o.computeBoundingSphere();const a=o.instanceMatrix.array.slice(0,o.count*16),colors=o.instanceColor?.array.slice(0,o.count*3),bounds=[],m=new THREE.Matrix4();for(let i=0;i<o.count;i++){m.fromArray(a,i*16);m.premultiply(o.matrixWorld);bounds.push(g.boundingSphere.clone().applyMatrix4(m))}batches.push({o,a,colors,bounds,count:o.count})}
   if(!o.isInstancedMesh&&!o.isBatchedMesh&&!o.isSkinnedMesh&&g.attributes.position.count<900000&&!/water|mist|leaf|ivy|flame|banner|spray/i.test(o.name)){
    if(!g.boundingBox)g.computeBoundingBox();const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld),c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3());
    if(Number.isFinite(c.x)&&s.length()>0.5)solids.push({g,m:o.matrixWorld.clone(),x:c.x,z:c.z,r:Math.hypot(s.x,s.z)/2,name:o.name});
    // Fixed shadows on coarse structural casters, not expensive ornament or repeated statues.
    if(['temple','acropolis','aqueducts','city'].includes(n)&&s.length()>4&&g.attributes.position.count<250000)pipe.shadows.addCaster(o,nativeDepth,{dynamic:false,fixed:true});
   }
  })}
  groups[n]={meshes,triangles:tris};console.log('U072_MODULE '+JSON.stringify({n,...groups[n]}));
 }
 const stair=e.registry.acropolis?.stair;if(!stair?.segs.length)throw Error('Greek stair missing');
 const world=new CollisionWorld(terrain);
 // Walkable stair physics follows the continuous nosing line. Retain visible individual slabs, parapets and walls.
 function flightY(s,z){return s.y0+(s.y1-s.y0)*Math.max(0,Math.min(1,(z-s.z0)/(s.z1-s.z0)))}
 const flights=stair.segs.filter(s=>s.kind==='flight');
 function filterTreads(g,name){if(!/^acro:tread\|/.test(name))return g;const p=g.attributes.position,idx=g.index,keep=[],count=idx?.count??p.count;let removed=0;for(let i=0;i<count;i+=3){const ids=[idx?idx.getX(i):i,idx?idx.getX(i+1):i+1,idx?idx.getX(i+2):i+2];const isStep=flights.some(s=>ids.every(j=>Math.abs(p.getX(j)-stair.x)<=s.w/2+.15&&p.getZ(j)>=s.z0-.18&&p.getZ(j)<=s.z1+.18&&Math.abs(p.getY(j)-flightY(s,p.getZ(j)))<=.75));if(isStep)removed++;else keep.push(...ids)}if(removed){removedTreadTriangles+=removed;filteredTreadMeshes++;if(!keep.length)return null;g.setIndex(keep)}return g}
 for(const s of solids)world.addLazy(s.x,s.z,s.r,()=>{const g=new THREE.BufferGeometry();const src=s.g.attributes.position,xyz=new Float32Array(src.count*3);if(src.normalized||!(src.array instanceof Float32Array))decodedColliders++;for(let i=0;i<src.count;i++){xyz[3*i]=src.getX(i);xyz[3*i+1]=src.getY(i);xyz[3*i+2]=src.getZ(i)}g.setAttribute('position',new THREE.BufferAttribute(xyz,3));if(s.g.index)g.setIndex(s.g.index.clone());g.applyMatrix4(s.m);return filterTreads(g,s.name)});
 function tread(x,z){const s=stair.segs.find(s=>z>=s.z0-1e-6&&z<=s.z1+1e-6&&Math.abs(x-stair.x)<s.w/2-.5);if(!s)return null;const y=s.kind==='flight'?flightY(s,z):s.y0;return Number.isFinite(y)?{y,kind:s.kind}:null}
 const nativeFloor=world.floorBelow.bind(world),nativeGround=world.groundHeight.bind(world);
 world.floorBelow=(x,y,z,d=60)=>{const t=tread(x,z);return t&&t.y<=y+.001&&y-t.y<=d?t.y:nativeFloor(x,y,z,d)};
 world.groundHeight=(x,z)=>tread(x,z)?.y??nativeGround(x,z);
 world.waterLevel=(x,z)=>tread(x,z)?-Infinity:terrain.heightAt(x,z)<0?0:-Infinity;
 // Native ground-height accessor is shared between rendering and walking, except constructed surfaces.
 const landing=stair.segs.at(-1),spawn={x:stair.x,y:landing.y0,z:(landing.z0+landing.z1)/2};
 const adapter={worldId:'athenaion-reborn-lab',heightAt:(x,z)=>terrain.heightAt(x,z),surfaceAt:(x,z)=>tread(x,z)?.y??terrain.heightAt(x,z),waterDepthAt:(x,z)=>Math.max(0,-terrain.heightAt(x,z)),walkableAt:(x,z)=>!!tread(x,z)||terrain.heightAt(x,z)>=0,spawnSafe:()=>({...spawn}),resolveCollision:(...a)=>world.resolveCapsule(...a)};
 function walkProbe(){
  const lower=stair.segs.at(-2),quay=stair.segs.at(-1);
  const zA=quay.z0+.7,zB=Math.max(lower.z0+.7,lower.z1-5);
  for(let i=0;i<8;i++)world.stream(stair.x,zA,8);
  const run=(a,b)=>{const p=new Player(world);p.spawn(stair.x,adapter.surfaceAt(stair.x,a)+.02,a,b<a?Math.PI:0);p.grounded=true;const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()};let frames=0;const yaw=b<a?Math.PI:0,trace=[];
   while(frames++<600&&Math.abs(p.pos.z-b)>.35){world.stream(p.pos.x,p.pos.z,2);p.update(1/60,input,yaw);if(frames%60===0)trace.push({frame:frames,x:p.pos.x,y:p.pos.y,z:p.pos.z,floor:world.groundHeight(p.pos.x,p.pos.z),speed:p.speed,grounded:p.grounded});if(!Number.isFinite(p.pos.y)||p.state==='dead')break;if((b<a&&p.pos.z<b)||(b>a&&p.pos.z>b))break}
   return {start:a,target:b,end:p.pos.z,y:p.pos.y,grounded:p.grounded,frames,trace,reached:Math.abs(p.pos.z-b)<.6}};
  return {up:run(zA,zB),down:run(zB,zA),segments:stair.segs.length}
 }
 const frustum=new THREE.Frustum(),vp=new THREE.Matrix4(),sphere=new THREE.Sphere();let last=0,kept=0,total=batches.reduce((s,a)=>s+a.count,0);
 function cull(){const now=performance.now();if(now-last<80)return;last=now;vp.multiplyMatrices(pipe.camera.projectionMatrix,pipe.camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp,pipe.camera.coordinateSystem,pipe.camera.reversedDepth);kept=0;
 for(const b of batches){let n=0;for(let i=0;i<b.count;i++){sphere.copy(b.bounds[i]);sphere.radius+=Math.min(12,sphere.radius*.3+2);if(!frustum.intersectsSphere(sphere)&&sphere.center.distanceTo(pipe.camera.position)-sphere.radius>40)continue;b.o.instanceMatrix.array.set(b.a.subarray(i*16,i*16+16),n*16);if(b.colors)b.o.instanceColor.array.set(b.colors.subarray(i*3,i*3+3),n*3);n++}b.o.count=n;b.o.instanceMatrix.needsUpdate=true;if(b.colors)b.o.instanceColor.needsUpdate=true;kept+=n}}
 return {e,world,adapter,spawn,groups,solids:solids.length,walkProbe,cull,cullStats:()=>({batches:batches.length,total,kept,decodedColliders,removedTreadTriangles,filteredTreadMeshes}),materialStats:mat.stats};
}
