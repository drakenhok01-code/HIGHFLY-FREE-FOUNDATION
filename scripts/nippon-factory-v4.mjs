// V4: original Japanese exterior detailing; actual Golden Temple pagoda parts.
import * as THREE from 'three';
import {Acc,xf,cbox,beam,lathe,sweep} from './leon/hall-lib.js';
import {bracketSet} from './leon/hall-bracket.js';
import {rosette,giboshi,monCrest} from './leon/hall-orn.js';
import {roofPoint} from './hf-architecture.js';
import {onigawaraGeo,smallBellGeo,suienGeo,masuCoveGeo} from './leon/pagoda-parts.js';
export const HISTORICAL={
 castle:'https://www.mlit.go.jp/tagengo-db/en/R1-00695.html',
 audience:'https://nijo-jocastle.city.kyoto.lg.jp/introduction/highlights/ninomaru/?lang=en',
 dojo:'https://www.tohokukanko.jp/en/attractions/detail_1008737.html',
 pavilion:'https://www.byodoin.or.jp/en/learn/architecture/',
 garden:'https://policies.env.go.jp/national-garden/shinjukugyoen/english/intro/',
 sakura:'https://toji.or.jp/en/inside/index.html',
 anime:'https://demonslayer-anime.com/hta/story/ep01.html'
};
export const LIGHT_RIG={ambient:1.05,hemisphere:1.65,environment:.65,pointCount:4,interiorFill:1.15,exposure:1.16};
export function roomLights(p,kind){const lights=[];for(let i=0;i<p.levels;i++){const r=p.roofs[i],y=p.base+i*p.H;const w=r.w-2.6,d=r.d-2.6;for(const sign of [-1,1])lights.push({x:sign*w*.22,y:y+p.H*.69,z:0,intensity:72,range:Math.max(12,w*.7),floor:y,role:'base'});if(kind!=='dojo')lights.push({x:0,y:y+Math.min(2.45,p.H*.68),z:-d/2+2.3,intensity:90,range:13,floor:y,role:'altar'});else lights.push({x:0,y:y+2.7,z:-d*.25,intensity:72,range:14,floor:y,role:'kamiza'});}return lights}
export function goldenExterior(p,M,kind){const acc=new Acc(),g=new THREE.Group(),ceremonial=['pagoda','pavilion','cherry'].includes(kind),red=ceremonial?M.vermilion:M.wood,m={red,redA:red,redDark:M.darkwood,gold:M.gold,goldB:M.gold,bkt:red,granite:M.stone,black:M.black};
const a=acc.m(red),dark=acc.m(M.darkwood),gold=acc.m(M.gold),tile=acc.m(M.roof),bronze=acc.m(M.bronze);let brackets=0,rafters=0,ornaments=0;
function mesh(geo,mat,x,y,z,yaw=0,scale=1){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.y=yaw;o.scale.setScalar(scale);g.add(o)}
for(let i=0;i<p.roofs.length;i++){const r=p.roofs[i],w=r.w-2.6,d=r.d-2.6,base=p.base+i*p.H;for(let side=0;side<4;side++){const yaw=side*Math.PI/2,len=side%2?d:w,n=Math.max(3,Math.ceil(len/(kind==='pagoda'?1.35:2.2))),count=Math.ceil(len/.50);const loc=(u,t)=>roofPoint(r,side,u,t);
const edge=Array.from({length:25},(_,j)=>{const q=loc(j/24,.025);return [q[0],q[1]-.20,q[2]]});sweep(dark,edge,[[-.10,-.12],[.10,-.12],[.10,.12],[-.10,.12]],{closed:true,caps:true});
for(let j=0;j<=count;j++){const u=j/count,A=loc(u,.025),B=loc(u,.35);beam(a,[A[0],A[1]-.19,A[2]],[B[0],B[1]-.20,B[2]],.12,.15,.012);rafters++}
for(let j=0;j<=n;j++){const u=j/n,P=loc(u,.15),Q=loc(u,.39);const x=P[0]*.68+Q[0]*.32,z=P[2]*.68+Q[2]*.32;const y=P[1]-.52;bracketSet(acc,m,xf([x,y,z],yaw,0,0,kind==='pagoda'?.50:.38),'demitsudo');brackets++;if(ceremonial)rosette(gold,xf([P[0],P[1]-.34,P[2]],yaw),.095,6,.024)}
const corner=loc(0,.025);if(kind==='pagoda'){mesh(smallBellGeo(),M.bronze,corner[0],corner[1]-.22,corner[2],yaw,.90);mesh(onigawaraGeo(),M.roof,corner[0]*.97,corner[1]+.14,corner[2]*.97,yaw,.75);ornaments+=2;}
}
// Pagoda balustrades sit under the eave, decorative; no fake balcony access.
if(kind==='pagoda'&&i>0){for(const s of [-1,1]){const z=s*(d/2+.08);beam(a,[-w/2,base+.74,z],[w/2,base+.74,z],.12,.13,.016);beam(a,[-w/2,base+.21,z],[w/2,base+.21,z],.10,.12,.012);for(let j=0;j<=Math.ceil(w/1.05);j++){const x=-w/2+w*j/Math.ceil(w/1.05);cbox(dark,xf([x,base+.40,z]),.055,.41,.055,.009)}}}
}
if(kind==='pagoda'){const r=p.roofs.at(-1);mesh(suienGeo(1.45,.55),M.gold,0,r.y+r.h+5.55,0,0,1);mesh(suienGeo(1.45,.55),M.gold,0,r.y+r.h+5.55,0,Math.PI/2,1);ornaments+=2}
g.add(acc.build('Golden eave joinery'));return {group:g,brackets,rafters,ornaments}}
export function dojoArena({cube,kit,M,p,world}){const y=p.base,w=Math.min(13,p.w-6),d=Math.min(8,p.d-5),z=.35;cube('wood',0,y+.037,z,w,.074,d,true);for(const s of [-1,1]){cube('darkwood',s*w/2,y+.082,z,.065,.014,d);cube('darkwood',0,y+.082,z+s*d/2,w,.014,.065)}const a=new Acc(),g=a.m(M.bronze);monCrest(g,xf([0,y+.091,z],0,-Math.PI/2),.43,.06); // visible floor emblem, no collision
for(const s of [-1,1]){cube('darkwood',s*(p.w/2-1.4),y+.25,0,1.0,.5,3.8,true);cube('wood',s*(p.w/2-1.4),y+.53,0,1.07,.06,3.9);kit.prop('lamp',s*(w/2+.8),y,-d/2-.4,.95)}return {group:a.build('Dojo crest'),arena:{w,d,y:y+.074,z}}}
