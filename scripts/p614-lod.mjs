import * as THREE from 'three';
// Render-only LOD. Collision closures retain the immutable original geometry.
// Build one simplification at a time in a worker, never in the animation loop.
export function installGeometryLOD(e,ctx){
 const records=[],cache=new Map(),byId=new Map(),pending=[],worker=new Worker(new URL('./hf-lod-worker.js',import.meta.url),{type:'module'}),box=new THREE.Box3(),frustum=new THREE.Frustum(),pv=new THREE.Matrix4();
 const counted=new Set(),allowed=new Set(['terrain','temple','acropolis','aqueducts','sets','statues','city','ruins','flora']);
 let active=null,serial=0,last=0,swaps=0,errors=0,enabled=true,report={},completed=0;
 function count(g){return Math.floor((g.index?.count??g.attributes.position?.count??0)/3)}
 for(const [module,roots] of Object.entries(e.moduleRoots))if(allowed.has(module))for(const root of roots)root.traverse(o=>{
  if(counted.has(o)||!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh||!o.geometry?.attributes?.position||Array.isArray(o.material)||o.material?.transparent||o.geometry.morphAttributes?.position?.length||o.geometry.groups.length>1)return;
  const g=o.geometry,n=count(g),p=g.attributes.position;if(p.isInterleavedBufferAttribute||p.itemSize!==3||p.count>1200000||n>1500000||n<350||n*(o.isInstancedMesh?o.count:1)<6000)return;
  if(g.drawRange.start!==0||Number.isFinite(g.drawRange.count))return;
  counted.add(o);o.updateWorldMatrix(true,false);if(o.isInstancedMesh){if(!o.boundingBox)o.computeBoundingBox();box.copy(o.boundingBox).applyMatrix4(o.matrixWorld)}else{if(!g.boundingBox)g.computeBoundingBox();box.copy(g.boundingBox).applyMatrix4(o.matrixWorld)}
  if(box.isEmpty()||!Number.isFinite(box.min.x))return;
  const bounds=box.clone(),size=bounds.getSize(new THREE.Vector3());
  let rec=cache.get(g);if(!rec){rec={id:++serial,g,module,state:'new',n,low:null,error:0};cache.set(g,rec);byId.set(rec.id,rec)}
  records.push({o,rec,bounds,extent:Math.max(size.x,size.y,size.z),originalCast:o.castShadow,module,n});
 });
 function request(rec){if(rec.state!=='new')return;rec.state='queued';pending.push(rec);pump()}
 function pump(){if(active||!pending.length)return;active=pending.shift();const rec=active,g=rec.g;rec.state='running';setTimeout(()=>{
  try{const pos=new Float32Array(g.attributes.position.array),ix=g.index?new Uint32Array(g.index.array):Uint32Array.from({length:g.attributes.position.count},(_,i)=>i);
   worker.postMessage({id:rec.id,pos:pos.buffer,ix:ix.buffer,ratio:rec.module==='terrain'?.18:.22,error:rec.module==='terrain'?.005:.015,terrain:rec.module==='terrain'},[pos.buffer,ix.buffer])
  }catch(e){rec.state='failed';errors++;active=null;pump()}
 },0)}
 worker.onmessage=({data:d})=>{
  const rec=byId.get(d.id);if(!rec)return;
  if(d.errorMessage){rec.state='failed';errors++}
  else{
   const ix=new Uint32Array(d.index);
   if(ix.length<rec.n*3*.95&&ix.length>=3){
    const g=new THREE.BufferGeometry();for(const [key,a] of Object.entries(rec.g.attributes))g.setAttribute(key,a);
    g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingBox=rec.g.boundingBox?.clone();g.boundingSphere=rec.g.boundingSphere?.clone();g.userData={...rec.g.userData};rec.low=g;rec.error=d.error;
   }
   rec.state='done';completed++;
  }
  active=null;pump();
 };
 worker.onerror=()=>{if(active)active.state='failed';active=null;errors++;for(const x of pending)x.state='failed';pending.length=0};
 const p=ctx.camera.position;
 function visible(o){for(let a=o;a;a=a.parent)if(!a.visible)return false;return true}
 function candidates(){
  ctx.camera.updateMatrixWorld(true);pv.multiplyMatrices(ctx.camera.projectionMatrix,ctx.camera.matrixWorldInverse);frustum.setFromProjectionMatrix(pv);
  const out=[];for(const a of records){if(!visible(a.o)||!frustum.intersectsBox(a.bounds))continue;const dist=a.bounds.distanceToPoint(p);const tris=a.n*(a.o.isInstancedMesh?a.o.count:1);
   // Preserve originals on the immediate playable surfaces and nearby landmarks.
   if(dist<(a.module==='flora'?10:28)&&a.module!=='terrain')continue;
   if(a.module==='terrain'&&dist<14&&a.extent<300)continue;
   out.push({a,dist,tris})}
  out.sort((x,y)=>y.tris-x.tris);return out
 }
 function apply(force=false){
  const now=performance.now();if(!force&&now-last<180)return;last=now;
  const c=candidates(),chosen=new Set(),stats={};let total=0,reduced=0;
  // Prioritize visible expensive meshes; do not simplify the entire world at startup.
  if(enabled)for(const {a,dist,tris} of c.slice(0,24)){
   if(a.rec.state==='new'&&pending.length<8)request(a.rec);
   if(!a.rec.low)continue;
   const err=a.rec.error*Math.max(1,a.extent),pixels=err*ctx.camera.aspect*innerHeight/Math.max(1,dist);
   if(dist>Math.max(28,a.extent*.35)||a.module==='terrain'&&dist>14&&pixels<5||a.module==='flora'&&dist>10)chosen.add(a)
  }
  for(const a of records){
   const g=chosen.has(a)?a.rec.low:a.rec.g;if(a.o.geometry!==g){a.o.geometry=g;swaps++}
   // Static shadows are useful close to the player; distant high-poly geometry still receives lighting.
   a.o.castShadow=a.originalCast&&(!enabled||a.bounds.distanceToPoint(p)<110);
  }
  for(const {a,tris} of c){const n=count(a.o.geometry)*(a.o.isInstancedMesh?a.o.count:1);total+=tris;reduced+=n;const m=stats[a.module]??={original:0,render:0,meshes:0};m.original+=tris;m.render+=n;m.meshes++}
  report={candidateTriangles:total,renderCandidateTriangles:reduced,modules:stats,activeLods:chosen.size,completed,queued:pending.length,swaps,errors,records:records.length};
 }
 function setEnabled(v){enabled=v;apply(true)}
 async function warm(){
  const c=candidates().slice(0,18),unique=[...new Set(c.map(x=>x.a.rec))];for(const r of unique)request(r);
  const end=performance.now()+150000;while(unique.some(x=>x.state==='queued'||x.state==='running')&&performance.now()<end)await new Promise(r=>setTimeout(r,40));
  apply(true);return {...report,warmRequested:unique.length};
 }
 return {apply,setEnabled,warm,stats:()=>({...report,completed,errors,queued:pending.length})};
}