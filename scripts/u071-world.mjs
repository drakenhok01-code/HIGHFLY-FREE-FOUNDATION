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
 const mat=materialAdapter(pipe),nativeDepth=Shadows.depthMaterial(),solids=[],groups={};
 for(const n of modules){
  await stage('Arquitectura · '+n);const before=new Set(e.scene.children);await (await factories[n]()).build(e);
  const rs=e.scene.children.filter(c=>!before.has(c));e.moduleRoots[n]=rs;
  let meshes=0,tris=0;
  for(const root of rs){root.updateMatrixWorld(true);root.traverse(o=>{
   if(!o.isMesh||!o.geometry?.attributes.position)return;const g=o.geometry;
   if(!g.attributes.normal)g.computeVertexNormals();
   if(Array.isArray(o.material))o.material=o.material.map(m=>mat(m,o.name));else o.material=mat(o.material,o.name);
   meshes++;tris+=Math.floor((g.index?.count??g.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);
   if(!o.isInstancedMesh&&!o.isBatchedMesh&&!o.isSkinnedMesh&&g.attributes.position.count<900000&&!/water|mist|leaf|ivy|flame|banner|spray/i.test(o.name)){
    if(!g.boundingBox)g.computeBoundingBox();const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld),c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3());
    if(Number.isFinite(c.x)&&s.length()>0.5)solids.push({g,m:o.matrixWorld.clone(),x:c.x,z:c.z,r:Math.hypot(s.x,s.z)/2});
    // Fixed shadows on coarse structural casters, not expensive ornament or repeated statues.
    if(['temple','acropolis','aqueducts','city'].includes(n)&&s.length()>4&&g.attributes.position.count<250000)pipe.shadows.addCaster(o,nativeDepth,{dynamic:false,fixed:true});
   }
  })}
  groups[n]={meshes,triangles:tris};console.log('U071_MODULE '+JSON.stringify({n,...groups[n]}));
 }
 const stair=e.registry.acropolis?.stair;if(!stair?.segs.length)throw Error('Greek stair missing');
 const world=new CollisionWorld(terrain);
 for(const s of solids)world.addLazy(s.x,s.z,s.r,()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',s.g.attributes.position.clone());if(s.g.index)g.setIndex(s.g.index.clone());g.applyMatrix4(s.m);return g});
 const surface=e.registry.acropolis.surface;
 function tread(x,z){const s=stair.segs.find(s=>z>=s.z0-1e-6&&z<=s.z1+1e-6&&Math.abs(x-stair.x)<s.w/2-.5);if(!s)return null;const y=surface(z);return Number.isFinite(y)?{y,kind:s.kind}:null}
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
  const run=(a,b)=>{const p=new Player(world);p.spawn(stair.x,adapter.surfaceAt(stair.x,a)+.02,a,b<a?Math.PI:0);p.grounded=true;const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()};let frames=0;const yaw=b<a?Math.PI:0;
   while(frames++<600&&Math.abs(p.pos.z-b)>.35){world.stream(p.pos.x,p.pos.z,2);p.update(1/60,input,yaw);if(!Number.isFinite(p.pos.y)||p.state==='dead')break;if((b<a&&p.pos.z<b)||(b>a&&p.pos.z>b))break}
   return {start:a,target:b,end:p.pos.z,y:p.pos.y,grounded:p.grounded,frames,reached:Math.abs(p.pos.z-b)<.6}};
  return {up:run(zA,zB),down:run(zB,zA),segments:stair.segs.length}
 }
 return {e,world,adapter,spawn,groups,solids:solids.length,walkProbe};
}
