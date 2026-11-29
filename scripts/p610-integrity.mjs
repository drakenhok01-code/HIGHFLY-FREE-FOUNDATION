import * as THREE from 'three';
export function installIntegrity(ctx,world){
 const e=ctx.engine,stair=e.registry.acropolis.stair,surface=e.registry.acropolis.surface,eligible=[];
 // Native staircase plan, not an imaginary ramp.
 const tread=(p)=>{const s=stair.segs.find(s=>p.z>=s.z0&&p.z<=s.z1&&Math.abs(p.x-stair.x)<s.w/2-.38);if(!s)return null;const y=surface(p.z);return Number.isFinite(y)&&Math.abs(p.y-y)<1.1?{kind:'stairs',y}:null};
 world.hfRegionWalkway=tread;const floor=world.floorBelow.bind(world);
 world.floorBelow=(x,y,z,d=60)=>{const t=tread({x,y:y-.25,z});return t&&t.y<=y&&y-t.y<=d?t.y:floor(x,y,z,d)};
 for(const name of ['terrain','temple','acropolis','aqueducts','city','ruins','statues']){
  for(const root of e.moduleRoots[name]??[]){root.updateMatrixWorld(true);root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.isBatchedMesh||o.isSkinnedMesh||!o.geometry?.attributes?.position||o.material?.transparent||/water|mist|spray|glass|banner|leaf|ivy|glow|flame/i.test(o.name))return;
   const g=o.geometry;if(g.attributes.position.count>900000)return;if(!g.boundingBox)g.computeBoundingBox();
   const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld),c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3());if(!Number.isFinite(c.x))return;
   eligible.push(o.name);world.addLazy(c.x,c.z,Math.hypot(s.x,s.z)/2,()=>{const geo=new THREE.BufferGeometry();geo.setAttribute('position',g.attributes.position.clone());if(g.index)geo.setIndex(g.index.clone());geo.applyMatrix4(o.matrixWorld);return geo});
  })}
 }
 const trees=[];for(const v of e.registry.vegetation?.variants??[])for(const t of v.inst??[]){if(t.h>3)trees.push({x:t.x,z:t.z,y:t.y,height:t.h,radius:Math.max(.14,Math.min(1,t.h*.038))})}
 ctx.hfTrunks=trees;
 const cells=new Map(),done=new Set(),C=64;for(const t of trees){const k=Math.floor(t.x/C)+','+Math.floor(t.z/C);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(t)}
 function streamTrunks(x,z){const ix=Math.floor(x/C),iz=Math.floor(z/C);for(let a=ix-1;a<=ix+1;a++)for(let b=iz-1;b<=iz+1;b++){const k=a+','+b;if(done.has(k))continue;done.add(k);for(const t of cells.get(k)??[])world.addCapsule([t.x,t.y,t.z],[t.x,t.y+t.height*.7,t.z],t.radius)}}
 function probe(){const flights=stair.segs.filter(s=>s.kind==='flight'),samples=flights.map(s=>{const z=(s.z0+s.z1)/2,y=surface(z);return {z,y,detected:world.floorBelow(stair.x,y+.3,z,1)}});return {eligible:eligible.length,trees:trees.length,flights:flights.length,samples,modules:Object.keys(e.moduleRoots),water:e.registry.water?.falls?.length}}
 return {eligible:eligible.length,streamTrunks,probe};
}
