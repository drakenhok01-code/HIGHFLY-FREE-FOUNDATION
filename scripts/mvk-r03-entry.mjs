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
const msg=document.createElement('div');msg.id='hf-mvk-status';msg.style.cssText='position:fixed;left:50%;top:15%;transform:translateX(-50%);z-index:100099;max-width:75vw;background:#161629eb;color:#ffe2a5;padding:9px 16px;border:1px solid #b39a65;border-radius:8px;font:12px system-ui;pointer-events:none';msg.hidden=true;document.body.append(msg);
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
async function boot(){
 const g=await waitGame();cat=await json('catalog.json');const townLayout=await json('layouts/VK_ValleyTown.json');
 visual.landmarks=landmarkAudit(townLayout);
 const api={phase:'idle',site:null,town:null,interior:null,seam:null,errors:[],metrics(){return {phase:this.phase,site:this.site,placements:this.town?.placements??0,models:this.town?.models??0,sectors:this.town?.sectors.size??0,sceneSame:this.town?.root.parent===g.pipe.scene,visual:{...visual},lighting:{day:lightDay.value,interior:insideLight.value},errors:this.errors}}};window.__hfMVK=api;
 // Same renderer, same native scene and physical character.
 const hemi=new T.HemisphereLight(0xc5dcff,0x51432b,.95),sun=new T.DirectionalLight(0xffe0b8,2.0);hemi.name='MVK PBR ambient';sun.name='MVK PBR sun';hemi.visible=sun.visible=false;g.pipe.scene.add(hemi,sun);hemi.updateMatrixWorld(true);sun.updateMatrixWorld(true);sun.target.updateMatrixWorld(true);
 let busy=false,returnPos=null,probe=null;const menu=document.createElement('details');menu.id='hf-mvk-tests';menu.style.cssText='position:fixed;right:8px;top:100px;z-index:100080;width:180px;max-height:58vh;overflow:auto;background:#17172be8;border:1px solid #a98d56;color:#ffe4b1;padding:6px;border-radius:8px;font:11px system-ui';menu.innerHTML='<summary>VALLEYTOWN · R03 LEÓN N3</summary>';document.body.append(menu);
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='display:block;width:100%;margin:4px 0;padding:6px;color:#ffedcf;background:#302549;border:1px solid #8c744e;border-radius:5px';b.addEventListener('click',async()=>{if(busy||g.state!=='playing')return;busy=true;try{await fn();menu.open=false;status('')}catch(e){api.errors.push(String(e));api.phase='error';status(String(e));console.error(e)}finally{busy=false}});menu.append(b);return b}
 async function town(){
  if(api.town)return api.town;api.phase='loading';status('Analizando relieve original de ValleyTown…');
  await pool([...new Set(townLayout.placements.filter(isTerrain).map(r=>r.piece))],4,model);
  probe=await terrainProbe(townLayout.placements);api.site=chooseSite(g,probe.samples);const s=api.site;
  api.town=await buildLevel(g,townLayout,[s.x,s.y,s.z]);clearNativeFlora(g,s);api.seam=await buildSeam(g,s,probe);api.phase='ready';hemi.visible=sun.visible=true;
  return api.town
 }
 async function visit(x,z,aerial=false){
  if(api.interior){api.interior.release();api.interior=null}
  const t=await town();t.root.visible=true;if(api.seam)api.seam.root.visible=true;const X=x+t.offset[0],Z=z+t.offset[2];await t.ensureAt(X,Z);
  const h=probe.h(x,z);if(h===null)throw Error('Punto sin terreno original');const Y=g.world.floorBelow(X,t.offset[1]+h+4,Z,8);
  warp(g,X,aerial?t.offset[1]+90:Y+.12,Z,Math.PI);api.phase='ready'
 }
 button('Pueblo completo',()=>visit(126,-68));button('Mirador aéreo',()=>visit(108,-84,true));button('Entrada principal',()=>visit(126,-67));button('Plaza central',()=>visit(126,-97));button('Puerto',()=>visit(85,-48));button('Muralla y puerta',()=>visit(126,-67));button('Molino hidráulico',()=>visit(76,-51));button('Molino de viento',()=>visit(99,-69));
 for(const mark of townLayout.markers)button(({mine_adit:'Mina',dwarf_gate:'Entrada salón enano',spring_cave:'Cueva',sewer_grate:'Alcantarillas',gaol_lockup:'Mazmorra'})[mark.props.vki_spawn_id]??mark.name,()=>visit(mark.origin[0],mark.origin[2]));
 // Interiors use a temporary isolated position in the same native scene, loaded on demand;
 // original link graph preserved, real door/stair transitions are still a separate task.
 async function interior(id){
  const t=await town(),previous=api.interior,previousPhase=api.phase;
  const q=await json('layouts/'+id+'.json');const mark=q.markers?.[0];if(!mark)throw Error('No spawn marker '+id);
  // Stage the new level before hiding or releasing the currently playable one.
  const off=[t.offset[0],Math.max(t.offset[1]+100,180)+(previous?80:0),t.offset[2]];
  let staged=null;
  try{
   staged=await buildLevel(g,q,off);const [x,y,z]=mark.origin;
   await staged.ensureAt(x+off[0],z+off[2],true);
   if(!previous)returnPos=g.player.pos.toArray();
   else previous.release();
   api.interior=staged;t.root.visible=false;if(api.seam)api.seam.root.visible=false;
   warp(g,x+off[0],y+off[1]+.14,z+off[2]);api.phase='interior'
  }catch(e){staged?.release();api.phase=previousPhase;throw e}
 }
 for(const id of Object.keys(cat.world).filter(x=>x!=='VK_ValleyTown'))button(id.replace('VKI_','').replaceAll('_',' '),()=>interior(id));
 button('Volver al exterior',async()=>{if(!api.interior)return;api.interior.release();api.interior=null;api.town.root.visible=true;if(api.seam)api.seam.root.visible=true;if(returnPos){await api.town.ensureAt(returnPos[0],returnPos[2]);warp(g,...returnPos)}api.phase='ready'});
 g.pipe.onBeforeScene.push(()=>{const d=g.pipe.globals?.uSunDir?.value;if(d){lightDir.value.copy(d).normalize();lightDay.value=smooth((d.y+.10)/.36);sun.position.copy(d).multiplyScalar(50);sun.updateMatrixWorld(true)}insideLight.value=api.interior?1:0;hemi.intensity=.55+lightDay.value*1.0;sun.intensity=lightDay.value*2.3;sun.color.setRGB(1,.90,.75);const p=g.player.pos,near=api.interior||api.site&&Math.hypot(p.x-api.site.center[0],p.z-api.site.center[1])<220;hemi.visible=sun.visible=!!near;if(api.town)api.town.update();if(api.interior)api.interior.update();menu.hidden=g.state!=='playing'});
 api.visit=visit;api.loadTown=town;api.loadInterior=interior;
 api.materialAudit=await json('material-audit.json');
 console.log('MVK R03 Leon N3: native HDR, perimeter seam, original landmarks and material batching ready')
}
boot().catch(e=>{status('MVK R03: '+e.message);console.error(e)});
