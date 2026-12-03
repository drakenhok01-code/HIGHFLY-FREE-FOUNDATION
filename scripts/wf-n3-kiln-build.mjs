// Execute the exact CC0 Kiln procedural programs offline, using native-oriented
// materials and a meshoptimizer bridge. No donor GLB is read at any point.
import * as THREE from 'three';
import {MeshoptSimplifier} from 'meshoptimizer';
import fs from 'node:fs';import path from 'node:path';
await MeshoptSimplifier.ready;
const dir='kiln-src',out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const lock=JSON.parse(fs.readFileSync('scripts/leonil/kiln-source-lock.json'));
const createRoot=name=>{const g=new THREE.Group();g.name=name;return g};
const createPart=(name,geometry,material,{parent,position=[0,0,0],rotation=[0,0,0],scale=[1,1,1]}={})=>{const m=new THREE.Mesh(geometry,material);m.name='Mesh_'+name;m.position.set(...position);m.rotation.set(...rotation.map(v=>v*Math.PI/180));m.scale.set(...scale);parent?.add(m);return m};
const meshGeo=({positions,indices,normals,uvs})=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));if(normals)g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));if(uvs)g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);if(!normals)g.computeVertexNormals();return g};
const boxGeo=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const proceduralTexture=spec=>({spec});
const textureAtlas=async spec=>({spec});
const normalMapFromHeight=()=>null;
const loadApprovedTexture=async name=>({name});
function colorOf(name){if(/glass/i.test(name))return 0x81b9dc;if(/gild|gold/i.test(name))return 0xd5ad62;if(/lead_(patinated|work)|roofslate/i.test(name))return 0x485578;if(/roof/i.test(name))return 0x8b5340;if(/oak|timber/i.test(name))return 0x835535;if(/iron|came/i.test(name))return 0x414650;if(/plaster|dressed|dressing|sculpture/i.test(name))return 0xded2b7;if(/pav|flag/i.test(name))return 0xaba29a;return 0xbeb39c}
function pbrMaterial(o={}){const m=new THREE.MeshStandardMaterial({name:o.name??'Native',color:colorOf(o.name??''),roughness:o.roughness??.8,metalness:o.metalness??0,side:o.doubleSided?THREE.DoubleSide:THREE.FrontSide,transparent:o.alphaMode==='blend'});if(/glass/i.test(m.name)){m.userData.hfKind='glass';m.opacity=.55;m.side=THREE.DoubleSide;m.color.setHex(0x80aacb)}return m}
const gameMaterial=c=>new THREE.MeshStandardMaterial({color:c});
function seededRandom(seed){let s=typeof seed==='number'?seed>>>0:hash(String(seed));const init=s;return {next(){s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296},fork(l){return seededRandom(init^hash(String(l)))}}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function compact(g,ids){const map=new Map(),order=[],index=new Uint32Array(ids.length);for(let i=0;i<ids.length;i++){const v=ids[i];if(!map.has(v)){map.set(v,order.length);order.push(v)}index[i]=map.get(v)}const out=new THREE.BufferGeometry();for(const [k,a] of Object.entries(g.attributes)){const ar=new a.array.constructor(order.length*a.itemSize);for(let i=0;i<order.length;i++)for(let j=0;j<a.itemSize;j++)ar[i*a.itemSize+j]=a.array[order[i]*a.itemSize+j];out.setAttribute(k,new THREE.BufferAttribute(ar,a.itemSize,a.normalized))}out.setIndex(new THREE.BufferAttribute(index,1));if(!out.attributes.normal)out.computeVertexNormals();return out}
async function simplifyGeometry(g,{targetTriangles}={}){if(!g.index||g.index.count/3<=targetTriangles)return g;const ix=Uint32Array.from(g.index.array),pos=Float32Array.from(g.attributes.position.array);const target=Math.max(3,Math.min(ix.length,Math.floor(targetTriangles)*3));const [res]=MeshoptSimplifier.simplify(ix,pos,3,target,.12,[]);return compact(g,res)}
const env={THREE,createRoot,createPart,meshGeo,boxGeo,proceduralTexture,textureAtlas,normalMapFromHeight,loadApprovedTexture,pbrMaterial,gameMaterial,seededRandom,simplifyGeometry};
function adapt(s,slug){s=s.replace(/\r\n/g,'\n');if(slug==='cathedral'){
 // Keep actual original geometry grammar and plan. Reduce sculpted detail, remove
 // religious furniture, surrounding donor ground and fixed oak doors. Main trumeau
 // is removed to make one accessible entrance in the adapted guild.
 s=s.replace('const raw = polygonize(F, box, cell);','cell *= 1.65; const raw = polygonize(F, box, cell);');
 s=s.replace('await reduceBatches();\n    bakeWeathering();','await reduceBatches(0.42, 0.28, 750);');
 s=s.replace('  buildSanctuary();\n  buildGround();','  // LEONIL: guild furnishings and original Unsung terrain replace these.');
 s=s.replace('function addDoorLeaf(set, x0, w, h, flip) {','function addDoorLeaf(set, x0, w, h, flip) { return;');
 // Central column and statue are optional portal details, not load-bearing in this fictional scene.
 const a=s.indexOf('  A.box(-0.32, 0.32, 0, doorH, -0.1, 0.34'),b=s.indexOf('  // Doors: two leaves either side of the trumeau',a);
 if(a<0||b<a)throw Error('Cathedral portal anchors');s=s.slice(0,a)+s.slice(b);
 s=s.replace('storyWindows: 3, clerestoryWindows: 3','storyWindows: 1, clerestoryWindows: 1');
 return s+'\nreturn (async()=>({root:await build(),meta:{front:LAY.xW-.14,width:WF.portalC.w0,height:WF.portalC.ys-1.2,naveSpan:P.naveSpan,sourceRevision:"r_ef41a151abca4234af6223789f01c547"}}))();'
 }
 // Make the front door a real hole; the original shell has no usable storeys.
 const a=s.indexOf('      B.timber.box(xd - 0.08'),b=s.indexOf('      B.dressing.box(-0.05',a);
 if(a<0||b<a)throw Error('House door anchors '+slug);s=s.slice(0,a)+s.slice(b);
 // shop door panels are fixed in donor; for arcade use the open side bay as entrance
 s=s.replace(/    B\.shop\.box\(x - 0\.14[^\n]*\/\/ door panel\n/,'');
 s=s.replace(/    B\.glass\.quad\(\[x - 0\.1, s\.y0 \+ 0\.5, dz0 \+ doorW\][^\n]*\n/,'');
 return s+'\nreturn (async()=>({root:await build(),meta:{width:W,depth:D,floors:P.floors,ground:P.ground,variant:VARIANT}}))();'
}
const encode=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
function serialize(root,meta,slug){root.updateMatrixWorld(true);const geometries=[],materials=[],nodes=[],gm=new Map(),mm=new Map(),scale=slug==='cathedral'?.42:1;let triangles=0;
 root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const g=o.geometry,ms=Array.isArray(o.material)?o.material:[o.material],groups=Array.isArray(o.material)?g.groups:[{start:0,count:g.index?.count??g.attributes.position.count,materialIndex:0}];
 for(const group of groups){const m=ms[group.materialIndex??0];if(!m||/Weathering|Ground_Earth/.test(m.name))continue;const key=g.uuid+':'+group.start+':'+group.count;
 let id=gm.get(key);if(id===undefined){const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,idx=g.index,ids=Array.from({length:group.count},(_,i)=>idx?idx.getX(group.start+i):group.start+i);const gg=compact(g,ids);const a=gg.attributes.position,b=gg.attributes.normal,col=gg.attributes.color,uv=gg.attributes.uv;id=geometries.length;gm.set(key,id);const record={p:encode(Float32Array.from(a.array)),n:encode(Float32Array.from(b.array)),i:encode(Uint32Array.from(gg.index.array)),triangles:gg.index.count/3};if(col){let rgb=new Float32Array(col.count*3);for(let j=0;j<col.count;j++){rgb[j*3]=col.getX(j);rgb[j*3+1]=col.getY(j);rgb[j*3+2]=col.getZ(j)}record.c=encode(rgb)}
 // Sample actual authored glass atlas region colours from UVs using its preserved palette,
 // rather than turn every pane into a monochrome window. Native texture replacement only.
 if(/StainedGlass/i.test(m.name)&&uv){const rgb=new Float32Array(uv.count*3),colors=[[.65,.12,.18],[.14,.30,.75],[.13,.48,.29],[.78,.55,.14],[.65,.65,.55],[.40,.18,.62]];for(let j=0;j<uv.count;j++){const v=colors[(Math.floor(uv.getX(j)*12)+Math.floor(uv.getY(j)*7))%colors.length];rgb.set(v,j*3)}record.c=encode(rgb)}
 geometries.push(record)}
 let mi=mm.get(m.uuid);if(mi===undefined){mi=materials.length;mm.set(m.uuid,mi);materials.push({name:m.name,color:[m.color.r,m.color.g,m.color.b],roughness:m.roughness,metalness:m.metalness,glass:m.userData.hfKind==='glass',opacity:m.opacity})}
 nodes.push({name:o.name,geometry:id,material:mi,matrix:o.matrixWorld.toArray()});triangles+=geometries[id].triangles
 }});
 const box=new THREE.Box3().setFromObject(root);
 const data={slug,meta,scale,box:[box.min.toArray(),box.max.toArray()],triangles,geometries,materials,nodes,sourceSha256:lock.sources[slug]};
 if(!nodes.length||!Number.isFinite(triangles))throw Error('Empty generated geometry '+slug);
 fs.writeFileSync(path.join(out,slug+'.json'),JSON.stringify(data));console.log('KILN_CODE_GENERATED',slug,triangles,nodes.length,geometries.length);
}
for(const slug of Object.keys(lock.sources)){const raw=fs.readFileSync(path.join(dir,slug+'.js'),'utf8');const fn=new Function(...Object.keys(env),adapt(raw,slug));const {root,meta}=await fn(...Object.values(env));serialize(root,meta,slug)}
fs.copyFileSync(path.join(dir,'LICENSE.txt'),path.join(out,'LICENSE.txt'));fs.copyFileSync(path.join(dir,'THIRD-PARTY-NOTICES.txt'),path.join(out,'THIRD-PARTY-NOTICES.txt'));
