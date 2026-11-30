import * as THREE from 'three';
import {MeshoptSimplifier} from 'meshoptimizer';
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
 const mat=materialAdapter(pipe),nativeDepth=Shadows.depthMaterial(),solids=[],groups={},batches=[];let decodedColliders=0,removedTreadTriangles=0,filteredTreadMeshes=0;const lodCandidates=[];
 for(const n of modules){
  await stage('Arquitectura · '+n);const before=new Set(e.scene.children);await (await factories[n]()).build(e);
  const rs=e.scene.children.filter(c=>!before.has(c));e.moduleRoots[n]=rs;
  let meshes=0,tris=0;
  for(const root of rs){root.updateMatrixWorld(true);root.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position)return;const g=o.geometry;
   if(!g.attributes.normal)g.computeVertexNormals();
   if(Array.isArray(o.material))o.material=o.material.map(m=>mat(m,o.name,g));else o.material=mat(o.material,o.name,g);
   meshes++;tris+=Math.floor((g.index?.count??g.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);
   // Visual-only LOD. Keep structural shadow casters, stair geometry, animated and transparent meshes untouched.
   if(['statues','sets','ruins','temple','city','acropolis','aqueducts'].includes(n)&&g.index?.count>=4500&&g.index.count<=900000&&g.attributes.position.count<=300000&&!Array.isArray(o.material)&&!o.material.transparent&&!o.isSkinnedMesh&&!o.isBatchedMesh&&!g.morphAttributes.position?.length&&(!o.isInstancedMesh||o.count>=8)&&!/tread|stair|step|bridge|rail|balustrade|door|gate/i.test(o.name)){
     lodCandidates.push({o,g,weight:g.index.count*(o.isInstancedMesh?o.count:1)});
   }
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
 // Reuse original immutable attributes; only the visual index changes. Collision geometry remains g.
 const lods=[],lodByGeometry=new Map();let lodErrors=0,lodEnabled=!new URLSearchParams(location.search).has('hflod')||new URLSearchParams(location.search).get('hflod')!=='off';
 await MeshoptSimplifier.ready;
 if(MeshoptSimplifier.supported){
  await stage('LOD visual · esculturas y ruinas');
  for(const c of lodCandidates.sort((a,b)=>b.weight-a.weight)){
   const {o,g}=c;
   if(!lodByGeometry.has(g)){
    if(lodByGeometry.size>=88)continue;
    let level=null;
    try{
      const p=g.attributes.position,positions=new Float32Array(p.count*3);
      for(let i=0;i<p.count;i++){positions[i*3]=p.getX(i);positions[i*3+1]=p.getY(i);positions[i*3+2]=p.getZ(i)}
      const src=Uint32Array.from(g.index.array),target=Math.max(3,Math.floor(src.length*.42/3)*3);
      const [indices,error]=MeshoptSimplifier.simplify(src,positions,3,target,.018,['LockBorder']);
      if(indices.length>=3&&indices.length<=src.length*.85&&Number.isFinite(error)){
       if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingSphere)g.computeBoundingSphere();
       const size=g.boundingBox.getSize(new THREE.Vector3()),scale=Math.max(size.x,size.y,size.z);
       const low=new THREE.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))low.setAttribute(name,a);
       low.setIndex(new THREE.BufferAttribute(indices,1));low.boundingBox=g.boundingBox.clone();low.boundingSphere=g.boundingSphere.clone();
       level={low,error:Math.max(.00001,error*scale)};
      }
    }catch(err){lodErrors++;console.warn('U072 LOD fallback',o.name,String(err))}
    lodByGeometry.set(g,level);
   }
   const level=lodByGeometry.get(g);if(level){const batch=batches.find(b=>b.o===o);if(o.isInstancedMesh&&!batch)continue;lods.push({...c,...level,batch})}
  }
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
 const frustum=new THREE.Frustum(),vp=new THREE.Matrix4(),sphere=new THREE.Sphere(),viewCenter=new THREE.Vector3();let last=-Infinity,kept=0,total=batches.reduce((s,a)=>s+a.count,0),lodActive=0,lodTrianglesSaved=0;
 function updateLod(){
  lodActive=0;lodTrianglesSaved=0;const cam=pipe.camera,pixelFactor=Math.abs(cam.projectionMatrix.elements[5])*pipe.renderer.domElement.height*.5;
  for(const l of lods){
   let nearest=Infinity,maxScale=0,count=1;
   if(l.batch){nearest=l.batch.nearest??0;maxScale=l.batch.maxScale??0;count=l.o.count}
   else{sphere.copy(l.g.boundingSphere).applyMatrix4(l.o.matrixWorld);viewCenter.copy(sphere.center).applyMatrix4(cam.matrixWorldInverse);nearest=-viewCenter.z-sphere.radius;maxScale=l.o.matrixWorld.getMaxScaleOnAxis()}
   const threshold=l.o.geometry===l.low?1.35:1.0;
   const low=lodEnabled&&count>0&&nearest>22&&l.error*maxScale*pixelFactor/nearest<threshold;
   l.o.geometry=low?l.low:l.g;
   if(low){lodActive++;lodTrianglesSaved+=(l.g.index.count-l.low.index.count)*count/3}
  }
 }
 function setLodEnabled(v){lodEnabled=!!v;last=-Infinity;if(!v)for(const l of lods)l.o.geometry=l.g}
 function cull(){const now=performance.now();if(now-last<80)return;last=now;vp.multiplyMatrices(pipe.camera.projectionMatrix,pipe.camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp,pipe.camera.coordinateSystem,pipe.camera.reversedDepth);kept=0;
 for(const b of batches){let n=0,changed=false;b.nearest=Infinity;b.maxScale=0;
 if(!b.visibleIds)b.visibleIds=new Int32Array(b.count).fill(-1);
 for(let i=0;i<b.count;i++){sphere.copy(b.bounds[i]);sphere.radius+=Math.min(12,sphere.radius*.3+2);if(!frustum.intersectsSphere(sphere)&&sphere.center.distanceTo(pipe.camera.position)-sphere.radius>40)continue;
 if(b.visibleIds[n]!==i){b.visibleIds[n]=i;b.o.instanceMatrix.array.set(b.a.subarray(i*16,i*16+16),n*16);if(b.colors)b.o.instanceColor.array.set(b.colors.subarray(i*3,i*3+3),n*3);changed=true}
 viewCenter.copy(b.bounds[i].center).applyMatrix4(pipe.camera.matrixWorldInverse);b.nearest=Math.min(b.nearest,-viewCenter.z-b.bounds[i].radius);
 const baseRadius=b.o.geometry.boundingSphere.radius;if(baseRadius>0)b.maxScale=Math.max(b.maxScale,b.bounds[i].radius/baseRadius);n++}
 b.o.count=n;if(changed){b.o.instanceMatrix.needsUpdate=true;if(b.colors)b.o.instanceColor.needsUpdate=true}kept+=n}
 updateLod()}
 return {e,world,adapter,spawn,groups,solids:solids.length,walkProbe,cull,setLodEnabled,cullStats:()=>({batches:batches.length,total,kept,decodedColliders,removedTreadTriangles,filteredTreadMeshes,lodCandidates:lodCandidates.length,lodMeshes:lods.length,lodActive,lodTrianglesSaved,lodErrors,lodEnabled}),materialStats:mat.stats};
}
