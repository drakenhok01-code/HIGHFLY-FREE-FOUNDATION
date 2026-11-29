import {Player} from './game/player.js';
import * as THREE from 'three';
// Reuse native Unsung capsule physics. Actual source vegetation placements, not camera-relative LOD.
export function installIntegrity(ctx,world){
 const root=ctx.landmarks.find(l=>l.site.id==='temple')?.object;
 if(!root||!root.userData.hfTreads?.length||!root.userData.hfPools?.length)throw Error('Missing original temple surface metadata');
 root.updateMatrixWorld(true);
 const localInv=root.matrixWorld.clone().invert(),v=new THREE.Vector3();
 const treads=root.userData.hfTreads.map(t=>{const p=new THREE.Vector3(t.x,t.y,t.z).applyMatrix4(root.matrixWorld);return {...t,wx:p.x,wy:p.y,wz:p.z}});
 const pools=root.userData.hfPools;
 const prevWater=world.waterLevel.bind(world),prevFloor=world.floorBelow.bind(world);
 function waterAt(x,z){
  v.set(x,0,z).applyMatrix4(localInv);const ax=Math.abs(v.x),az=Math.abs(v.z),r=Math.max(ax,az);
  for(const p of pools)if(r>=p.rIn&&r<=p.rOut&&!(v.x< -p.rIn&&az<p.causeway)&&ctx.heightAt(x,z)<p.y)return p.y;
  return prevWater(x,z)
 }
 world.waterLevel=waterAt;
 function treadAt(x,z,y){
  if(Math.hypot(x-root.position.x,z-root.position.z)>350)return null;
  v.set(x,0,z).applyMatrix4(localInv);let best=null,dist=Infinity;
  for(const t of treads){const dx=v.x-t.x,dz=v.z-t.z,c=Math.cos(t.angle),s=Math.sin(t.angle),a=dx*c-dz*s,b=dx*s+dz*c;
   if(Math.abs(a)>t.w*.5+.06||Math.abs(b)>t.d*.5+.04||Math.abs(y-t.wy)>1.35)continue;
   const score=Math.abs(y-t.wy)+Math.abs(a)*.15;if(score<dist){dist=score;best=t}
  }
  return best;
 }
 world.hfRegionWalkway=p=>{const t=treadAt(p.x,p.z,p.y);return t?{kind:'stairs',y:t.wy}:null};
 // Exact tread surface, narrowly scoped: terrain inside a cliff stair must not push feet off the real steps.
 world.floorBelow=(x,y,z,drop=60)=>{
  const t=treadAt(x,z,y-.40);const f=prevFloor(x,y,z,drop);
  if(t&&t.wy<=y+.015&&y-t.wy<=drop&&f<=Math.max(ctx.heightAt(x,z)+.04,t.wy+.04))return t.wy;
  return f;
 };
 const trunks=ctx.hfTrunks??[],buckets=new Map(),added=new Set(),C=64;
 for(const t of trunks){const k=Math.floor(t.x/C)+','+Math.floor(t.z/C);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(t)}
 // Register cells only as approached, matching the native tree physics, independent of LOD.
 function streamTrunks(x,z){const ix=Math.floor(x/C),iz=Math.floor(z/C);for(let a=ix-2;a<=ix+2;a++)for(let b=iz-2;b<=iz+2;b++){const k=a+','+b;if(added.has(k))continue;added.add(k);for(const t of buckets.get(k)??[]){const y=ctx.heightAt(t.x,t.z);world.addCapsule([t.x,y-.2,t.z],[t.x,y+t.height,t.z],t.radius)}}}
 function probe(){
  // All real cliff treads must be registered at their original world positions, not synthetic stairs.
  const ok=treads.filter(t=>Math.abs((treadAt(t.wx,t.wz,t.wy)?.wy??Infinity)-t.wy)<.02).length;
  const wet=new THREE.Vector3(45,pools[0].y,45).applyMatrix4(root.matrixWorld);
  const dry=new THREE.Vector3(-45,pools[0].y,0).applyMatrix4(root.matrixWorld);
  const nearest=trunks.reduce((a,b)=>!a||Math.hypot(b.x-ctx.layout.SPAWN.position[0],b.z-ctx.layout.SPAWN.position[2])<Math.hypot(a.x-ctx.layout.SPAWN.position[0],a.z-ctx.layout.SPAWN.position[2])?b:a,null);
  let trunk=null;
  if(nearest){streamTrunks(nearest.x,nearest.z);const p=new THREE.Vector3(nearest.x,ctx.heightAt(nearest.x,nearest.z),nearest.z);world.resolveTrunks(p,.35,1.7);trunk={x:nearest.x,z:nearest.z,radius:nearest.radius,push:Math.hypot(p.x-nearest.x,p.z-nearest.z)}}
  // Stream real masonry near the first flight then ray-test actual collision on 12 points.
  const test=treads.filter(t=>t.flight===0&&t.step%10===0);
  for(const t of test)world.stream(t.wx,t.wz,20);
  const floorHits=test.map(t=>({step:t.step,expected:t.wy,actual:world.floorBelow(t.wx,t.wy+.65,t.wz,2)}));
  return {treads:treads.length,registered:ok,wet:{x:wet.x,z:wet.z,expected:wet.y,actual:waterAt(wet.x,wet.z)},causewayDry:!Number.isFinite(waterAt(dry.x,dry.z)),trunks:trunks.length,activeCapsules:world.caps.length/7,trunk,floorHits,solidCount:world.solids.length};
 }
 function walkProbe(){
 const flight=treads.filter(t=>t.flight===0);
 // A separate native Player, not the live avatar or a synthetic collision-only object.
 // Use physical updates on actual stair treads in both directions; report failures without hiding them.
 const runs=[];
 for(const sign of [1,-1]){
  const points=sign===1?flight.slice(10,18):flight.slice(10,18).reverse(),a=points[0],p=new Player(world);
  p.spawn(a.wx,a.wy+.02,a.wz,0);p.grounded=true;
  const initial=p.pos.clone();let reached=0,frames=0;
  for(const t of points.slice(1)){
   world.stream(t.wx,t.wz,8);
   for(let f=0;f<180;f++){const dx=t.wx-p.pos.x,dz=t.wz-p.pos.z,dist=Math.hypot(dx,dz);if(dist<.28&&Math.abs(p.pos.y-t.wy)<.65){reached++;break}
    const yaw=Math.atan2(dx,dz);p.update(1/60,{enabled:true,held:new Set(),pressed:new Set(),move:{x:0,y:Math.min(1,dist*2)},look:{x:0,y:0},zoom:0},yaw);frames++;if(p.state==='dead'||Math.abs(p.pos.y-t.wy)>5)break;
   }
   if(reached===0)break;
  }
  runs.push({direction:sign===1?'down':'up',reached,expected:points.length-1,frames,deltaY:p.pos.y-initial.y,deltaXZ:Math.hypot(p.pos.x-initial.x,p.pos.z-initial.z),final:p.pos.toArray()})
 }
 return runs;
 }
 return {streamTrunks,treads,pools,probe,waterAt,treadAt,walkProbe};
}
