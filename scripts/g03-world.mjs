import * as THREE from 'three';
import {L} from './golden/layout.js';import {installGoldenSurfaces} from './hf-surfaces.js';import {HB} from './golden/world/hall-body.js';import {ENV,G,sunDir} from './golden/core/env.js';
import {materials,patch,std,phys,glow,PROC,depthMaterialFor} from './golden/core/materials.js';
import * as geom from './golden/core/geom.js';import {rng} from './golden/core/rng.js';
import {materialAdapter} from './hf-material.js';import {Shadows} from './engine/shadows.js';
import {CollisionWorld} from './game/collision.js';import {Player} from './game/player.js';
const modules=['terrain','pond','hall','interior','pagoda','bridge','buildings','props','vegetation'];
const factories=import.meta.glob('./golden/world/*.js');
const offset=-L.pond.waterY;
export async function buildGolden(pipe,terrain,stage){
 const updates=[],roots=[],groups={},batches=[],solids=[],mat=materialAdapter(pipe),nativeDepth=Shadows.depthMaterial();
 const materialCopies=new WeakMap();const M=materials();for(const [key,m] of Object.entries(M))if(m?.isMaterial&&!m.name)m.name=key;
 const donorScene=new THREE.Scene(),ctx={THREE,renderer:pipe.renderer,scene:donorScene,camera:pipe.camera,L,G,ENV,sunDir,geom,rng,quality:'preview',M,mat:{patch,std,phys,glow,PROC,depthMaterialFor},onUpdate:fn=>updates.push(fn),captureEnv:()=>null,modules:{}};
 const anchors={hangingLanterns:[],bells:[],smallBells:[]};
 for(const n of modules){await stage('Templo · '+n);const mod=await factories['./golden/world/'+n+'.js']();const raw=await mod.build(ctx);const r=raw?.isObject3D?{object:raw}:raw||{};r.module=mod;ctx.modules[n]=r;if(r.object){r.object.name=r.object.name||n;donorScene.add(r.object);roots.push([n,r.object])}if(r.update)updates.push(r.update);for(const [k,v] of Object.entries(r.anchors||{}))(anchors[k]??=[]).push(...v);}
 const props=ctx.modules.props;if(props?.module.placeAnchors){const a=await props.module.placeAnchors(ctx,anchors);const o=a?.isObject3D?a:a?.object;if(o){donorScene.add(o);roots.push(['props',o]);}}
 // Keep the generator context in original coordinates, translate only world root to native water datum.
 for(const [n,root] of roots){pipe.scene.add(root);root.position.y+=offset;root.updateMatrixWorld(true);let meshes=0,triangles=0;
 root.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes.position)return;const g=o.geometry;if(!g.attributes.normal)g.computeVertexNormals();
 const fix=m=>{if(!m)return m;const copy=materialCopies.get(m)||m.clone();materialCopies.set(m,copy);copy.name=m.name||o.name; // Architectural vertex RGB encodes masks; vegetation retains its tint.
 copy.vertexColors=!!m.vertexColors;return mat(copy,o.name,g);};
 const original=o.material;o.material=Array.isArray(original)?original.map(fix):fix(original);
 meshes++;triangles+=Math.floor((g.index?.count??g.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);
 if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingSphere)g.computeBoundingSphere();
 if(o.isInstancedMesh&&o.count>=8&&!/drift|koi|fish|moving|animated|ring/i.test(o.name)&&['terrain','vegetation','hall','pagoda','bridge','buildings','props'].includes(n)&&!Array.isArray(o.material)&&!o.material.transparent){const a=o.instanceMatrix.array.slice(0,o.count*16),colors=o.instanceColor?.array.slice(0,o.count*3),bounds=[],m=new THREE.Matrix4();for(let i=0;i<o.count;i++){m.fromArray(a,i*16).premultiply(o.matrixWorld);bounds.push(g.boundingSphere.clone().applyMatrix4(m))}batches.push({o,a,colors,bounds,count:o.count});}
 if(!o.isInstancedMesh&&!o.isBatchedMesh&&!o.isSkinnedMesh&&['hall','interior','pagoda','bridge','buildings'].includes(n)&&g.attributes.position.count<420000&&!/roof|eave|bell|lantern|ornament|leaf|water|gold|tile/i.test(o.name+' '+(Array.isArray(original)?'':original?.name||''))){const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld),c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3());if(Number.isFinite(c.x)&&s.length()>.6){solids.push({g,m:o.matrixWorld.clone(),x:c.x,z:c.z,r:Math.hypot(s.x,s.z)/2});if(s.length()>2)pipe.shadows.addCaster(o,nativeDepth,{dynamic:false,fixed:true});}}
 });const old=groups[n]||{meshes:0,triangles:0};groups[n]={meshes:old.meshes+meshes,triangles:old.triangles+triangles};}
 const world=new CollisionWorld(terrain);
 for(const s of solids)world.addLazy(s.x,s.z,s.r,()=>{const g=new THREE.BufferGeometry(),src=s.g.attributes.position,xyz=new Float32Array(src.count*3);for(let i=0;i<src.count;i++){xyz[3*i]=src.getX(i);xyz[3*i+1]=src.getY(i);xyz[3*i+2]=src.getZ(i)}g.setAttribute('position',new THREE.BufferAttribute(xyz,3));if(s.g.index)g.setIndex(s.g.index.clone());g.applyMatrix4(s.m);return g});
 const physics=installGoldenSurfaces(world,terrain);
 const {spawn,adapter,walkProbe}=physics;
 const lamps=L.stoneLanterns.map(([x,z,h])=>[x,terrain.heightAt(x,z)+h*.76,z]);pipe.setLamps(lamps,4.5);
 const frustum=new THREE.Frustum(),vp=new THREE.Matrix4(),sphere=new THREE.Sphere();let last=0,kept=0,total=batches.reduce((s,b)=>s+b.count,0);
 function cull(){const now=performance.now();if(now-last<100)return;last=now;vp.multiplyMatrices(pipe.camera.projectionMatrix,pipe.camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp,pipe.camera.coordinateSystem,pipe.camera.reversedDepth);kept=0;for(const b of batches){let n=0;for(let i=0;i<b.count;i++){sphere.copy(b.bounds[i]);sphere.radius+=Math.min(5,sphere.radius*.3+1);if(!frustum.intersectsSphere(sphere)&&sphere.center.distanceTo(pipe.camera.position)-sphere.radius>20)continue;b.o.instanceMatrix.array.set(b.a.subarray(i*16,i*16+16),n*16);if(b.colors)b.o.instanceColor.array.set(b.colors.subarray(i*3,i*3+3),n*3);n++}b.o.count=n;b.o.instanceMatrix.needsUpdate=true;if(b.colors)b.o.instanceColor.needsUpdate=true;kept+=n}}
 function update(t){G.uTime.value=t+37;for(const fn of updates)fn(t,ctx)}
 return {world,adapter,spawn,groups,solids:solids.length,walkProbe,cull,update,cullStats:()=>({batches:batches.length,total,kept}),materialStats:mat.stats};
}
