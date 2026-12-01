// NIPPON PREFAB FACTORY V1: local-origin models, independent of world coordinates.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {surfaceTexture,finishGeometry,premiumRooms,installArt,ROOM_NAMES} from './hf-premium.js';
import {CollisionWorld} from './game/collision.js';
import {palace,roofGeometry,installImperialCollision} from './hf-imperial.js';
import {craftRoof,craftEntrance,craftGuardian} from './hf-architecture.js';
import {craftMasonry,foundationGeometry,craftGable,gableGeometry} from './hf-nippon.js';
import {craftVariant} from './hf-variants.js';
import {monumentalDetail,smallHouse,gateDetail,bridgeDetail,gardenDetail} from './hf-supremo.js';
import {hallSpec,hallCollision,loadHall} from './hf-hondo.js';
export const ITEMS=[
['hondo','Templo imperial','hondo',49.68,37.26,32],['castle','Castillo del Shogun','castle',32,28,19],['pagoda','Pagoda de cinco pisos','pagoda',15,15,17],['dojo','Dojo de los Samurai','temple',25,15,6],['pavilion','Pabellón ceremonial','temple',16,13,6],['cherry','Santuario del Cerezo','temple',18,12,8],['house','Casa machiya','house',12,10,4.1],['shop','Comercio machiya','shop',13,10,4.1],['workshop','Taller artesanal','workshop',11,10,4],['tower','Torre Yagura','tower',11.8,12.5,7.2],['gate','Puerta monumental','gate',14,5,7],['bridge','Puente Hashi','bridge',24,6,3],['torii','Torii','torii',7,2,5.5],['garden','Jardín ceremonial','garden',16,14,5],['accessory','Farol Kasuga','accessory',2,2,2]].map(([id,name,type,w,d,h])=>({id,name,type,w,d,h}));
const palette={wood:0x91633e,darkwood:0x52372a,vermilion:0xa83b28,roof:0x354451,gold:0xe6bb60,stone:0x96978e,plaster:0xede5d6,paper:0xe7cb99,black:0x262526,tatami:0xa5a06b,bronze:0xa18a4b,earth:0x82674b,lanternglow:0xffcc7d,leaf:0x537d47,blossom:0xf1a9c6,water:0x6796a0};
export const flat={heightAt:()=>0};
export function materials(){return Object.fromEntries(Object.entries(palette).map(([k,c])=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:k==='roof'?.52:.77,metalness:['gold','bronze'].includes(k)?.65:0,side:THREE.DoubleSide});m.name=k;if(k==='lanternglow'){m.emissive.setHex(c);m.emissiveIntensity=.5}return [k,m]}))}
export async function makePrefab(item,{hallLoader=loadHall,stage=()=>{},skipHall=false}={}){
 const group=new THREE.Group();group.name='NIPPON_'+item.id;const M=materials(),world=new CollisionWorld(flat);world.waterLevel=()=>-Infinity;const solids=[],floors=[0],floorLabels=['Exterior'],boxBatches=new Map();let premiumStats={panels:0,coffers:0},foundationOverlapFixed=false;let spawn=[0,0,item.d/2+5];let source='HIGHFLY M1.2 shared procedural generators';
 function geo(g,k,solid=false){finishGeometry(g,k);const mesh=new THREE.Mesh(g,M[k]);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);if(solid){const c=g.clone();world.addGeometry(c);solids.push(c)}return mesh}
 function cube(k,x,y,z,w,h,d,solid=false){const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);finishGeometry(g,k);if(solid){const c=g.clone();world.addGeometry(c);solids.push(c)}if(!boxBatches.has(k))boxBatches.set(k,[]);boxBatches.get(k).push(g);return g}
 function cyl(k,x,y,z,rt,rb,h,n=16,solid=false){const g=new THREE.CylinderGeometry(rt,rb,h,n);g.translate(x,y,z);return geo(g,k,solid)}
 function append(v){if(!v)return;const g=v.group||v;g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});group.add(g)}
 function roof(r,high=false){geo(roofGeometry(r),'roof',true);append(craftRoof(r,M,high))}
 const idMap={castle:'shogun',dojo:'dojo',pavilion:'shrine-hall',cherry:'island-shrine',tower:'tenshu-wing-1'};
 const b={...item,id:idMap[item.id]||item.id,x:0,z:0,roof:'slate'};
 if(item.id==='hondo'){
   const h=hallSpec({x:0,z:0},flat);h.s=1.38;const c=hallCollision(h,world,flat);floors.push(c.floor,c.upper.flights[2].y1);floorLabels.push('Nave ceremonial','Archivo superior');spawn=[0,0,c.front+2];source='Golden Hondo M1.2 · MIT donor + original HIGHFLY';
   if(!skipHall){const adapt=(mat,key,g)=>{const n=g.attributes.position.count,ao=g.attributes.aAO,tint=g.attributes.aTint;if(ao&&tint){const a=new Float32Array(n*3);for(let i=0;i<n;i++){const v=(.45+.55*ao.getX(i))*(.78+.22*tint.getX(i));a[i*3]=a[i*3+1]=a[i*3+2]=v}g.setAttribute('color',new THREE.BufferAttribute(a,3));mat.vertexColors=true;}return mat};await hallLoader(h,{scene:group},adapt,stage);}
 }else if(['castle','pagoda','temple','tower'].includes(item.type)){
   const p=palace(b,flat);for(const v of p.boxes)cube(v.k,v.x,v.y,v.z,v.w,v.h,v.d,v.solid);
   if(p.foundation){const f=p.foundation,g=foundationGeometry(f);const ix=Array.from(g.index.array);g.setIndex(ix.slice(0,-6));geo(g,'stone',true);const t=.22,ring=(x,z,w,d)=>cube('stone',x,f.top-t/2,z,w,t,d,true);ring(0,-(f.d+p.d)/4,f.w,(f.d-p.d)/2);ring(0,(f.d+p.d)/4,f.w,(f.d-p.d)/2);ring(-(f.w+p.w)/4,0,(f.w-p.w)/2,p.d);ring((f.w+p.w)/4,0,(f.w-p.w)/2,p.d);foundationOverlapFixed=true;append(craftMasonry(f,M));spawn=[0,0,f.z1+3]}
   for(const r of p.roofs)roof(r,item.id==='castle'||item.id==='cherry');
   for(const g of p.gables){geo(gableGeometry(g),'roof',true);append(craftGable(g,M))}
   append(craftVariant(p,M));append(monumentalDetail(p,M));
   if(item.id==='castle'||item.id==='cherry'){const v=craftEntrance(p,p.base,M);append(v);for(const c of v.columns)world.addCapsule([c.x,p.base,c.z],[c.x,p.base+2.6,c.z],.24)}
   const premium=premiumRooms(p,M);append(premium);installArt(group,premium.art);premiumStats={panels:premium.panels,coffers:premium.coffers};for(const v of premium.solid){const c=new THREE.BoxGeometry(v.w,v.h,v.d);c.translate(v.x,v.y,v.z);world.addGeometry(c);solids.push(c)}for(let i=0;i<p.levels;i++){floors.push(p.base+i*p.H);floorLabels.push(item.id==='castle'?ROOM_NAMES[i]:'Nivel '+(i+1))}
   for(const s of p.statues){cyl('stone',s.x,s.y+.1,s.z,.45,.5,.2);cyl('bronze',s.x,s.y+.65,s.z,.19,.32,1.0);cyl('gold',s.x,s.y+1.18,s.z,.10,.19,.22)}
   if(item.id==='cherry'){for(const sign of [-1,1]){const x=sign*12,z=-2;world.addCapsule([x,0,z],[x,3.5,z],.45);cyl('wood',x,2,z,.23,.5,4,12);for(let i=0;i<12;i++){const a=i*2.399,rr=1.5+(i%3)*.5;const g=new THREE.IcosahedronGeometry(1.15,1);g.scale(1.6,1,1.4);g.translate(x+Math.cos(a)*rr,4.2+(i%3)*.55,z+Math.sin(a)*rr);geo(g,'blossom')}append(gardenDetail(sign*5,0,10,M))}}
 }else if(['house','shop','workshop'].includes(item.type)){
   const w=b.w,d=b.d,h=b.h*.72,door=Math.min(2.5,w*.22);cube('wood',0,.06,0,w,.12,d,true);
   cube('plaster',0,h/2,-d/2,w,h,.24,true);
   for(const sign of [-1,1]){cube('plaster',sign*(w/2-.12),h/2,0,.24,h,d,true);cube('plaster',sign*(w+door)/4,h/2,d/2,(w-door)/2,h,.24,true);cube('darkwood',sign*(door/2+.1),h/2,d/2,.20,h,.28,true);cube('darkwood',sign*(w/2-.12),h/2,d/2,.27,h,.28);cube('darkwood',sign*(w/2-.12),.34,0,.26,.28,d+.05)}
   cube('wood',0,h-.13,d/2,door+.2,.26,.30,true);roof({x:0,y:h,z:0,w:w+2,d:d+2,h:1.4,iw:w*.3,id:.18,top:true});
   if(item.type!=='house'){roof({x:0,y:2.4,z:d/2+1.3,w:w*.84,d:2.9,h:.55,iw:w*.7,id:.18,top:true});for(const sign of [-1,1])cube('wood',sign*w*.34,1.2,d/2+2.1,.16,2.4,.16,true)}
   append(smallHouse(b,0,M));for(const sign of [-1,1])for(let z=-d/2+1.1;z<d/2-1;z+=1.7){cube('darkwood',sign*(w/2-.24),h*.5,z,.25,h,.25);cube('wood',0,h-.18,z,w-.3,.25,.24);cube('tatami',sign*(w/2-1.65),.145,z,1.65,.05,1.56);cube('darkwood',sign*(w/2-1.65),.173,z-.77,1.65,.015,.045)}if(item.id==='house'){cube('darkwood',0,.35,-d/2+1.4,2.4,.7,1.05,true);cube('wood',0,.73,-d/2+1.4,2.55,.08,1.15)}floors.push(.12);floorLabels.push('Interior');
   if(item.id==='workshop'){cube('stone',-w*.3,.5,-d*.28,1.7,1,1.6,true);cube('black',-w*.3,1.1,-d*.28,.9,.24,.55,true);cube('wood',w*.28,.6,-d*.24,1.8,1.2,.85,true)}
 }else if(item.id==='gate'){
   for(const s of [-1,1]){cube('stone',s*5.6,.3,0,1.4,.6,1.4,true);cube('vermilion',s*5.6,2.4,0,1,4.8,1,true)}
   cube('darkwood',0,4.6,0,12.6,.65,1.3,true);roof({x:0,y:5,z:0,w:14,d:5,h:2.1,iw:6,id:.18,top:true},true);append(gateDetail({x:0,z:0,rot:0},0,M));
 }else if(item.id==='torii'){
   for(const s of [-1,1]){cyl('stone',s*2.2,.28,0,.4,.47,.56,14,true);cyl('vermilion',s*2.2,2.6,0,.24,.30,4.9,18,true)}
   cube('vermilion',0,3.7,0,5.5,.33,.36,true);cube('vermilion',0,4.95,0,6.3,.45,.6,true);cube('darkwood',0,5.24,0,6.8,.18,.8);cube('gold',0,4.32,0,.55,.65,.25)
 }else if(item.id==='bridge'){
   const br={a:-12,b:12,z:0,w:6,sacred:true};const deck=(_,x)=>.12+1.6*Math.sin(Math.PI*(x+12)/24);
   for(let i=0;i<48;i++){const x=-12+(i+.5)*.5,y=deck(br,x);cube('wood',x,y-.10,0,.51,.20,6,true);for(const sign of [-1,1])if(i%4===0)cube('vermilion',x,y+.4,sign*2.9,.16,.9,.16,true)}
   append(bridgeDetail(br,deck,M));spawn=[-15,0,0];
 }else if(item.id==='garden'){
   cube('stone',0,.05,0,16,.10,14,true);cyl('water',0,.12,0,4,4,.06,48);for(let i=0;i<16;i++){const a=i*Math.PI/8,g=new THREE.DodecahedronGeometry(.65,0);g.scale(1,.7,1);g.translate(Math.cos(a)*4.6,.35,Math.sin(a)*4.6);geo(g,'stone')}
   for(const s of [-1,1]){append(gardenDetail(s*6,0,3,M));for(let i=0;i<3;i++){const x=s*(5+i*.5),z=-3+i*2;cyl('wood',x,1.25,z,.13,.24,2.5);for(let j=0;j<5;j++){const g=new THREE.IcosahedronGeometry(.85,1);g.translate(x+Math.cos(j*1.4)*.65,2.6+(j%2)*.45,z+Math.sin(j*1.4)*.65);geo(g,j%2?'leaf':'blossom')}}}
 }else if(item.id==='accessory'){append(gardenDetail(0,0,0,M));spawn=[0,0,4]}
 for(const [k,gs] of boxBatches){const g=mergeGeometries(gs,false);if(!g)throw Error('batch '+k);geo(g,k);for(const q of gs)q.dispose()}for(const k of ['wood','darkwood','tatami','plaster','stone'])M[k].map=surfaceTexture(k);group.traverse(mesh=>{if(mesh.isMesh){mesh.castShadow=true;mesh.receiveShadow=true;const k=mesh.material.name;if(M[k]?.map===mesh.material.map&&mesh.material.map)finishGeometry(mesh.geometry,k);if(mesh.geometry.attributes.aTint&&!mesh.geometry.attributes.color){const a=mesh.geometry.attributes.aTint,ao=mesh.geometry.attributes.aAO,colors=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){const v=(.74+.26*a.getX(i))*(.55+.45*(ao?.getX(i)??1));colors[i*3]=colors[i*3+1]=colors[i*3+2]=v}mesh.geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));mesh.material.vertexColors=true}}});group.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(group);let tris=0,meshes=0;group.traverse(m=>{if(m.isMesh){meshes++;tris+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3}});
 return {group,world,solids,floors:[...new Set(floors)],floorLabels,spawn,bounds,tris,meshes,source,premiumStats,foundationOverlapFixed};
}
