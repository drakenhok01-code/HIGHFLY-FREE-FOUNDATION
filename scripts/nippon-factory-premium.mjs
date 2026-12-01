// NIPPON V2: historically informed original interiors and surface materials.
// Himeji timber structure: https://www.mlit.go.jp/tagengo-db/en/R1-00695.html
// Ninomaru audience rooms: https://nijo-jocastle.city.kyoto.lg.jp/introduction/highlights/ninomaru/?lang=en
import * as THREE from 'three';
import {Acc,xf,cbox,lathe,beam,sweep} from './leon/hall-lib.js';
import {rosette,giboshi} from './leon/hall-orn.js';
import {peony,cloud} from './leon/hall-carve.js';
import {paintedScreen} from './hf-art.js';
export const ROOM_NAMES=['Recepción de los clanes','Armería y guardia','Archivo del Shogun','Consejo de los daimyō','Salón del Fénix'];
// Deterministic hand-crafted wood/tatami/plaster texture, no third-party image assets.
export function surfaceTexture(kind){const n=128,a=new Uint8Array(n*n*4);let seed=8382;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v;if(kind==='wood'||kind==='darkwood'){const grain=Math.sin(x*.57+Math.sin(y*.067)*2.2)+.45*Math.sin(x*1.7+Math.sin(y*.038)*3);v=216+grain*14+(rand()-.5)*12;if(x%32===0)v*=.77}else if(kind==='tatami'){v=222+((x+y)%2)*14+Math.sin(y*2.6)*6+(rand()-.5)*10}else{v=237+(rand()-.5)*15+Math.sin(x*.3+y*.15)*4}const j=(y*n+x)*4;a[j]=a[j+1]=a[j+2]=Math.max(0,Math.min(255,v));a[j+3]=255}const t=new THREE.DataTexture(a,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t}
export function finishGeometry(g,k){if(!['wood','darkwood','tatami','plaster','stone'].includes(k))return;const pos=g.attributes.position,nor=g.attributes.normal;if(!nor)return;const u=new Float32Array(pos.count*2),f=k==='tatami'?.85:k==='plaster'?.30:k==='stone'?.52:.48;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=Math.abs(nor.getX(i)),b=Math.abs(nor.getY(i)),c=Math.abs(nor.getZ(i));u[i*2]=(a>b&&a>c?z:x)*f;u[i*2+1]=(b>=a&&b>=c?z:y)*f}g.setAttribute('uv',new THREE.BufferAttribute(u,2))}
export function premiumRooms(p,M){const acc=new Acc(),gold=acc.m(M.gold),dark=acc.m(M.darkwood),wood=acc.m(M.wood),paper=acc.m(M.paper),red=acc.m(M.vermilion),bronze=acc.m(M.bronze),black=acc.m(M.black),tatami=acc.m(M.tatami),art=[],solid=[];let panels=0,coffers=0;
const bx=(m,x,y,z,w,h,d,c=.016)=>cbox(m,xf([x,y,z]),w/2,h/2,d/2,c);
const sbox=(m,x,y,z,w,h,d)=>{bx(m,x,y,z,w,h,d);solid.push({x,y,z,w,h,d})};
function mat(x,y,z,w,d){bx(tatami,x,y+.025,z,w,.05,d,.008);for(const s of [-1,1])bx(dark,x+s*(w/2-.035),y+.052,z,.06,.009,d,.002)}
function screen(x,y,z,w,h,theme,yaw=0){const X=xf([x,y,z],yaw);cbox(dark,X,w/2+.07,h/2+.07,.055,.014);const nx=Math.sin(yaw),nz=Math.cos(yaw);art.push({x:x+nx*.061,y,z:z+nz*.061,w,h,theme,yaw});for(const s of [-1,1]){const xx=x+Math.cos(yaw)*s*w/2,zz=z-Math.sin(yaw)*s*w/2;cbox(gold,xf([xx,y,zz],yaw),.032,h/2,.065,.006)}panels++}
function lantern(x,y,z){lathe(dark,xf([x,y,z]),[[.24,0],[.28,.06],[.23,.15],[.12,.23]],12);bx(paper,x,y+.45,z,.39,.45,.39);for(const a of [-1,1])for(const b of [-1,1])bx(dark,x+a*.205,y+.45,z+b*.205,.04,.50,.04);lathe(bronze,xf([x,y+.68,z]),[[.31,0],[.28,.08],[.16,.18],[.04,.24]],12);giboshi(gold,xf([x,y+.91,z]),.055,.16,10)}
for(let i=0;i<p.levels;i++){const r=p.roofs[i],w=r.w-(i===p.levels-1?2.8:2.6),d=r.d-(i===p.levels-1?2.8:2.6),y=p.base+i*p.H,h=p.H-.43,ceremonial=p.id==='shogun'?[0,3,4].includes(i):p.id!=='dojo'&&p.type!=='tower',edge=p.z-d/2+.28;
 // Shared structural articulation, robust timber beams, carved metal hardware.
 for(const s of [-1,1]){const x=p.x+s*(w/2-.31);for(let z=p.z-d/2+1;z<p.z+d/2-1;z+=2.4){bx(dark,x,y+h*.5,z,.25,h,.25,.026);rosette(bronze,xf([x-s*.14,y+h-.40,z],-s*Math.PI/2),.09,6,.025)}bx(dark,x,y+h-.17,p.z,.30,.28,d-.30);bx(wood,x,y+.16,p.z,.16,.25,d-.25)}
 for(let z=p.z-d/2+1;z<p.z+d/2-1;z+=2.2){bx(dark,p.x,y+h-.16,z,w-.35,.28,.29,.025);for(const s of [-1,1]){bx(wood,p.x+s*(w/2-.55),y+h-.40,z,.85,.20,.35);if(ceremonial)rosette(gold,xf([p.x+s*(w/2-.55),y+h-.52,z],0,Math.PI/2),.14,6,.035)}}
 if(ceremonial){for(let x=p.x-w/2+.8;x<p.x+w/2-.6;x+=1.65)for(let z=p.z-d/2+.8;z<p.z+d/2-.6;z+=1.65){bx(dark,x,y+h+.015,z,1.56,.08,1.56);bx(red,x,y+h-.04,z,1.37,.06,1.37);bx(wood,x,y+h-.085,z,1.20,.035,1.20);rosette(gold,xf([x,y+h-.112,z],0,Math.PI/2),.23,7,.038);coffers++}
 const theme=p.id==='shogun'?['pine','armor','archive','crane','phoenix'][i]:'sakura';
 const count=Math.max(2,Math.floor((w-3)/2.35));for(let j=0;j<count;j++){const x=p.x+(j-(count-1)/2)*2.35;screen(x,y+1.38,edge,2.25,2.35,theme);bx(dark,x,y+2.78,edge,2.27,.43,.20);peony(gold,xf([x,y+2.78,edge+.13]),0,0,.20,.045,7)}
 // side mats, preserving the existing central stair lanes.
 for(const s of [-1,1])for(let z=p.z-d/2+2.4;z<p.z+d/2-2;z+=1.83){const x=p.x+s*(w/2-2.7);mat(x,y,z,1.64,1.78);if(z<edge+4)lantern(x-s*.6,y,z)}
 }else{for(const s of [-1,1]){const x=p.x+s*(w/2-.50);for(let z=p.z-d/2+2;z<p.z+d/2-2;z+=2.0){bx(wood,x,y+1.3,z,.21,2.3,1.55);for(let j=0;j<5;j++){bx(dark,x-s*.16,y+.45+j*.37,z,.24,.12,1.4);for(const a of [-1,1])bx(wood,x-s*.22,y+.45+j*.37,z+a*.48,.26,.16,.12)}if(i===1&&p.id==='shogun')for(let j=0;j<3;j++){const zz=z-.48+j*.48;bx(dark,x-s*.34,y+1.1,zz,.08,1.6,.09);bx(bronze,x-s*.35,y+1.76,zz,.12,.35,.10)}}}}
 if(p.id==='shogun'&&i===4){const z=edge+2.2;const width=Math.min(8,w-5);sbox(wood,p.x,y+.19,z,width,.38,3.2);for(let x=p.x-width/2+.86;x<p.x+width/2;x+=1.72)mat(x,y+.38,z,1.65,2.9);sbox(dark,p.x,y+.69,z-.64,2.3,.62,1.40);bx(gold,p.x,y+1.03,z-.64,2.4,.08,1.46);bx(red,p.x,y+1.39,z-1.08,1.7,.65,.22);for(const s of [-1,1]){bx(gold,p.x+s*.92,y+1.15,z-.65,.15,.5,1.25);lantern(p.x+s*(width/2-.6),y+.38,z)}}
 if(p.id==='shogun'&&i===2){for(const s of [-1,1])for(let z=edge+2;z<p.z-1;z+=1.6){const x=p.x+s*(w/2-1.8);sbox(dark,x,y+1.1,z,.54,2.2,1.36);for(let j=0;j<4;j++){bx(wood,x,y+.33+j*.48,z,.65,.07,1.42);for(let k=0;k<5;k++)bx(k%2?red:paper,x,y+.48+j*.48,z-.48+k*.24,.43,.21,.17)}}}
 if(p.id==='dojo'){for(const s of [-1,1])for(let j=0;j<3;j++){const z=p.z-d/2+2.3+j*1.8,x=p.x+s*(w/2-1);bx(dark,x,y+.8,z,.44,1.5,1.55);for(let q=0;q<3;q++)bx(wood,x-s*.30,y+.45+q*.38,z,.36,.07,1.42)}screen(p.x,y+1.65,edge,3.7,2.2,'pine')}
}
return {group:acc.build('Nippon premium interior'),art,solid,panels,coffers}}
export function installArt(group,records){if(typeof document==='undefined')return;const cache=new Map();for(const r of records){if(!cache.has(r.theme))cache.set(r.theme,new THREE.MeshStandardMaterial({map:paintedScreen(r.theme),roughness:.68,metalness:.10,side:THREE.DoubleSide}));const m=new THREE.Mesh(new THREE.PlaneGeometry(r.w,r.h),cache.get(r.theme));m.position.set(r.x,r.y,r.z);m.rotation.y=r.yaw;group.add(m)}}
