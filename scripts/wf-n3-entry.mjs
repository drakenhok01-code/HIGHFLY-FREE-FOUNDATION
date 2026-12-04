import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshBVH,acceleratedRaycast} from 'three-mesh-bvh';
// R01 visual integration candidate: native scene and player, exact source geometry and transforms.
// Godot scripts are not executed. Materials are ported to PBR; source shaders retained separately.
const base=new URL('./mvk-r02/',import.meta.url),url=p=>new URL(p,base).href;
const json=async p=>{const r=await fetch(url(p));if(!r.ok)throw Error(p+' '+r.status);return r.json()};
const loader=new GLTFLoader(),tx=new T.TextureLoader(),models=new Map(),textures=new Map(),mats=new Map();
const vec=(...p)=>new T.Vector3(...p);
// Explicit native HDR daylight, independent of the Three scene's automatic lighting.
const lightDay={value:1},lightDir={value:new T.Vector3(.4,.8,.3).normalize()},insideLight={value:0};
const visual={trees:0,shrubs:0,billboards:0,grassCells:0,seamTriangles:0,seamMaxGap:0,mergedBatches:0,mergedInstances:0,landmarks:{}};
const rect={left:-1.5,right:217.5,back:-169.5,front:1.5};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const msg=document.createElement('div');msg.id='hf-wf-status';msg.style.cssText='position:fixed;left:50%;top:15%;transform:translateX(-50%);z-index:100099;max-width:75vw;background:#161629eb;color:#ffe2a5;padding:9px 16px;border:1px solid #b39a65;border-radius:8px;font:12px system-ui;pointer-events:none';msg.hidden=true;document.body.append(msg);
function status(s){msg.hidden=!s;msg.textContent=s}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitGame(){for(let i=0;i<9000;i++){const g=window.__game;if(g?.terrain?.heightAt&&g?.arch?.group&&g?.pipe?.scene&&window.__highflyRpg)return g;await sleep(100)}throw Error('Unsung no disponible')}
async function pool(items,n,fn){let i=0;await Promise.all(Array.from({length:Math.min(n,items.length)},async()=>{for(;;){let j=i++;if(j>=items.length)return;await fn(items[j],j)}}))}
function texture(path,srgb,repeat=true){if(!path)return Promise.resolve(null);const key=path+'|'+srgb+'|'+repeat;if(!textures.has(key))textures.set(key,tx.loadAsync(url(path)).then(t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.flipY=false;t.wrapS=t.wrapT=repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=2;return t}));return textures.get(key)}
let cat;
async function material(name,hasColor,projected=false){
 const key=name+'|'+hasColor+'|'+projected;
 if(mats.has(key))return mats.get(key);
 const promise=(async()=>{
  const def=cat.materials[name];if(!def)throw Error('Material no registrado '+name);
  const p=def.params,sh=def.shader??'',terrain=def.kind==='kitterrain';
  const mapPath=p.albedo_map??p.cobble_map??p.stone_map??p.grass_map;
  const [map,rough,normal,emission]=await Promise.all([texture(mapPath,true),texture(p.use_rough_map?p.rough_map:null,false),texture(p.use_normal_map?p.normal_map:null,false),texture(p.emission_map,true)]);
  const c=p.base_color??[1,1,1,1],isWater=name==='M_VKT_Water',glass=/Glass|Blend/.test(sh);
  const m=new T.MeshStandardMaterial({name,color:isWater?new T.Color(.065,.25,.32):new T.Color(c[0],c[1],c[2]),map,roughnessMap:rough,normalMap:normal,normalScale:new T.Vector2(p.normal_strength??1,p.normal_strength??1),roughness:p.roughness??p.rough??.8,metalness:p.metallic??0,vertexColors:hasColor&&(terrain?false:p.use_vertex_color!==false),side:/TwoSided|Terrain/.test(sh)?T.DoubleSide:T.FrontSide,transparent:glass,opacity:isWater?1:(c[3]??1),depthWrite:!glass,alphaTest:/Clip|Hash/.test(sh)?(p.alpha_cut??.5):0});
  // Source water remains an opaque depth-writing surface in the native HDR pass.
  // Avoid native sky overwriting a transparent depthless river (reversed depth).
  if(isWater){m.roughness=.28;m.metalness=.05;}
  if(p.emission_color){m.emissive.setRGB(...p.emission_color.slice(0,3));m.emissiveIntensity=p.emission_strength??1;m.emissiveMap=emission}
  // Preserve original control texture channels and the diffuse projection of the source terrain.
  // This is an adapted material, not a claim of exact Godot triplanar/bump equivalence.
  if(terrain&&!isWater&&map){
   const ground=!!p.ctl_map, [ctl,grass,dirt,cobble,sand,cliff]=ground?await Promise.all([texture(p.ctl_map,false,false),texture(p.grass_map,true),texture(p.dirt_map,true),texture(p.cobble_map,true),texture(p.sand_map,true),texture(p.cliff_map,true)]):[];
   m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 mvkLocal;\n'+s.vertexShader;
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mvkLocal=position;\n #ifdef USE_INSTANCING\n mvkLocal=(instanceMatrix*vec4(position,1.0)).xyz;\n #endif');
    s.fragmentShader='varying vec3 mvkLocal;\n'+s.fragmentShader;
    if(ground){Object.assign(s.uniforms,{mvkCtl:{value:ctl},mvkGrass:{value:grass},mvkDirt:{value:dirt},mvkCobble:{value:cobble},mvkSand:{value:sand},mvkCliff:{value:cliff},mvkScale:{value:new T.Vector2(...p.ctl_scale)}});
     s.fragmentShader='uniform sampler2D mvkCtl,mvkGrass,mvkDirt,mvkCobble,mvkSand,mvkCliff; uniform vec2 mvkScale;\n'+s.fragmentShader;
     s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', 'vec2 uv=vec2(mvkLocal.x,-mvkLocal.z); vec4 ctl=texture2D(mvkCtl,vec2(uv.x*mvkScale.x,1.0-uv.y*mvkScale.y)); vec2 tile=uv*0.25; vec3 a=texture2D(mvkGrass,tile).rgb; a=mix(a,texture2D(mvkDirt,tile).rgb,ctl.r);a=mix(a,texture2D(mvkCobble,tile).rgb,ctl.g);a=mix(a,texture2D(mvkSand,tile).rgb,ctl.b);a=mix(a,texture2D(mvkCliff,tile).rgb,ctl.a);diffuseColor.rgb*=a;');
    }else{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor*=texture2D(map,vec2(mvkLocal.x,mvkLocal.z)*'+Number(p.proj_scale??.25).toFixed(6)+');')}
   };
   m.customProgramCacheKey=()=>key;
  }
  const originalCompile=m.onBeforeCompile;
  m.onBeforeCompile=function(shader,renderer){
   originalCompile.call(this,shader,renderer);
   Object.assign(shader.uniforms,{hfDay:lightDay,hfSunDir:lightDir,hfInterior:insideLight});
   shader.fragmentShader='uniform float hfDay; uniform vec3 hfSunDir; uniform float hfInterior;\n'+shader.fragmentShader;
   // Native exposure=.29: retain albedo/vertex color/normal response in HDR radiance.
   // Ensure a diffuse daylight floor even when Three lights are absent/stale.
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 hfL=normalize((viewMatrix*vec4(hfSunDir,0.0)).xyz);
     float hfLambert=max(dot(normal,hfL),0.0);
     float hfAmbient=mix(0.32+hfDay*1.65,1.30,hfInterior);
     float hfDirect=mix(hfDay*(0.85+1.9*hfLambert),0.5+0.7*hfLambert,hfInterior);
     vec3 hfDiffuse=diffuseColor.rgb*(hfAmbient+hfDirect);
     outgoingLight=max(outgoingLight,hfDiffuse+totalEmissiveRadiance);
     #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=> 'mvk-r03:'+key;
  return m
 })();mats.set(key,promise);return promise
}
async function model(id){
 if(!models.has(id))models.set(id,(async()=>{const spec=cat.pieces[id];if(!spec)throw Error('Unknown piece '+id);const gltf=await loader.loadAsync(url(spec.asset));gltf.scene.updateMatrixWorld(true);const meshes=[];gltf.scene.traverse(o=>{if(o.isMesh){if(Array.isArray(o.material))throw Error('Unexpected multi-material '+id);const n=o.material.name;const surface=spec.glb_materials.indexOf(n);if(surface<0)throw Error('GLB surface not declared: '+id+' / '+n);meshes.push({geo:o.geometry,matrix:o.matrixWorld.clone(),name:n,surface})}});if(!meshes.length)throw Error('GLB without meshes '+id);return meshes})());
 return models.get(id)
}
function placementMatrix(row){return new T.Matrix4().fromArray(row.matrix)}
function actualMaterial(row,m){
 const spec=cat.pieces[row.piece],canonical=spec.surfaces[m.surface];
 // gdx_export.py already translates Blender slot -> Godot surface in row.mat.
 // glb_materials retains aliases for identification only, never as library names.
 const name=row.mat?.[String(m.surface)]??canonical;
 if(!cat.materials[name])throw Error('Unresolved source surface '+row.piece+' / '+m.surface+' / '+m.name+' -> '+name);
 return name
}
const isTerrain=r=>r.coll==='VK_ValleyTerrain',groundRow=r=>/^U_VKV_Chunk_/.test(r.piece);
function landmarkAudit(layout){
 const count=Object.create(null);for(const r of layout.placements)count[r.piece]=(count[r.piece]??0)+1;
 const keys=['SM_VK_TownWall_Straight','SM_VK_TownWall_Tower_Round','SM_VK_TownWall_Corner_Out','SM_VK_Gatehouse_Block','SM_VK_TownWall_Postern','SM_VK_WaterWheel','SM_VK_Mill_WheelPier','SM_VK_Windmill','SM_VK_Windmill_Sails'];
 return Object.fromEntries(keys.map(k=>[k,count[k]??0]))
}
// Native forest has both near/mid chunks and static distant impostor buffers.
// Mask only the footprint and margin; do not regenerate the native world.
function clearNativeFlora(g,site){
 const within=(x,z,m=4)=>x>=site.x+rect.left-m&&x<=site.x+rect.right+m&&z>=site.z+rect.back-m&&z<=site.z+rect.front+m;
 const forest=window.__forest??g.forest;
 if(forest?.trees&&forest.chunks){
  const old=forest.trees.length;
  forest.trees=forest.trees.filter(t=>!within(t.x,t.z,5));visual.trees=old-forest.trees.length;
  for(const chunk of forest.chunks.values())chunk.list=chunk.list.filter(t=>!within(t.x,t.z,5));
  if(forest.shrubCells)for(const [k,list] of forest.shrubCells){const kept=list.filter(t=>!within(t.x,t.z,3));visual.shrubs+=list.length-kept.length;forest.shrubCells.set(k,kept)}
  for(const mesh of forest.group?.children??[]){
   if(mesh.material!==forest.impMaterial)continue;const attr=mesh.geometry?.getAttribute('iTree');if(!attr)continue;
   let n=0;for(let i=0;i<attr.count;i++){const o=i*4;if(within(attr.array[o],attr.array[o+2],5)){attr.array[o+1]=-2000;attr.array[o+3]=.001;n++}}
   if(n){attr.needsUpdate=true;visual.billboards+=n}
  }
  forest._listPos=null;
 }
 // Ground-cover meshes are recycled by the native update; wrap just their material
 // shader in a world-position mask, or hide cells inside the footprint after update.
 const candidates=new Set();
 for(const v of Object.values(g))if(v&&Array.isArray(v.cells)&&v.grassMat&&v.flowerMat)candidates.add(v);
 for(const v of Object.values(window))if(v&&Array.isArray(v.cells)&&v.grassMat&&v.flowerMat)candidates.add(v);
 for(const cover of candidates){
  const mask=()=>{let n=0;for(const cell of cover.cells){const m=cell.mesh;if(m.visible&&within(m.position.x+cell.size/2,m.position.z+cell.size/2,cell.size*.5)){m.visible=false;n++}}visual.grassCells=n};
  const update=cover.update.bind(cover);cover.update=(...args)=>{update(...args);mask()};g.pipe.onBeforeScene.push(mask);
 }
 // Trunk colliders at this site lie outside native trunk registration radius.
 // If an alternate site overlaps a capsule, remove only those whose midpoint lies inside.
 if(Array.isArray(g.world.capsules)){const keep=g.world.capsules.filter(c=>{const a=c.a,b=c.b;if(!a||!b)return true;const x=((a.x??a[0])+(b.x??b[0]))*.5,z=((a.z??a[2])+(b.z??b[2]))*.5;return !within(x,z,3)});visual.removedCapsules=g.world.capsules.length-keep.length;g.world.capsules.splice(0,g.world.capsules.length,...keep)}
}
async function buildSeam(g,site,probe){
 // Preserve original valley geometry. Join its edge with the existing relief
 // using 24-32m graded ring, matching original boundary elevations and native land.
 const root=new T.Group();root.name='HF_MVK_R03_TERRAIN_TRANSITION';
 const L=rect.left,R=rect.right,B=rect.back,F=rect.front;
 const points=[];for(let i=0;i<110;i++)points.push([L+(R-L)*i/110,F]);
 for(let i=0;i<86;i++)points.push([R,F+(B-F)*i/86]);
 for(let i=0;i<110;i++)points.push([R+(L-R)*i/110,B]);
 for(let i=0;i<86;i++)points.push([L,B+(F-B)*i/86]);
 const pos=[],uv=[],idx=[],rings=8,width=28;
 const native=g.terrain.heightAt.bind(g.terrain);
 for(let ring=0;ring<=rings;ring++){
  const t=ring/rings,dist=width*t;
  for(const [x,z] of points){
   const dx=x<=L+.001?-1:x>=R-.001?1:0,dz=z<=B+.001?-1:z>=F-.001?1:0;
   const bx=clamp(x,L+.12,R-.12),bz=clamp(z,B+.12,F-.12);
   const original=probe.h(bx,bz)??probe.h(clamp(x,0,216),clamp(z,-168,0))??0;
   const wx=site.x+x+dx*dist,wz=site.z+z+dz*dist;
   const edge=site.y+original-.055,ground=native(wx,wz);
   // inner edge exactly joins source. The final ring sinks gently under native land.
   const y=(1-smooth(t))*edge+smooth(t)*(ground-.13);
   pos.push(wx,y,wz);uv.push(wx*.16,wz*.16);
   if(ring===rings)visual.seamMaxGap=Math.max(visual.seamMaxGap,Math.abs(y-ground))
  }
 }
 const n=points.length;for(let j=0;j<rings;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=j*n+i,b=j*n+k,c=(j+1)*n+i,d=(j+1)*n+k;idx.push(a,c,b,b,c,d)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mat=new T.MeshStandardMaterial({color:new T.Color(.30,.40,.17),map:await texture('kit/textures/T_VK_Grass_BC.png',true),roughness:1,side:T.DoubleSide});
 mat.onBeforeCompile=shader=>{Object.assign(shader.uniforms,{hfDay:lightDay});shader.fragmentShader='uniform float hfDay;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=max(outgoingLight,diffuseColor.rgb*(0.45+hfDay*3.3));\n#include <opaque_fragment>')};
 mat.customProgramCacheKey=()=> 'mvk-r03-seam';
 const mesh=new T.Mesh(geo,mat);root.add(mesh);root.updateMatrixWorld(true);g.pipe.scene.add(root);
 const collision=addCollision(g,posGeometry(geo,new T.Matrix4()));visual.seamTriangles=idx.length/3;return {root,collision};
}
// Keep every original placement, combine small static pieces sharing a material
// into one vertex buffer per sector. Large/repeated geometry stays instanced.
function bakeSmallBatches(sec){
 const groups=new Map();
 for(const [key,b] of sec.batches){
  const count=b.geo.attributes.position.count*b.instances.length;
  if(b.mat.transparent||count>14000||b.instances.length>5||b.mat.name.startsWith('M_VKT_')||b.mat.name==='M_VK_TerrainTown')continue;
  const attrs=Object.keys(b.geo.attributes).sort().join(',');
  const groupKey=b.mat.uuid+'|'+attrs;
  if(!groups.has(groupKey))groups.set(groupKey,[]);
  groups.get(groupKey).push([key,b]);
 }
 for(const list of groups.values()){
  if(list.length<3)continue;let pack=[],verts=0;
  const flush=()=>{
   if(pack.length<3){pack=[];verts=0;return}
   const geos=[];try{
    for(const [k,b] of pack)for(const row of b.instances){const q=b.geo.index?b.geo.toNonIndexed():b.geo.clone();q.applyMatrix4(row.matrix);geos.push(q)}
    const merged=mergeGeometries(geos,false);if(!merged)return;
    merged.computeBoundingSphere();
    const mesh=new T.Mesh(merged,pack[0][1].mat);mesh.userData.mvkMerged=true;mesh.userData.originalNames=pack.flatMap(x=>x[1].instances.map(r=>r.name));sec.group.add(mesh);
    visual.mergedBatches+=pack.length-1;visual.mergedInstances+=mesh.userData.originalNames.length;
    for(const [key] of pack)sec.batches.delete(key);
   }finally{for(const g of geos)g.dispose();pack=[];verts=0}
  };
  for(const row of list){const b=row[1],n=(b.geo.index?.count??b.geo.attributes.position.count)*b.instances.length;if(verts+n>40000)flush();pack.push(row);verts+=n}flush()
 }
}
const staticSolid=r=>{const p=cat.pieces[r.piece];if(p.ground)return true;if(p.boxes.length)return true;return !/Water|Weed|Flower|Grass|Banner|Cloth|Deco|FX_|Leaf|Bush|Lantern|Smoke|Rope|Herb|Food|Bottle|Book|Tree/i.test(r.piece)&&!/VKI_/.test(r.piece)};
function posGeometry(geo,matrix){const q=geo.index?geo.toNonIndexed():geo.clone();for(const k of Object.keys(q.attributes))if(k!=='position')q.deleteAttribute(k);q.applyMatrix4(matrix);return q}
function addCollision(g,geo){const before=g.world.solids.length;g.world.addGeometry(geo);const ref=g.world.solids[before];if(!ref)throw Error('Native collision registration failed');return ref}
function dropCollision(g,ref){const i=g.world.solids.indexOf(ref);if(i>=0){g.world.solids.splice(i,1);ref.bvh.geometry.dispose()}}
async function terrainProbe(rows){
 const group=new T.Group();for(const r of rows.filter(groundRow)){for(const m of await model(r.piece)){const mesh=new T.Mesh(m.geo,new T.MeshBasicMaterial({side:T.DoubleSide}));if(!m.geo.boundsTree)m.geo.boundsTree=new MeshBVH(m.geo);mesh.raycast=acceleratedRaycast;mesh.matrixAutoUpdate=false;mesh.matrix.multiplyMatrices(placementMatrix(r),m.matrix);group.add(mesh)}}group.updateMatrixWorld(true);
 const ray=new T.Raycaster();ray.firstHitOnly=true;
 const h=(x,z)=>{ray.set(vec(x,80,z),vec(0,-1,0));return ray.intersectObjects(group.children,false)[0]?.point.y??null};
 const samples=[];for(let x=0;x<=216;x+=12)for(let z=-168;z<=0;z+=12){const y=h(x,z);if(y!==null)samples.push([x,y,z])}
 for(const o of group.children)o.material.dispose();
 if(samples.length<150)throw Error('Original terrain probes insufficient '+samples.length);return {samples,h}
}
function chooseSite(g,samples){
 const trees=Array.isArray(window.__forest?.trees)?window.__forest.trees:[],native=g.arch.group.children.map(m=>m.geometry?.boundingBox).filter(Boolean);let best=null,tested=0;
 for(let cx=700;cx<=2050;cx+=28)for(let cz=-1250;cz<=-400;cz+=28){
  const x=cx-108,z=cz+84;tested++;
  if(native.some(b=>x-8<b.max.x&&x+224>b.min.x&&z-176<b.max.z&&z+8>b.min.z))continue;
  let lo=Infinity,hi=-Infinity,min=Infinity,max=-Infinity;for(const [sx,sy,sz] of samples){let h=g.terrain.heightAt(x+sx,z+sz);lo=Math.min(lo,h);hi=Math.max(hi,h);min=Math.min(min,h-sy);max=Math.max(max,h-sy)}
  if(!Number.isFinite(hi)||lo<1.5||hi-lo>30)continue;
  const treeCount=trees.filter(t=>t.x>x-5&&t.x<x+221&&t.z>z-173&&t.z<z+5).length,spread=max-min,score=spread*8+treeCount*1.4+Math.hypot(cx-1000,cz+700)*.006;
  if(!best||score<best.score)best={x,y:max+.25,z,score,treeCount,relief:hi-lo,fitSpread:spread,center:[cx,cz]}
 }
 if(!best||best.fitSpread>24)throw Error('No safe candidate for unscaled village '+JSON.stringify(best));
 return {...best,tested,samples:samples.length}
}
async function buildLevel(g,layout,offset){
 const root=new T.Group();root.name='HF_MVK_R02_'+layout.name;root.position.set(...offset);
 const sectors=new Map(),collisions=[],manifest=layout.placements;
 let loaded=0;
 // Load every distinct original model used by this level, bounded parallelism.
 const ids=[...new Set(manifest.map(r=>r.piece))];
 await pool(ids,5,async id=>{await model(id);loaded++;if(loaded%12===0)status('Importando '+layout.name+' · '+loaded+'/'+ids.length+' modelos')});
 for(const row of manifest){const [x,y,z]=row.origin,key=isTerrain(row)?'terrain':Math.floor(x/24)+','+Math.floor(z/24);if(!sectors.has(key))sectors.set(key,{group:new T.Group(),rows:[],batches:new Map(),collision:null,built:false});sectors.get(key).rows.push(row)}
 for(const [key,sec] of sectors){sec.group.name='Sector '+key;root.add(sec.group);for(const row of sec.rows){const pm=placementMatrix(row);for(const m of await model(row.piece)){const mn=actualMaterial(row,m),id=row.piece+'|'+m.surface+'|'+m.geo.uuid+'|'+mn;
   if(!sec.batches.has(id))sec.batches.set(id,{geo:m.geo,mat:await material(mn,!!m.geo.attributes.color,isTerrain(row)),instances:[]});
   sec.batches.get(id).instances.push({name:row.name,matrix:new T.Matrix4().multiplyMatrices(pm,m.matrix)});
  }}
  if(key!=='terrain')bakeSmallBatches(sec);
  for(const b of sec.batches.values()){const im=new T.InstancedMesh(b.geo,b.mat,b.instances.length);for(let i=0;i<b.instances.length;i++)im.setMatrixAt(i,b.instances[i].matrix);im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.frustumCulled=true;im.userData.originalNames=b.instances.map(x=>x.name);sec.group.add(im)}
  if(key==='terrain')sec.center=[108,-84];else{const [x,z]=key.split(',').map(Number);sec.center=[x*24+12,z*24+12]}
  // Yield between sectors so the native rendering/input loop can continue.
  await sleep(0);
 }
 root.updateMatrixWorld(true);g.pipe.scene.add(root);
 async function activate(sec){
  if(sec.built)return;sec.built=true;
  const arr=[],trans=new T.Matrix4().makeTranslation(...offset);
  try{for(const r of sec.rows){if(!staticSolid(r))continue;const pm=new T.Matrix4().multiplyMatrices(trans,placementMatrix(r)),p=cat.pieces[r.piece];
    if(p.boxes.length){for(const [x,y,z,w,h,d] of p.boxes){if(w<=0||h<=0||d<=0)continue;const q=new T.BoxGeometry(w,h,d);q.translate(x,y,z);arr.push(posGeometry(q,pm));q.dispose()}}
    else for(const m of await model(r.piece))arr.push(posGeometry(m.geo,new T.Matrix4().multiplyMatrices(pm,m.matrix)));
   }
   if(arr.length){const merged=mergeGeometries(arr,false);if(!merged)throw Error('Sector collision merge failed');sec.collision=addCollision(g,merged);collisions.push(sec.collision)}
  }catch(e){sec.built=false;throw e}finally{for(const q of arr)q.dispose()}
 }
 function deactivate(sec){if(sec.collision){dropCollision(g,sec.collision);const i=collisions.indexOf(sec.collision);if(i>=0)collisions.splice(i,1);sec.collision=null}sec.built=false}
 async function ensureAt(x,z,all=false){const pending=[...sectors.values()].filter(s=>all||s.rows.some(isTerrain)||Math.hypot(x-offset[0]-s.center[0],z-offset[2]-s.center[1])<52);for(const sec of pending){await activate(sec);await sleep(0)}}
 let last=0,busy=false;
 const update=()=>{const p=g.player.pos,t=performance.now();if(t-last<280||busy||!root.visible)return;last=t;busy=true;(async()=>{for(const [k,s] of sectors){const d=Math.hypot(p.x-offset[0]-s.center[0],p.z-offset[2]-s.center[1]);s.group.visible=k==='terrain'||d<(p.y-offset[1]>25?205:112);if(k!=='terrain'&&d>90&&s.built)deactivate(s)}await ensureAt(p.x,p.z)})().catch(e=>console.error('MVK sector',e)).finally(()=>busy=false)};
 function release(){for(const s of sectors.values())deactivate(s);root.removeFromParent();root.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.userData?.mvkMerged)o.geometry.dispose()});}
 return {root,sectors,ensureAt,update,release,offset,layout,placements:manifest.length,models:ids.length}
}
function warp(g,x,y,z,yaw=0){const p=g.player;p.pos.set(x,y,z);p.vel.set(0,0,0);p.yaw=yaw;p.viewY=p._viewY1=p.pos.y;p.fallStart=y;p.airTime=0;p.speed=0;p.coyote=p.jumpBuffer=p.dodgeBuffer=0;p.grounded=false;p.lastSafe.copy(p.pos);p.setState('move');g.rig.snap(p)}

const STORE='hf-wf-n3-plan-v1',assets=new Map(),loaded=new Map(),glbs=new Map(),MAX=240;
const clone=v=>JSON.parse(JSON.stringify(v)),num=(n,lo,hi)=>typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi;
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.88,emissive:color,emissiveIntensity:1.1});
const stone=mat(0x97856a),wood=mat(0x573e2b),roof=mat(0x5e3d43),dirt=mat(0x8b6947),paving=mat(0x8e8980),doorMat=mat(0x6d4829);
function box(q,x,y,z,w,h,d,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);q.add(o);return o}
function shell(kind){
 const q=new T.Group();
 if(kind==='wall'){box(q,0,2,0,8,4,1.2,stone);for(let i=-3;i<=3;i+=1.5)box(q,i,4.4,0,.8,.8,1.4,stone);return q}
 box(q,0,2.3,0,9,4.6,7,stone);for(const sign of [-1,1]){const o=box(q,sign*2.3,5.25,0,5.4,.25,8,roof);o.rotation.z=-sign*.42}
 for(const x of [-4.4,4.4])box(q,x,2.3,3.55,.25,4.6,.2,wood);
 box(q,0,1.2,3.58,1.7,2.4,.16,doorMat);box(q,0,2.5,3.65,2.05,.2,.3,wood);for(const x of [-2.6,2.6])box(q,x,2.4,3.58,1,.95,.12,wood);return q
}
function room(){
 const q=new T.Group();box(q,0,.13,0,9,.26,7,stone);
 box(q,-4.4,2.15,0,.2,4,7,stone);box(q,4.4,2.15,0,.2,4,7,stone);box(q,0,2.15,-3.4,9,4,.2,stone);box(q,0,2.15,3.4,9,4,.2,stone);
 box(q,0,1.2,3.26,1.7,2.4,.12,doorMat);box(q,0,4.2,0,9,.2,7,wood);
 box(q,-2.5,.8,-1.6,2.5,.18,1.3,wood);for(const x of [-3.5,-1.5])for(const z of [-2.1,-1.1])box(q,x,.4,z,.15,.8,.15,wood);
 box(q,2.8,.45,-2.2,2.5,.9,1,wood);box(q,2.8,2,-3.0,2.5,3,.35,wood);return q
}
function road(g,o){
 const q=new T.Group(),v=[],idx=[];let k=0;
 for(let i=1;i<o.points.length;i++){const [ax,az]=o.points[i-1],[bx,bz]=o.points[i],len=Math.hypot(bx-ax,bz-az);if(len<.1)continue;const n=Math.ceil(len/1.5);
 for(let j=0;j<=n;j++){const t=j/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;
 for(const sign of [-1,1]){const X=x-sign*(bz-az)/len*o.width/2,Z=z+sign*(bx-ax)/len*o.width/2;v.push(X,g.terrain.heightAt(X,Z)+.12,Z)}
 if(j)idx.push(k-2,k,k-1,k,k+1,k-1);k+=2}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();const m=(o.asset==='road:dirt'?dirt:paving).clone();m.side=T.DoubleSide;q.add(new T.Mesh(geo,m));return q
}
function collision(g,q,enabled=true,limit=90000){
 if(!enabled)return null;const geos=[];let n=0,over=false;q.updateMatrixWorld(true);
 try{q.traverse(m=>{if(!m.isMesh||over)return;const tris=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;if(n+tris>limit){over=true;return}n+=tris;geos.push(posGeometry(m.geometry,m.matrixWorld))});
 if(over||!geos.length)return null;return addCollision(g,mergeGeometries(geos,false))
 }finally{geos.forEach(g=>g.dispose())}
}
function disposeGroup(q,own=false){q.removeFromParent();if(own)q.traverse(m=>{if(m.isMesh)m.geometry.dispose()})}
function validate(p){
 if(p?.schema!==1||p.world!=='unsung-vale'||!Array.isArray(p.objects)||p.objects.length>MAX)throw Error('Plano incompatible');
 const ids=new Set();
 return {schema:1,world:'unsung-vale',objects:p.objects.map(o=>{
 if(typeof o.id!=='string'||o.id.length>100||!o.id||ids.has(o.id)||!assets.has(o.asset))throw Error('ID/recurso inválido '+o.asset);ids.add(o.id);
 if(o.asset.startsWith('road:')){if(!num(o.width,1,24)||!Array.isArray(o.points)||o.points.length<2||o.points.length>64||o.points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(v=>num(v,-4500,4500))))throw Error('Camino inválido');return {id:o.id,asset:o.asset,width:o.width,points:clone(o.points)}}
 if(!num(o.x,-4500,4500)||!num(o.z,-4500,4500)||!num(o.y,-25,100)||!num(o.scale,.1,5)||!num(o.rot,-3600,3600)||!num(o.doorX,-150,150)||!num(o.doorZ,-150,150))throw Error('Transformación inválida');
 const interior=String(o.interior??'');if(interior&&interior!=='pilot'&&!(interior in cat.world&&interior!=='VK_ValleyTown'))throw Error('Interior desconocido');
 return {id:o.id,asset:o.asset,x:o.x,z:o.z,y:o.y,scale:o.scale,rot:o.rot,interior,doorX:o.doorX,doorZ:o.doorZ,solid:o.solid!==false}
 })}
}
async function geometryFor(a){
 if(a.kind==='pilot'||a.kind==='wall')return shell(a.kind);
 if(a.kind==='mvk'){const q=new T.Group();for(const m of await model(a.piece)){const o=new T.Mesh(m.geo,await material(actualMaterial({piece:a.piece},m),!!m.geo.attributes.color));o.matrixAutoUpdate=false;o.matrix.copy(m.matrix);q.add(o)}return q}
 if(!glbs.has(a.id))glbs.set(a.id,loader.loadAsync(new URL(a.path,import.meta.url).href).then(v=>{v.scene.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.isMeshStandardMaterial){m.emissive.copy(m.color);m.emissiveIntensity=.8;if(m.map)m.emissiveMap=m.map}});return v.scene}));
 return (await glbs.get(a.id)).clone(true)
}
async function boot(){
 const g=await waitGame();cat=await json('catalog.json');
 const cc=await fetch(new URL('./world-forge-n3/catalog.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Catálogo Cathedral '+r.status);return r.json()});
 for(const a of [{id:'n3:pilot',label:'Casa piloto · exterior e interior separado',kind:'pilot',category:'HIGHFLY piloto'},{id:'n3:wall',label:'Muralla modular · 8 m',kind:'wall',category:'Estructuras'},{id:'road:stone',label:'Camino de piedra',kind:'road',category:'Caminos'},{id:'road:dirt',label:'Camino rural',kind:'road',category:'Caminos'},...cc.assets])assets.set(a.id,a);
 for(const id of cat.runtimeModels){const p=cat.pieces[id];if(!p||/^U_VKV_Chunk_/.test(id))continue;const key='mvk:'+id;assets.set(key,{id:key,kind:'mvk',piece:id,label:id.replace(/^SM_VKI?_/,'').replaceAll('_',' '),category:'Medieval · '+(p.familyEs??'Piezas')})}
 let layout={schema:1,world:'unsung-vale',objects:[]},history=[],future=[],selection=null,clip=null,nodes=[],editing=false,busy=false,inside=null,streaming=false,loadedOnce=0,last=0;
 const root=new T.Group();root.name='HIGHFLY_WORLD_FORGE_N3';g.pipe.scene.add(root);root.updateMatrixWorld(true);
 const pos=o=>o.points?o.points[0]:[o.x,o.z],distance=o=>Math.min(...(o.points??[pos(o)]).map(([x,z])=>Math.hypot(x-g.player.pos.x,z-g.player.pos.z)));
 function unload(id){const i=loaded.get(id);if(!i)return;if(i.col)dropCollision(g,i.col);disposeGroup(i.q,i.own);loaded.delete(id)}
 async function load(o){
 if(loaded.has(o.id))return;const a=assets.get(o.asset),q=new T.Group(),obj=o.points?road(g,o):await geometryFor(a);
 q.add(obj);if(!o.points){const b=new T.Box3().setFromObject(obj);if(b.isEmpty())throw Error('Modelo vacío');obj.position.y-=b.min.y;q.position.set(o.x,g.terrain.heightAt(o.x,o.z)+o.y,o.z);q.rotation.y=o.rot*Math.PI/180;q.scale.setScalar(o.scale)}
 q.name='WF_'+o.id;q.updateMatrixWorld(true);
 const solid=!o.points&&o.solid&&a.id!=='cathedral:cathedral'&&!/Tree|Grass|Weed|Flower|Smoke|Water/i.test(a.label);
 const col=collision(g,q,solid);root.add(q);q.updateMatrixWorld(true);loaded.set(o.id,{q,col,own:a.kind==='pilot'||a.kind==='wall'||a.kind==='road',signature:JSON.stringify(o),solid});loadedOnce++;
 }
 async function stream(){
 if(streaming||inside)return;streaming=true;
 try{const near=layout.objects.filter(o=>distance(o)<115).sort((a,b)=>distance(a)-distance(b)).slice(0,42),wanted=new Set(near.map(o=>o.id));
 for(const id of [...loaded.keys()])if(!wanted.has(id))unload(id);
 for(const o of near){if(loaded.get(o.id)?.signature!==JSON.stringify(o))unload(o.id);await load(o);await sleep(0)}
 }finally{streaming=false}
 }
 const panel=document.createElement('section');panel.id='wf-panel';panel.hidden=true;panel.style.cssText='position:fixed;left:6px;top:6px;bottom:6px;width:min(320px,44vw);z-index:2147483000;pointer-events:auto;background:#17172bee;color:#ffe5b7;padding:8px;border:1px solid #a68d58;border-radius:9px;overflow:auto;font:12px system-ui;touch-action:pan-y';
 panel.innerHTML='<style>#wf-panel button,#wf-panel input,#wf-panel select{font:inherit;color:#ffe5b7;background:#2f2943;border:1px solid #8e7958;padding:5px;border-radius:4px}#wf-panel label{display:flex;justify-content:space-between;align-items:center;gap:4px;margin:4px 0}#wf-panel input[type=number]{width:92px}#wf-panel select{width:100%}#wf-panel .r{display:flex;gap:4px;flex-wrap:wrap;margin:5px 0}</style><b>WORLD FORGE · LEÓN N3 R01.1</b><div id="wf-count"></div><div class="r"><button id="wf-play">Jugar</button><button id="wf-save">Guardar</button><button id="wf-export">Exportar</button><button id="wf-import">Importar</button></div><h4>Biblioteca</h4><input id="wf-search" placeholder="Buscar molino, edificio, muro..." style="width:90%"><select id="wf-category"></select><select id="wf-assets" size="5"></select><div class="r"><button id="wf-pos">Mi posición</button><button id="wf-pick">Tocar terreno</button><button id="wf-add">Colocar</button></div><label>X metros<input id="wf-x" type="number" step="1"></label><label>Z metros<input id="wf-z" type="number" step="1"></label><label>Altura relativa<input id="wf-y" type="number" value="0" step=".1"></label><label>Rotación °<input id="wf-rot" type="number" value="0" step="45"></label><label>Escala<input id="wf-scale" type="number" value="1" step=".1"></label><label>Colisión<input id="wf-solid" type="checkbox" checked></label><b>Puerta / interior bajo demanda</b><select id="wf-interior"></select><label>Puerta X local<input id="wf-dx" type="number" value="0" step=".5"></label><label>Puerta Z local<input id="wf-dz" type="number" value="4.2" step=".5"></label><div class="r"><button id="wf-node">Nodo camino</button><button id="wf-road">Crear camino</button><button id="wf-clear">Limpiar nodos</button></div><label>Ancho camino<input id="wf-width" type="number" value="5"></label><div id="wf-nodes"></div><h4>Objetos del mapa</h4><select id="wf-objects" size="4"></select><div class="r"><button id="wf-edit">Aplicar</button><button id="wf-rotate">Rotar +45°</button><button id="wf-copy">Copiar</button><button id="wf-paste">Pegar</button><button id="wf-delete">Borrar</button><button id="wf-undo">Deshacer</button><button id="wf-redo">Rehacer</button><button id="wf-visit">Ir a puerta</button></div><div id="wf-feedback"></div><input id="wf-file" type="file" accept=".json" hidden>';
 document.body.append(panel);
 const wfStyle=document.createElement('style');wfStyle.textContent='#wf-panel[hidden],#wf-toggle[hidden],#wf-door[hidden]{display:none!important}#wf-panel button{min-height:34px;touch-action:manipulation}#wf-panel input,#wf-panel select{touch-action:manipulation}';document.head.append(wfStyle);
 // Panel is a UI surface, not the camera or the combat canvas.
 for(const name of ['pointerdown','pointerup','click','touchstart','touchend'])panel.addEventListener(name,e=>e.stopPropagation(),{passive:true});
 const button=(id,label,css)=>{const b=document.createElement('button');b.id=id;b.textContent=label;b.style.cssText='position:fixed;right:8px;z-index:2147483001;pointer-events:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;min-height:38px;min-width:80px;background:#26233e;color:#ffe5b7;border:1px solid #a68d58;padding:8px;border-radius:6px;'+css;document.body.append(b);return b};
 const toggle=button('wf-toggle','WORLD FORGE','top:60px'),interact=button('wf-door','ENTRAR','bottom:30%;right:25%');interact.hidden=true;
 const $=id=>document.getElementById(id),val=id=>Number($(id).value),say=s=>{$('wf-feedback').textContent=s;status(s);setTimeout(()=>{if(msg.textContent===s)status('')},2200)};
 const opt=(el,value,label)=>{const x=document.createElement('option');x.value=value;x.textContent=label;el.append(x)};
 const setPos=(x,z)=>{$('wf-x').value=x.toFixed(2);$('wf-z').value=z.toFixed(2)};
 opt($('wf-category'),'','Todas');[...new Set([...assets.values()].map(a=>a.category))].sort().forEach(c=>opt($('wf-category'),c,c));
 opt($('wf-interior'),'','Sin interior');opt($('wf-interior'),'pilot','HIGHFLY interior piloto');Object.keys(cat.world).filter(k=>k!=='VK_ValleyTown').forEach(k=>opt($('wf-interior'),k,k.replace(/^VKI_/,'').replaceAll('_',' ')));
 function list(){const q=$('wf-search').value.toLowerCase(),c=$('wf-category').value,el=$('wf-assets');el.replaceChildren();for(const a of assets.values())if((!c||a.category===c)&&a.label.toLowerCase().includes(q))opt(el,a.id,a.label);el.selectedIndex=0}
 function ui(){const el=$('wf-objects');el.replaceChildren();for(const o of layout.objects)opt(el,o.id,assets.get(o.asset).label+' · '+o.id.slice(0,5));el.value=selection??'';$('wf-count').textContent=assets.size+' recursos · '+layout.objects.length+' colocados · '+loaded.size+' activos'}
 function choose(id){selection=id;const o=layout.objects.find(o=>o.id===id);if(o&&!o.points){setPos(o.x,o.z);$('wf-y').value=o.y;$('wf-rot').value=o.rot;$('wf-scale').value=o.scale;$('wf-solid').checked=o.solid;$('wf-interior').value=o.interior;$('wf-dx').value=o.doorX;$('wf-dz').value=o.doorZ}ui()}
 function save(){localStorage.setItem(STORE,JSON.stringify(layout));return layout.objects.length}
 async function change(p,record=true){if(busy||inside)throw Error('Salí del interior / editor ocupado');busy=true;const old=clone(layout);try{const next=validate(p);layout=next;while(streaming)await sleep(20);await stream();save();if(record){history.push(old);if(history.length>30)history.shift();future=[]}ui()}catch(e){layout=old;while(streaming)await sleep(20);await stream().catch(()=>{});throw e}finally{busy=false}}
 async function add(o){selection=o.id;await change({...layout,objects:[...layout.objects,o]});choose(o.id);say('Objeto guardado')}
 const safe=fn=>async()=>{try{await fn()}catch(e){say('Error: '+e.message)}};
 const make=()=>({id:crypto.randomUUID(),asset:$('wf-assets').value,x:val('wf-x'),z:val('wf-z'),y:val('wf-y'),rot:val('wf-rot'),scale:val('wf-scale'),solid:$('wf-solid').checked,interior:$('wf-interior').value,doorX:val('wf-dx'),doorZ:val('wf-dz')});
 function setEdit(v){if(inside&&v)return;editing=v;panel.hidden=!v;toggle.textContent=v?'CERRAR EDITOR':'WORLD FORGE';if(v)setPos(g.player.pos.x+8,g.player.pos.z+8)}
 function door(o){const angle=o.rot*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);return [o.x+(c*o.doorX+s*o.doorZ)*o.scale,o.z+(-s*o.doorX+c*o.doorZ)*o.scale]}
 function nearDoor(){if(inside)return null;return layout.objects.find(o=>o.interior&&loaded.has(o.id)&&Math.hypot(door(o)[0]-g.player.pos.x,door(o)[1]-g.player.pos.z)<3.5&&Math.abs(g.player.pos.y-(g.terrain.heightAt(o.x,o.z)+o.y))<4)}
 async function enter(o){
 if(busy||inside||!o?.interior)return;busy=true;const exit=g.player.pos.clone();let level=null;
 try{status('Cargando interior únicamente ahora…');while(streaming)await sleep(20);
 const x=o.x,z=o.z,y=Math.max(g.terrain.heightAt(x,z)+150,200);let spawn;
 if(o.interior==='pilot'){const q=room();q.position.set(x,y,z);q.updateMatrixWorld(true);const col=collision(g,q);g.pipe.scene.add(q);level={root:q,release(){if(col)dropCollision(g,col);disposeGroup(q,true)}};spawn=[x,y+.32,z+2.4]}
 else{const l=await json('layouts/'+o.interior+'.json'),mark=l.markers?.[0];if(!mark)throw Error('Interior sin entrada');level=await buildLevel(g,l,[x,y,z]);spawn=[x+mark.origin[0],y+mark.origin[1]+.14,z+mark.origin[2]];await level.ensureAt(spawn[0],spawn[2],true)}
 inside={id:o.id,level,exit,spawn};for(const id of [...loaded.keys()])unload(id);root.visible=false;insideLight.value=1;warp(g,...spawn);setEdit(false);status('')
 }catch(e){level?.release();throw e}finally{busy=false}
 }
 async function leave(){if(!inside||busy)return;busy=true;try{const v=inside;v.level.release();inside=null;insideLight.value=0;root.visible=true;warp(g,v.exit.x,v.exit.y+.1,v.exit.z);await stream();status('')}finally{busy=false}}
 const inputTrace={toggle:0,door:0,events:[]};
 // Explicit pointer activation matches the native mobile HUD. A tap activates
 // once on release; canceled/dragged touches do not activate. Keyboard remains available.
 function bindAction(el,fn,key){
  let gesture=null,ignoreClickUntil=0;
  const run=()=>{inputTrace[key]++;return fn()};
  el.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};e.preventDefault();e.stopImmediatePropagation();try{el.setPointerCapture(e.pointerId)}catch{}});
  el.addEventListener('pointerup',e=>{if(!gesture||e.pointerId!==gesture.id)return;const start=gesture;gesture=null;e.preventDefault();e.stopImmediatePropagation();ignoreClickUntil=performance.now()+850;inputTrace.events.push(key+':pointerup:'+e.pointerType);if(inputTrace.events.length>30)inputTrace.events.shift();if(Math.hypot(start.x-e.clientX,start.y-e.clientY)<=24&&!el.hidden)run()});
  for(const ev of ['pointercancel','lostpointercapture'])el.addEventListener(ev,()=>{gesture=null});
  el.addEventListener('click',e=>{e.stopImmediatePropagation();if(performance.now()<ignoreClickUntil&&e.detail!==0)return;if(!el.hidden)run()});
 }
 bindAction(interact,safe(()=>inside?leave():enter(nearDoor())),'door');
 bindAction(toggle,()=>setEdit(!editing),'toggle');$('wf-play').onclick=()=>setEdit(false);$('wf-search').oninput=list;$('wf-category').onchange=list;$('wf-objects').onchange=()=>choose($('wf-objects').value);$('wf-pos').onclick=()=>setPos(g.player.pos.x,g.player.pos.z);
 let picking=false;$('wf-pick').onclick=()=>{picking=true;say('Tocá el suelo fuera del panel')};
 const ray=new T.Raycaster(),canvas=g.pipe.renderer.domElement;window.addEventListener('pointerdown',e=>{if(!picking||!editing||e.target?.closest?.('#wf-panel,#wf-toggle,#wf-door,button,input,select'))return;picking=false;e.preventDefault();e.stopImmediatePropagation();const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),g.pipe.camera);for(let d=1;d<1000;d+=1.5){const p=ray.ray.at(d,new T.Vector3());if(p.y<=g.terrain.heightAt(p.x,p.z)){setPos(p.x,p.z);say('Punto seleccionado');return}}say('Mirar hacia el suelo')},true);
 $('wf-add').onclick=safe(()=>{const o=make();if(o.asset.startsWith('road:'))throw Error('Usá nodos camino');if(o.asset==='n3:pilot'&&!o.interior)o.interior='pilot';return add(o)});
 $('wf-edit').onclick=safe(()=>{const o=layout.objects.find(o=>o.id===selection);if(!o||o.points)return;return change({...layout,objects:layout.objects.map(v=>v.id===o.id?{...make(),id:o.id,asset:o.asset}:v)})});
 $('wf-rotate').onclick=safe(()=>{const o=layout.objects.find(o=>o.id===selection);if(o&&!o.points){$('wf-rot').value=o.rot+45;return $('wf-edit').click()}});
 $('wf-copy').onclick=()=>{clip=clone(layout.objects.find(o=>o.id===selection)??null)};$('wf-paste').onclick=safe(()=>{if(!clip)return;const o=clone(clip);o.id=crypto.randomUUID();if(o.points)o.points=o.points.map(([x,z])=>[x+4,z+4]);else{o.x+=4;o.z+=4}return add(o)});
 $('wf-delete').onclick=safe(async()=>{await change({...layout,objects:layout.objects.filter(o=>o.id!==selection)});selection=null;ui()});
 $('wf-undo').onclick=safe(async()=>{if(history.length){const old=clone(layout),next=history.at(-1);await change(next,false);history.pop();future.push(old)}});
 $('wf-redo').onclick=safe(async()=>{if(future.length){const old=clone(layout),next=future.at(-1);await change(next,false);future.pop();history.push(old)}});
 $('wf-node').onclick=()=>{if(nodes.length<64)nodes.push([val('wf-x'),val('wf-z')]);$('wf-nodes').textContent=nodes.length+' nodos'};
 $('wf-clear').onclick=()=>{nodes=[];$('wf-nodes').textContent='0 nodos'};
 $('wf-road').onclick=safe(async()=>{await add({id:crypto.randomUUID(),asset:$('wf-assets').value==='road:dirt'?'road:dirt':'road:stone',points:clone(nodes),width:val('wf-width')});nodes=[];$('wf-nodes').textContent='0 nodos'});
 $('wf-visit').onclick=()=>{const o=layout.objects.find(o=>o.id===selection);if(!o)return;const [x,z]=o.points?o.points[0]:door(o);warp(g,x,g.terrain.heightAt(x,z)+.2,z);setEdit(false)};
 $('wf-save').onclick=()=>say('Guardado: '+save()+' objetos');
 $('wf-export').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(layout,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='HIGHFLY-world-forge-n3.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 $('wf-import').onclick=()=>$('wf-file').click();$('wf-file').onchange=safe(async()=>{const f=$('wf-file').files[0];if(f)await change(JSON.parse(await f.text()));$('wf-file').value=''});
 document.addEventListener('keydown',e=>{if(!editing||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName))return;const b={c:'wf-copy',v:'wf-paste',z:'wf-undo',y:'wf-redo'}[e.key.toLowerCase()];if(e.ctrlKey&&b){e.preventDefault();e.stopImmediatePropagation();$(b).click()}},true);
 g.pipe.onBeforeScene.push(()=>{const d=g.pipe.globals?.uSunDir?.value;if(d){lightDir.value.copy(d).normalize();lightDay.value=smooth((d.y+.1)/.36)}
 const hideToggle=g.state!=='playing'||!!inside,hidePanel=!editing||g.state!=='playing',o=nearDoor(),hideDoor=g.state!=='playing'||editing||busy||(!inside&&!o),label=inside?'SALIR':'ENTRAR';
 // Avoid writing DOM attributes/text on every render when nothing changed.
 if(toggle.hidden!==hideToggle)toggle.hidden=hideToggle;if(panel.hidden!==hidePanel)panel.hidden=hidePanel;if(interact.hidden!==hideDoor)interact.hidden=hideDoor;if(interact.textContent!==label)interact.textContent=label;if(performance.now()-last>1000&&!busy&&!inside){last=performance.now();stream().catch(e=>console.error('WF stream',e))}});
 list();try{const s=localStorage.getItem(STORE);if(s)layout=validate(JSON.parse(s))}catch(e){say('Plano incompatible: '+e.message)}ui();await stream();
 window.__hfWorldForgeN3={ready:true,assets,add,change,choose,save,setEdit,stream,metrics:()=>({assets:assets.size,cathedral:[...assets.keys()].filter(x=>x.startsWith('cathedral:')).length,medieval:[...assets.keys()].filter(x=>x.startsWith('mvk:')).length,objects:layout.objects.length,active:loaded.size,interiors:inside?1:0,inside:inside?.id??null,loadedOnce,busy,streaming,layout:clone(layout),editing,input:{...inputTrace,events:[...inputTrace.events]},sameScene:root.parent===g.pipe.scene,collisions:[...loaded.values()].filter(x=>x.col).length}),door,visit:(x,z)=>warp(g,x,g.terrain.heightAt(x,z)+.25,z)};
 console.log('WF_N3_READY',assets.size)
}
boot().catch(e=>{status('World Forge: '+e.message);console.error(e)});
