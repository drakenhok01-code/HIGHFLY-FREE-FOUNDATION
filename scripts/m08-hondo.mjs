// Native Unsung adapter for the Golden Temple hall. MIT donor at 97fd9ec...
import * as THREE from 'three';
import {UPPER,ALTAR,ceilingRecords,upperRecords,HALL_SCALE,heightMap,keepColumn} from './hf-upper.js';
export const SCALE=HALL_SCALE;
export const HALL_ID='temple';
export const PALETTE={red:[0xa83322,.53,0],redA:[0x8c3428,.6,0],redDark:[0x69251c,.65,0],soffit:[0x4c2018,.68,0],bkt:[0xa53a27,.54,0],gold:[0xe6b34a,.36,.73],goldB:[0xefc563,.32,.8],goldL:[0xdfac47,.43,.7],goldC:[0xf1be55,.39,.75],goldR:[0xb37b32,.56,.63],black:[0x29211e,.42,0],tile:[0x47505a,.56,.08],plaster:[0xe3dbca,.88,0],granite:[0x92918c,.9,0],graniteMoss:[0x727c65,.92,0],stone:[0xa6a29a,.85,0],woodX:[0x855a38,.62,0],woodZ:[0x805538,.63,0],woodDark:[0x4b3022,.64,0],bronze:[0x977b43,.52,.65],panel:[0x642920,.62,0],intFloor:[0x68432d,.48,0],intWall:[0x783725,.53,0],intPlaster:[0xcfc5ae,.85,0],intCeil:[0x492d20,.64,0],tatami:[0xb7ac7c,.95,0]};
export function hallMaterials(){return Object.fromEntries(Object.entries(PALETTE).map(([k,[color,roughness,metalness]])=>{const m=new THREE.MeshStandardMaterial({color,roughness,metalness,side:THREE.DoubleSide});m.name='goldenhondo_'+k;return [k,m]}))}
export function hallSpec(b,terrain){return {id:HALL_ID,x:b.x,z:b.z,y:terrain.heightAt(b.x,b.z),s:SCALE}}
export function hallCollision(h,world,terrain){const s=h.s,solids=[];function box(x,y,z,w,a,d){const low=heightMap(y-a/2),high=heightMap(y+a/2);const g=new THREE.BoxGeometry(w*s,(high-low)*s,d*s);g.translate(h.x+x*s,h.y+(low+high)*s/2,h.z+z*s);world.addGeometry(g);solids.push(g)}
// donor HB dimensions; stair treads + two levels of podium/veranda; central 3 bays open.
box(0,.8,0,36,1.6,27);
for(let i=1;i<=10;i++){const top=i*.16,z=13.5+(10-i)*.31-.31/2+.02;box(0,top/2,z,10,top,.43)}
box(0,2.03,0,30.8,.14,21.8);
for(let j=1;j<=3;j++){const y=1.6+.5*j/3,z=10.9+(4-j)*.28-.14;box(0,(y+1.6)/2,z,9.9,y-1.6,.32)}
for(const x of [-13,13])box(x,5.0,0,.35,5.8,17);
box(0,5.0,-8.5,26,5.8,.34);
for(const x of [-9.9,9.9])box(x,5.0,8.5,6.1,5.8,.35);
for(const x of [-13,-9.2857,-5.5714,-1.8571,1.8571,5.5714,9.2857,13])for(const z of [-8.5,8.5])box(x,4.8,z,.52,5.4,.52);
for(const r of [...ceilingRecords(),...upperRecords()])box(r.x,r.y,r.z,r.w,r.h,r.d);for(const x of [-9,-6,6,9])for(const z of [-5.8,-1.8,2.2])if(keepColumn(x,z))box(x,5.1,z,.48,6,.48);
// roof collision proxies (outer eave slopes), leave front doorway free.
for(const [ex,ez,y0,xi,zi,rise] of [[16.8,12.3,8.55,9.2857,4.8,1.9],[14.6857,10.2,13.95,4.8,.05,7.6]]){const p=[],ix=[];for(let j=0;j<2;j++){const w=j?xi:ex,d=j?zi:ez,y=y0+j*rise;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])p.push(h.x+a*w*s,h.y+heightMap(y)*s,h.z+b*d*s)}for(let k=0;k<4;k++){const a=k,b=(k+1)%4,c=b+4,d=a+4;ix.push(a,d,b,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);world.addGeometry(g);solids.push(g)}
// Altar and railings use matching visual footprints. Veranda front central opening stays clear.
box(ALTAR.x,2.45,ALTAR.z,ALTAR.w,.7,ALTAR.d);for(const x of [-15.3,15.3])box(x,2.52,0,.14,.84,21.7);box(0,2.52,-10.8,30.7,.84,.14);for(const x of [-10.4,10.4])box(x,2.52,10.8,9.8,.84,.14);
return {solids:solids.length,floor:h.y+2.1*s,front:h.z+17.8*s,inside:h.z+5*s,upper:{flights:UPPER.flights.map(f=>({id:f.id,x:h.x+f.x*s,start:h.z+(f.z0+(f.z1<f.z0?.48:-.48))*s,end:h.z+(f.z1<f.z0?UPPER.landingZ:UPPER.exitZ)*s,y0:h.y+heightMap(f.y0)*s,y1:h.y+heightMap(f.y1)*s})),landingZ:h.z+UPPER.landingZ*s}}}
export async function loadHall(h,pipe,adapt,stage){const url=new URL('world/golden-hondo/manifest.json',document.baseURI),meta=await fetch(url).then(r=>{if(!r.ok)throw Error('Golden hall manifest '+r.status);return r.json()});const M=hallMaterials(),meshes=[];let tris=0;for(const f of meta.meshes){const res=await fetch(new URL(f.file,url));if(!res.ok)throw Error('Golden hall geometry '+res.status);const buffer=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=f.vertices,k=f.indices;let off=0;const q=new Int16Array(buffer,off,3*n);off+=6*n;const nor=new Int8Array(buffer,off,3*n);off+=3*n;const tint=new Uint8Array(buffer,off,n);off+=n;const ao=new Uint8Array(buffer,off,n);off+=n;off=(off+3)&~3;const index=new Uint32Array(buffer,off,k),pos=new Float32Array(3*n);for(let i=0;i<pos.length;i++)pos[i]=q[i]/512;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3,true));g.setAttribute('aTint',new THREE.BufferAttribute(tint,1,true));g.setAttribute('aAO',new THREE.BufferAttribute(ao,1,true));g.setIndex(new THREE.BufferAttribute(index,1));g.computeBoundingSphere();const m=new THREE.Mesh(g,adapt(M[f.key],M[f.key].name,g));m.position.set(h.x,h.y,h.z);m.scale.setScalar(h.s);m.updateMatrixWorld(true);pipe.scene.add(m);meshes.push(m);tris+=k/3;await stage('Templo dorado · '+meshes.length+'/'+meta.meshes.length)}return {meshes,tris,meta}}
