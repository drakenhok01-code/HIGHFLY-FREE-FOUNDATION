import * as THREE from 'three';
export function installSpatial(e,ctx){
 const roots=e.moduleRoots,scene=e.scene,cam=e.camera,r=e.renderer;
 const frustum=new THREE.Frustum(),vp=new THREE.Matrix4(),v=new THREE.Vector3(),m=new THREE.Matrix4(),box=new THREE.Box3(),sphere=new THREE.Sphere(),color=new THREE.Color();
 const groups=[],inst=[],map=new WeakMap();let enabled=true,frame=0,last=0,triangles=0,mainStats={},shadowStats={},activeTiles=0,instanceCount=0;
 const all=new Set();
 for(const [name,rs] of Object.entries(roots))for(const root of rs)root.traverse(o=>{if(o.isMesh){map.set(o,name);all.add(o)}});
 // Partition exact triangle indices by centroid, keeping every vertex/attribute immutable.
 // The original object remains registered with the collision system, so movement is unchanged.
 for(const root of roots.terrain??[]){
  const list=[];root.traverse(o=>{if(o.isMesh&&o.geometry?.index?.count>150000&&o.name.startsWith('terrain:'))list.push(o)});
  for(const o of list){
   const g=o.geometry,p=g.attributes.position,ix=g.index.array;if(p.isInterleavedBufferAttribute||p.itemSize!==3||g.groups.length>1)continue;
   if(!g.boundingBox)g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3());
   const step=Math.max(64,Math.min(1024,Math.max(s.x,s.z)/4));const tiles=new Map(),arr=p.array;
   for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,k=Math.floor((arr[a]+arr[b]+arr[c])/3/step)+','+Math.floor((arr[a+2]+arr[b+2]+arr[c+2])/3/step);let t=tiles.get(k);if(!t){t={count:0,at:0};tiles.set(k,t)}t.count+=3}
   if(tiles.size<2||tiles.size>128)continue;
   for(const t of tiles.values()){t.ix=new Uint32Array(t.count);t.bounds=new THREE.Box3()}
   for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3,k=Math.floor((arr[a]+arr[b]+arr[c])/3/step)+','+Math.floor((arr[a+2]+arr[b+2]+arr[c+2])/3/step),t=tiles.get(k);for(let j=0;j<3;j++){const id=ix[i+j];t.ix[t.at++]=id;t.bounds.expandByPoint(v.fromBufferAttribute(p,id))}}
   const parent=o.parent,tileGroup=new THREE.Group();tileGroup.name=o.name+':sectors';tileGroup.position.copy(o.position);tileGroup.quaternion.copy(o.quaternion);tileGroup.scale.copy(o.scale);
   const meshes=[];for(const t of tiles.values()){const tg=new THREE.BufferGeometry();for(const [key,a] of Object.entries(g.attributes))tg.setAttribute(key,a);tg.setIndex(new THREE.BufferAttribute(t.ix,1));tg.boundingBox=t.bounds;tg.boundingSphere=t.bounds.getBoundingSphere(new THREE.Sphere());const tile=new THREE.Mesh(tg,o.material);tile.name=o.name+':cell';tile.castShadow=o.castShadow;tile.receiveShadow=o.receiveShadow;tile.userData={...o.userData};tile.customDepthMaterial=o.customDepthMaterial;tileGroup.add(tile);map.set(tile,'terrain');all.add(tile);meshes.push(tile)}
   parent.add(tileGroup);tileGroup.updateMatrixWorld(true);groups.push({o,tileGroup,meshes,visible:o.visible});o.visible=false;
  }
 }
 // Static instance culling for architectural/statue/ruin/sets batches. Never alter tree LOD pages,
 // animated water, or flora's existing dynamic batches.
 for(const o of all){const module=map.get(o);if(!['temple','acropolis','aqueducts','sets','statues','city','ruins'].includes(module)||!o.isInstancedMesh||o.count<4||o.material?.transparent||o.isBatchedMesh||!o.geometry?.attributes.position)continue;
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const bs=o.geometry.boundingSphere;if(!bs||!Number.isFinite(bs.radius))continue;
  o.updateWorldMatrix(true,false);const matrices=o.instanceMatrix.array.slice(0,o.count*16),colors=o.instanceColor?.array.slice(0,o.count*3),bounds=[];
  for(let i=0;i<o.count;i++){m.fromArray(matrices,i*16);m.premultiply(o.matrixWorld);bounds.push(bs.clone().applyMatrix4(m))}
  inst.push({o,matrices,colors,bounds,count:o.count,cast:o.castShadow,visible:o.visible});
 }
 // The actual scene draw callback records submitted geometry by native module, rather than
 // estimating from invisible objects. Shadow draws are kept separate.
 let measuring=false;
 const hook=o=>{
  const module=map.get(o)??'other',prev=o.onBeforeRender,ps=o.onBeforeShadow;
  const add=(target,g,material,group)=>{const idx=g.index?.count??g.attributes.position?.count??0,range=g.drawRange??{start:0,count:Infinity};let n=Math.min(idx-range.start,range.count);if(group)n=Math.min(n,group.count);if(!Number.isFinite(n)||n<0)return;const t=target[module]??={draws:0,triangles:0};t.draws++;t.triangles+=Math.floor(n/3)*(o.isInstancedMesh?o.count:1)};
  o.onBeforeRender=function(renderer,sc,camera,geometry,material,group){if(measuring&&sc===scene)add(mainStats,geometry,material,group);return prev?.apply(this,arguments)};
  o.onBeforeShadow=function(renderer,object,camera,shadowCamera,geometry,depthMaterial,group){if(measuring)add(shadowStats,geometry,depthMaterial,group);return ps?.apply(this,arguments)};
 };
 for(const o of all)hook(o);
 function before(force=false){
  const now=performance.now();if(!force&&now-last<80)return;last=now;cam.updateMatrixWorld(true);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);activeTiles=0;instanceCount=0;
  for(const g of groups){g.o.visible=!enabled&&g.visible;g.tileGroup.visible=enabled&&g.visible;for(const t of g.meshes){if(!t.geometry.boundingBox)continue;box.copy(t.geometry.boundingBox).applyMatrix4(t.matrixWorld);if(enabled&&frustum.intersectsBox(box))activeTiles++;t.castShadow=g.o.castShadow&&box.distanceToPoint(cam.position)<100}}
  for(const a of inst){const o=a.o;let n=0;for(let i=0;i<a.count;i++){sphere.copy(a.bounds[i]);sphere.radius+=Math.min(12,sphere.radius*.4+2);const keep=!enabled||frustum.intersectsSphere(sphere)||sphere.center.distanceTo(cam.position)-sphere.radius<35;if(!keep)continue;o.instanceMatrix.array.set(a.matrices.subarray(i*16,i*16+16),n*16);if(a.colors)o.instanceColor.array.set(a.colors.subarray(i*3,i*3+3),n*3);n++}
   o.count=n;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;instanceCount+=n;
   // Keep full original conservative bounding sphere; culling is on the instance array.
  }
 }
 function setEnabled(v){enabled=v;before(true)}
 function begin(){mainStats={};shadowStats={};measuring=true}
 function end(){measuring=false}
 return {before,setEnabled,begin,end,stats:()=>({enabled,terrainGroups:groups.length,terrainTiles:groups.reduce((s,g)=>s+g.meshes.length,0),activeTiles,instanceBatches:inst.length,instances:instanceCount,originalInstances:inst.reduce((s,a)=>s+a.count,0),main:mainStats,shadows:shadowStats})};
}
