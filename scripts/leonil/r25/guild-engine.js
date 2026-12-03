import {furnishGuild,upperRects,onUpper} from './guild-layout-r18.js';
import {fixture} from './n3-metric-fixtures-r17.js';
import {wallBox} from './n3-context-r122.js';
import {chamberFire,livingFire} from './n3-fire-brand.js';

import * as T from 'three';import {crest as baseCrest,banner as baseBanner} from './emblem.js';

export function create(){const scene=new T.Group(),building=new T.Group(),lower=new T.Group(),upper=new T.Group(),roof=new T.Group(),decor=new T.Group(),actors=new T.Group();building.add(lower,upper,roof,decor);scene.add(building);lower.name='GroundFloor';upper.name='UpperFloor';roof.name='Roof';decor.name='ExteriorDecor';
const m={};for(const [k,c] of Object.entries({stone:0x76757a,stoneA:0x99928b,stoneB:0x595c66,stoneC:0xb4ab9d,mortar:0x4c4a4e,plaster:0xd3bc99,oak:0x97633c,wood:0x5a3826,light:0xb68c56,roof:0x304d62,roofA:0x46677b,roofB:0x577e8e,roofC:0x273d52,iron:0x414854,steel:0xa6b8c5,gold:0xd1a854,copper:0xa36d47,blue:0x354d88,red:0x883749,linen:0xd6c5a2,glass:0x6096a7,green:0x59744f,paper:0xe4c694,leather:0x754e3c,skin:0xc99671,dark:0x33323c,flame:0xffbd56,grass:0x778d65,dirt:0x9a805d})){m[k]=new T.MeshStandardMaterial({color:c,roughness:k==='glass'?.24:['iron','steel','gold','copper'].includes(k)?.5:.87,metalness:['iron','steel','gold','copper'].includes(k)?.60:0,emissive:k==='flame'?0xff7c22:k==='glass'?0x28515c:0,emissiveIntensity:k==='flame'?2.1:k==='glass'?.25:0,side:k==='blue'||k==='red'?T.DoubleSide:T.FrontSide})}
let seed=841;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},pick=a=>a[Math.floor(rnd()*a.length)],PI=Math.PI;
const shape=new T.Shape();shape.moveTo(-.43,-.43);shape.lineTo(.43,-.43);shape.lineTo(.43,.43);shape.lineTo(-.43,.43);shape.closePath();const bevel=new T.ExtrudeGeometry(shape,{depth:.86,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:1});bevel.translate(0,0,-.43);
const geo={b:new T.BoxGeometry(1,1,1),v:bevel,c:new T.CylinderGeometry(1,1,1,12),s:new T.SphereGeometry(1,10,7),cone:new T.ConeGeometry(1,1,10),torus:new T.TorusGeometry(1,.08,6,24)};
const batches=new Map(),dummy=new T.Object3D(),solids=[],zones=[],lamps=[];
function P(g,k,x,y,z,a,b,c,p=lower,rx=0,ry=0,rz=0){if(n3Active)p=n3Active;if(a<=0||b<=0||c<=0)return;const id=[g,k,p.uuid].join('|');if(!batches.has(id))batches.set(id,{g,k,p,ms:[]});dummy.position.set(x,y,z);dummy.scale.set(a,b,c);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();batches.get(id).ms.push(dummy.matrix.clone())}
const B=(k,x,y,z,a,b,c,p=lower,ry=0,rz=0)=>P('b',k,x,y,z,a,b,c,p,0,ry,rz);
const V=(k,x,y,z,a,b,c,p=lower,ry=0,rz=0)=>P('v',k,x,y,z,a,b,c,p,0,ry,rz);
const C=(k,x,y,z,r,h,p=lower)=>P('c',k,x,y,z,r,h,r,p);
const S=(k,x,y,z,a,b,c,p=lower)=>P('s',k,x,y,z,a,b,c,p);
function solid(x,z,w,d,y=0,h=3){solids.push({x,z,w,d,y,h})}
function beam(a,b,w,d,k='wood',p=lower){const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),M=A.clone().addScaledVector(D,.5),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize()));P('v',k,M.x,M.y,M.z,w,D.length(),d,p,e.x,e.y,e.z)}
function tube(pts,r,k,p){const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(x=>new T.Vector3(...x))),24,r,6,false),o=new T.Mesh(g,m[k]);o.castShadow=k!=='glass';o.receiveShadow=true;p.add(o)}
function extr(sh,dep,k,x,y,z,ry=0,p=lower){const o=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:1}),m[k]);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o)}
function loc(x,z,u,v,ry){return[x+u*Math.cos(ry)+v*Math.sin(ry),z-u*Math.sin(ry)+v*Math.cos(ry)]}
function masonry(x,z,w,y,h,ry=0,p=lower){wallBox(building,x,y+h/2,z,w,h,.39,ry);B('mortar',x,y+h/2,z,w,h,.39,p,ry);let nx=Math.ceil(w/1.0),ny=Math.ceil(h/.48);for(let j=0;j<ny;j++){let a=w/nx,shift=(j%2)*a/2;for(let i=-1;i<=nx;i++){const l=Math.max(-w/2,-w/2+i*a+shift),r=Math.min(w/2,-w/2+(i+1)*a+shift);if(r-l<.08)continue;for(const s of [-1,1]){const [X,Z]=loc(x,z,(l+r)/2,s*.205,ry);V(pick(['stone','stone','stoneA','stoneB','stoneC']),X,y+(j+.5)*h/ny,Z,r-l-.028,h/ny-.028,.11,p,ry)}}}}
function panel(x,z,w,y,h,ry=0,p=lower){if(h<=0)return;wallBox(building,x,y+h/2,z,w,h,.35,ry);B('plaster',x,y+h/2,z,w,h,.35,p,ry);V('oak',x,y+.10,z,w,.18,.48,p,ry);V('oak',x,y+h-.10,z,w,.18,.48,p,ry)}
function wallSeg(x,z,w,y,h,ry=0,p=lower,collision=true){if(w<=0)return;const st=Math.min(1.12,h);masonry(x,z,w,y,st,ry,p);if(h>st)panel(x,z,w,y+st,h-st,ry,p);if(collision)solid(x,z,ry? .48:w,ry?w:.48,y,h)}
function post(x,z,y,h,p=lower){V('stoneB',x,y+.22,z,.64,.44,.64,p);V('stoneC',x,y+.49,z,.52,.13,.52,p);V('wood',x,y+.53+(h-.53)/2,z,.35,h-.53,.37,p);V('oak',x,y+h-.10,z,.53,.20,.53,p)}
function arch(x,z,y,w,h,ry=0,p=lower){const r=w/2,straight=h-r;for(const u of [-r-.11,r+.11]){const [X,Z]=loc(x,z,u,0,ry);V('stoneA',X,y+straight/2,Z,.23,straight,.55,p,ry)}for(let i=0;i<13;i++){const a=(i+.5)*PI/13,[X,Z]=loc(x,z,(r+.10)*Math.cos(a),0,ry);V('stoneC',X,y+straight+(r+.10)*Math.sin(a),Z,.24,(r+.1)*PI/13*.95,.56,p,ry,a-PI/2)}}
Object.assign(m.glass,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,roughness:.18,metalness:0,emissiveIntensity:0});
function window(x,z,w,y,h,ry=0,p=lower){const depth=.14;for(const u of [-w/2,w/2]){const [X,Z]=loc(x,z,u,0,ry);V('oak',X,y+h/2,Z,.16,h+.16,.49,p,ry)}for(const yy of [y,y+h])V('oak',x,yy,z,w+.20,.17,.48,p,ry);V('glass',x,y+h/2,z,w-.12,h-.16,depth,p,ry);V('iron',x,y+h/2,z,.065,h-.08,.25,p,ry);V('iron',x,y+h*.5,z,w-.08,.065,.25,p,ry);V('stoneC',x,y-.07,z,w+.35,.18,.67,p,ry)}
function spanWall(x,z,w,y,h,ry,open,p=lower){const a=-w/2,b=w/2;let last=a;for(const o of open.sort((a,b)=>a.u-b.u)){const l=o.u-o.w/2,r=o.u+o.w/2;if(l>last){const [X,Z]=loc(x,z,(last+l)/2,0,ry);wallSeg(X,Z,l-last,y,h,ry,p)}const [X,Z]=loc(x,z,o.u,0,ry);if(o.kind==='door'){panel(X,Z,o.w,y+o.h,h-o.h,ry,p);arch(X,Z,y,o.w-.20,o.h-.10,ry,p)}else{wallSeg(X,Z,o.w,y,o.y,ry,p);panel(X,Z,o.w,y+o.y+o.h,h-o.y-o.h,ry,p);window(X,Z,o.w-.08,y+o.y,o.h,ry,p);solid(X,Z,ry?.4:o.w,ry?o.w:.4,y+o.y,o.h)}last=r}if(last<b){const [X,Z]=loc(x,z,(last+b)/2,0,ry);wallSeg(X,Z,b-last,y,h,ry,p)}}
function lantern(x,y,z,p=lower,light=false){fixture(p,'n3:r17-lantern-wall',x,y,z,true);if(light){let l=new T.PointLight(0xffbb77,17,7,2);l.position.set(x,y,z);scene.add(l);lamps.push(l)}}
function tileFloor(p,x,z,w,d,y=0,wood=false){V(wood?'wood':'stoneB',x,y-.17,z,w,.32,d,p);const sx=wood?.48:.80,sz=wood?2.4:.80,nx=Math.ceil(w/sx),nz=Math.ceil(d/sz);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)V(wood?pick(['oak','light','light']):pick(['stone','stone','stoneA','stoneB']),x-w/2+(i+.5)*w/nx,y-.014,z-d/2+(j+.5)*d/nz,w/nx-.026,.09,d/nz-.026,p)}
function curvedRoof(cx,cz,span,len,eave,rise,ry=0){const W=span/2,L=len/2,Y=u=>eave+rise*(1-u)+.85*u*u*u-.55*u*u;for(const s of [-1,1]){let pos=[],idx=[];for(let j=0;j<=18;j++){const u=j/18;for(const v of [-L,L]){const [X,Z]=loc(cx,cz,s*u*W,v,ry);pos.push(X,Y(u)-.12,Z)}}for(let j=0;j<18;j++){let a=j*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();let mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0x49352c,side:T.DoubleSide,roughness:.9}));mesh.castShadow=true;roof.add(mesh);let nx=Math.ceil(W/.61),nz=Math.ceil(len/.64);for(let j=0;j<nx;j++){let u=(j+.5)/nx,der=(Y(Math.min(1,u+.005))-Y(Math.max(0,u-.005)))/(.01*W);for(let i=0;i<nz;i++){const [X,Z]=loc(cx,cz,s*u*W,-L+(i+.5)*len/nz+((j%2)-.5)*.15,ry);P('v',pick(['roof','roof','roofA','roofB','roofC']),X,Y(u)+.04+(rnd()-.5)*.02,Z,W/nx*1.29,.115,len/nz-.018,roof,0,ry,s*Math.atan(der))}}for(const v of [-L,L]){let pts=[];for(let j=0;j<=15;j++){let u=j/15,[X,Z]=loc(cx,cz,s*u*W,v,ry);pts.push([X,Y(u)+.04,Z])}tube(pts,.17,'oak',roof)}const [a,b]=loc(cx,cz,s*W,-L,ry),[c,d]=loc(cx,cz,s*W,L,ry);beam([a,Y(1)-.06,b],[c,Y(1)-.06,d],.27,.29,'oak',roof)}
let n=Math.ceil(len/.66);for(let i=0;i<n;i++){let [X,Z]=loc(cx,cz,0,-L+(i+.5)*len/n,ry);V(i%3?'copper':'gold',X,Y(0)+.16,Z,.62,.25,len/n-.02,roof,ry)}for(const v of [-L+.65,L-.65]){let sh=new T.Shape();sh.moveTo(-W+.45,eave-.35);for(let i=0;i<=24;i++){let u=-1+i/12;sh.lineTo(u*(W-.45),Y(Math.abs(u))-.17)}sh.lineTo(W-.45,eave-.35);sh.closePath();const [X,Z]=loc(cx,cz,0,v,ry);extr(sh,.20,'plaster',X,0,Z,ry,roof);for(const s of [-1,1]){const [a,b]=loc(cx,cz,s*(W-.45),v,ry);beam([a,eave-.23,b],[X,Y(0)-.25,Z],.21,.23,'wood',roof)}beam([X,eave-.25,Z],[X,Y(0)-.22,Z],.24,.25,'oak',roof);for(const s of [-1,1]){const [a,b]=loc(cx,cz,s*W*.48,v,ry);beam([a,eave+.06,b],[X,Y(0)-.25,Z],.15,.16,'wood',roof)}}}
function banner(x,y,z,w,h,p=lower,ry=0){let sh=new T.Shape();sh.moveTo(-w/2,h/2);sh.lineTo(w/2,h/2);sh.lineTo(w/2,-h*.32);sh.lineTo(0,-h*.52);sh.lineTo(-w/2,-h*.32);sh.closePath();extr(sh,.055,'blue',x,y,z,ry,p);V('gold',x,y+h/2+.06,z,w+.34,.10,.12,p,ry);const [a,b]=loc(x,z,0,-.055,ry);V('gold',a,y+.04,b,.10,h*.43,.08,p,ry);V('gold',a,y+.1,b,w*.48,.105,.08,p,ry,.55);V('gold',a,y+.1,b,w*.48,.105,.08,p,ry,-.55);V('gold',a,y-.30,b,w*.31,.09,.08,p,ry)}
function chair(x,y,z,ry=0,p=lower){V('oak',x,y+.48,z,.62,.14,.62,p,ry);for(const a of [-.24,.24])for(const b of [-.24,.24]){const [X,Z]=loc(x,z,a,b,ry);V('wood',X,y+.23,Z,.10,.46,.10,p)}const [X,Z]=loc(x,z,0,.27,ry);V('wood',X,y+.86,Z,.59,.66,.11,p,ry);V('blue',X,y+.86,Z,.44,.37,.12,p,ry)}
function table(x,y,z,w,d,p=lower,collision=true){V('oak',x,y+.92,z,w,.18,d,p);for(const a of [-w/2+.18,w/2-.18])for(const b of [-d/2+.18,d/2-.18])V('wood',x+a,y+.41,z+b,.15,.82,.15,p);beam([x-w/2+.18,y+.37,z],[x+w/2-.18,y+.37,z],.14,.15,'wood',p);if(collision)solid(x,z,w,d,y,1.1)}
function book(x,y,z,p=lower,ry=0,k='blue'){y=(y>3?3.60:0)+1.0575;V(k,x,y,z,.35,.095,.46,p,ry);V('paper',x,y,z-.22,.30,.065,.025,p,ry)}
function shelf(x,y,z,w,p=lower){for(const xx of [x-w/2,x+w/2])V('wood',xx,y+1.40,z,.16,2.8,.54,p);V('wood',x,y+1.4,z,w,2.8,.10,p);for(let j=0;j<5;j++){V('oak',x,y+.19+j*.58,z-.10,w,.12,.59,p);for(let i=0;i<Math.floor(w/.22);i++){let hh=.25+rnd()*.22;V(pick(['blue','red','leather','green','paper']),x-w/2+.14+i*.22,y+.27+j*.58+hh/2,z-.23,.15+rnd()*.04,hh,.34,p,0,(rnd()-.5)*.09)}}solid(x,z,w,.70,y,2.8)}
function chest(x,y,z,p=lower){V('wood',x,y+.33,z,1.15,.66,.76,p);V('oak',x,y+.70,z,1.19,.18,.78,p);for(const xx of [-.40,.40])V('iron',x+xx,y+.43,z-.395,.11,.72,.06,p);V('gold',x,y+.52,z-.43,.17,.20,.06,p);solid(x,z,1.15,.78,y,.8)}
function bench(x,y,z,w,p=lower){V('oak',x,y+.49,z,w,.14,.52,p);for(const xx of [-w/2+.15,w/2-.15])V('wood',x+xx,y+.22,z,.15,.44,.44,p);solid(x,z,w,.52,y,.6)}
function phoenix(x,y,z,s,p=lower){const sh=new T.Shape();sh.moveTo(0,-1);sh.quadraticCurveTo(-.4,-.35,-1.15,.22);sh.quadraticCurveTo(-1.7,.9,-1.55,1.2);sh.lineTo(-.72,.56);sh.quadraticCurveTo(-.26,.65,0,1.20);sh.quadraticCurveTo(.26,.65,.72,.56);sh.lineTo(1.55,1.2);sh.quadraticCurveTo(1.7,.9,1.15,.22);sh.quadraticCurveTo(.4,-.35,0,-1);sh.closePath();const o=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:1}),m.gold);o.position.set(x,y,z);o.scale.setScalar(s);o.castShadow=true;p.add(o);P('torus','gold',x,y+.1,z+.08,1.72*s,1.72*s,1.72*s,p)}
function shield(x,y,z,p=lower){const sh=new T.Shape();sh.moveTo(-.35,.43);sh.quadraticCurveTo(0,.58,.35,.43);sh.lineTo(.29,-.18);sh.quadraticCurveTo(.19,-.4,0,-.53);sh.quadraticCurveTo(-.19,-.4,-.29,-.18);sh.closePath();extr(sh,.09,'iron',x,y,z,0,p);S('gold',x,y,z-.035,.13,.13,.07,p)}
function scroll(x,y,z,p=lower){y=(y>3?3.60:0)+1.075;P('c','paper',x,y,z,.085,.43,.085,p,0,0,PI/2);V('red',x,y,z,.075,.13,.13,p)}

let n3Active=null;const n3Objects=[],n3Counts={};
function n3Register(g,name,kind='prop'){if(!g||g.userData.editId)return g;const n=n3Counts[name]=(n3Counts[name]||0)+1;g.name=name+' '+n;g.userData.editId='n3:'+name+':'+n;g.userData.proxies=[];g.userData.kind=kind;n3Objects.push(g);return g}
function n3Group(name,fn,parent,kind='prop'){return function(...a){if(n3Active)return fn(...a);const g=n3Register(new T.Group(),name,kind);g.userData.n3Args=a.filter(x=>['number','string','boolean'].includes(typeof x));if(name==='Mesa')g.userData.n3GuildTable=true;if(name==='Silla')g.userData.n3Facing=(Number(a[3])||0)+Math.PI;if(name==='Mesa')g.userData.n3Facing=0;parent.add(g);n3Active=g;try{return fn(...a)}finally{n3Active=null}}}
function n3Capture(parent){const add=parent.add.bind(parent);parent.add=function(...nodes){if(n3Active&&nodes.every(n=>n!==n3Active)){n3Active.add(...nodes);return parent}return add(...nodes)}}
function n3Center(g){g.updateWorldMatrix(true,true);const box=new T.Box3().setFromObject(g);if(box.isEmpty())return;const p=box.getCenter(new T.Vector3());p.y=box.min.y;g.parent.worldToLocal(p);for(const c of g.children)c.position.sub(p);g.position.copy(p);g.userData.basePosition=p.toArray();g.updateMatrixWorld(true)}
function crest(...a){return n3Register(baseCrest(...a),'Logo Fénix','sign')}function phoenixBanner(...a){return n3Register(baseBanner(...a),'Estandarte Fénix','sign')}
n3Capture(lower);n3Capture(upper);n3Capture(decor);n3Capture(roof);
table=n3Group("Mesa",table,lower);
chair=n3Group("Silla",chair,lower);
shelf=n3Group("Biblioteca",shelf,lower);
chest=n3Group("Cofre",chest,lower);
bench=n3Group("Banco",bench,lower);
shield=n3Group("Escudo",shield,lower);
// One continuous 25 x 21 metre footprint. Roof hierarchy, not separate buildings.
tileFloor(lower,0,2,24.8,24.6);tileFloor(decor,0,-11.6,5.6,2.6,-.02);for(let i=0;i<4;i++)V('stoneC',0,-.19+i*.035,-13.0+i*.24,5.8,.11,.44,decor);
const h=7.25;
spanWall(0,-10.25,24.8,0,h,0,[{u:-9.6,w:1.7,y:1.8,h:1.9},{u:-5.0,w:2.0,y:1.8,h:2.3},{u:0,w:3.8,h:3.75,kind:'door'},{u:5,w:2,y:1.8,h:2.3},{u:9.6,w:1.7,y:1.8,h:1.9}]);
spanWall(0,14.25,24.8,0,h,0,[{u:-9,w:1.6,y:4.75,h:1.5},{u:-4.2,w:1.5,y:4.75,h:1.5},{u:0,w:1.8,y:4.75,h:1.5},{u:4.2,w:1.5,y:4.75,h:1.5},{u:9,w:1.6,y:4.75,h:1.5}]);
for(const x of [-12.4,12.4])spanWall(x,2,24.5,0,h,PI/2,[{u:-7,w:1.6,y:1.7,h:2.0},{u:-2,w:1.6,y:1.7,h:2.0},{u:3.1,w:1.7,y:1.7,h:2.0},{u:8,w:1.6,y:4.7,h:1.5}]);
for(const x of [-12.35,-7.1,-2.25,2.25,7.1,12.35])for(const z of [-10.34,14.34])post(x,z,0,h);
for(const x of [-12.46,12.46])for(const z of [-6.2,-.2,5.3,10.2])post(x,z,0,h);
for(const z of [-10.51,14.51])for(const y of [1.2,3.9,7.18]){if(z<0&&y<3.8){for(const s of [-1,1])V('oak',s*7.2,y,z,10.1,.23,.52)}else V('oak',0,y,z,25.0,.24,.54)}
for(const x of [-12.56,12.56])for(const y of [1.2,4.02,7.18])V('oak',x,y,2,.52,.24,24.65);
for(const z of [-10.56,14.56])for(const x of [-10.85,-7.25,-3.15,3.15,7.25,10.85]){beam([x-.40,4.05,z],[x+.40,7.06,z],.14,.16,'wood');beam([x+.40,4.05,z],[x-.40,7.06,z],.14,.16,'wood')}
// R12: cerrar los tres frontones traseros bajo la cubierta curva sin tapar ventanas.
for(let i=0;i<124;i++){let a=-12.4+i*.20,b=a+.205,x=(a+b)/2;let y=7.25;for(let [cx,span,eave,rise] of [[0,15.4,7.65,3.35],[-9.75,6.35,7.25,1.85],[9.75,6.35,7.25,1.85]]){let u=Math.abs(x-cx)/(span/2);if(u<=1)y=Math.max(y,eave+rise*(1-u)+.85*u*u*u-.55*u*u-.17)}if(y>7.26)panel(x,14.25,b-a,7.25,y-7.25,0,lower)}
V('oak',0,7.24,14.25,24.8,.23,.49,lower);
// Main roof spans central hall, two integrated side roofs share the same exterior shell.
curvedRoof(0,2,15.4,26.1,7.65,3.35);curvedRoof(-9.75,2,6.35,26.0,7.25,1.85);curvedRoof(9.75,2,6.35,26.0,7.25,1.85);
for(const x of [-7.1,7.1])for(const z of [-8,-1.9,5.85,9,13]){post(x,z,0,7.45);solid(x,z,.44,.44,0,7.45);beam([x,6.4,z],[x+(x<0?1.15:-1.15),7.42,z],.23,.27,'oak')}
for(const z of [-8,-1.9,5.85,9,13]){beam([-7.1,7.43,z],[7.1,7.43,z],.32,.36,'wood',roof);beam([-7.1,7.43,z],[0,10.65,z],.24,.28,'oak',roof);beam([7.1,7.43,z],[0,10.65,z],.24,.28,'oak',roof)}
// Entrance portico, guild crest and projecting curved front roof.
const porchBuild=n3Group('Porche completo',()=>{curvedRoof(0,-11.35,6.15,3.25,4.3,1.15);for(const x of [-2.75,2.75]){post(x,-12.65,0,4.24,decor);solid(x,-12.65,.6,.6,0,4.2);beam([x,3.15,-12.65],[x+(x<0?.7:-.7),4.23,-12.65],.18,.22,'oak',decor);lantern(x,2.88,-12.4,decor,true)}},decor,'porch');porchBuild();
crest(decor,0,6.60,-11.04,1.95,PI,true);for(const x of [-5.05,5.05])phoenixBanner(decor,x,5.15,-10.89,1.48,2.55,PI);
for(const x of [-8.8,8.8]){lantern(x,3.25,-10.60,decor);bench(x,-.02,-11.4,2.8,decor)}
// Chimney at the eastern rear corner, detailed and outside navigable rooms.
for(let j=0;j<22;j++)V(pick(['stone','stoneA','stoneB']),12.98,.25+j*.50,1.9,1.08+(j%2)*.06,.49,1.23,j>13?roof:decor);
for(const y of [6.9,9.2,11.2])V('stoneC',12.98,y,1.9,1.36,.24,1.52,roof);
// Internal wings: two real openings in each divider, no wall in central hall.
for(const x of [-7.1,7.1]){const ranges=[[-10,-5.2],[-2.5,2.0],[5.2,14.03]];for(const [a,b] of ranges)wallSeg(x,(a+b)/2,b-a,0,3.6,PI/2,lower);for(const z of [-3.85,3.6]){arch(x,z,0,2.45,3.20,PI/2);panel(x,z,2.7,3.25,.35,PI/2,lower)}}
 // Rear gallery floor, open atrium to front. Stair rises north from west wing, landing clear.
for(const [a,b,c,d] of upperRects)tileFloor(upper,(a+b)/2,(c+d)/2,b-a,d-c,3.60,true);
const stairX=-10.3,stairStart=-3.8,stairEnd=4.49,stairW=2.05,steps=18,run=(stairEnd-stairStart)/steps;
for(let i=0;i<steps;i++){let y=(i+1)*.2,z=stairStart+(i+.5)*run;V('light',stairX,y-.10,z,stairW,.20,run+.025,lower);V('oak',stairX,y-.025,z-run/2+.025,stairW,.10,.09,lower)}
for(const x of [stairX-stairW/2-.10,stairX+stairW/2+.10]){beam([x,.90,stairStart],[x,4.55,stairEnd],.13,.17,'oak');for(let i=0;i<=6;i++){let z=stairStart+i*(stairEnd-stairStart)/6,y=i*.6;V('wood',x,y+.47,z,.12,.94,.12,lower)}solid(x,(stairStart+stairEnd)/2,.15,stairEnd-stairStart,0,4.5)}
// Continuous upper railing excludes exact stair arrival opening.
function rail(a,b,c,d){beam([a,4.58,b],[c,4.58,d],.14,.18,'oak',upper);let n=Math.ceil(Math.hypot(c-a,d-b)/.58);for(let i=0;i<=n;i++)V('wood',a+(c-a)*i/n,4.09,b+(d-b)*i/n,.11,.97,.11,upper);solid((a+c)/2,(b+d)/2,Math.max(.16,Math.abs(c-a)),Math.max(.16,Math.abs(d-b)),3.6,1.05)}
rail(-7.2,-.6,7.2,-.6);rail(-7.2,-7.65,-7.2,-.6);rail(7.2,-7.65,7.2,-.6);rail(-12,-7.65,-7.2,-7.65);rail(7.2,-7.65,12,-7.65);rail(-9.15,-.6,-9.15,4.49);rail(-11.45,-.6,-11.45,4.49);rail(-11.45,-.6,-9.15,-.6);
// Upper rooms: doors open toward the shared gallery. Ground beneath remains available.
for(const [a,b] of [[-12,-9.55],[-6.85,-1.45],[1.45,6.75],[9.45,12]])wallSeg((a+b)/2,6.58,b-a,3.60,3.43,0,upper);
for(const [x,w] of [[-8.2,2.7],[0,2.9],[8.1,2.7]]){arch(x,6.58,3.60,w-.12,2.64,0,upper);panel(x,6.58,w,6.32,.71,0,upper)}
for(const x of [-4.2,4.2])wallSeg(x,10.30,7.40,3.60,3.43,PI/2,upper);
for(const x of [-8.2,0,8.1]){V('oak',x,6.45,6.31,1.65,.36,.14,upper);lantern(x+1.75,5.55,6.30,upper)}
// Quest wall in eastern wing, with approach and actual information point.
V('wood',11.93,2.00,-6.5,.20,2.35,4.15);V('oak',11.79,2.02,-6.5,.12,2.10,3.91);
for(let i=0;i<10;i++){let z=-8.05+(i%5)*.74,y=1.55+Math.floor(i/5)*.92;V('paper',11.70,y,z,.045,.68,.53,lower,0,0);S('gold',11.67,y+.29,z,.04,.04,.04)}
V('oak',11.68,3.20,-6.5,.28,.22,4.4);solid(11.85,-6.5,.30,4.15,0,3.3);lantern(11.74,3.5,-6.5,lower,true);

// Eastern rest alcove, hearth and seating.
V('stoneB',11.86,.25,1.9,.75,.5,2.7);masonry(12.05,1.9,2.5,.50,1.8,PI/2);V('wood',11.55,2.4,1.9,.64,.23,2.8);V('dark',11.63,.88,1.9,.26,.8,1.25);for(let j=0;j<8;j++)S(j%2?'flame':'wood',11.49,.66+rnd()*.18,1.44+j*.12,.13,.17,.14);solid(11.8,1.9,.9,2.7,0,2.6);chamberFire(lower,11.34,.50,1.9,.58,false);

const guildDimensions=furnishGuild({lower,upper,decor,register:(o,n,k)=>n3Register(o,'R18 '+n,k),solid,zone:zones,crest,banner:phoenixBanner});
// Preview NPCs are decorative original meshes, no SOURCE redistribution.
function npc(x,z,y,cloth,role){const g=new T.Group();g.position.set(x,y,z);g.name=role;actors.add(g);function sm(k,gg,x,y,z,a,b,c){const q=new T.Mesh(geo[gg],m[k]);q.position.set(x,y,z);q.scale.set(a,b,c);q.castShadow=true;g.add(q)}for(const a of [-.17,.17]){sm('wood','b',a,.13,0,.24,.26,.32);sm('dark','v',a,.43,0,.23,.40,.23)}sm(cloth,'v',0,.93,0,.66,.64,.37);sm('leather','b',0,.71,-.18,.64,.12,.09);sm('skin','s',0,1.45,0,.25,.28,.23);sm('wood','s',0,1.58,.02,.25,.15,.23);for(const a of [-.42,.42]){sm(cloth,'v',a,.99,0,.21,.39,.23);sm('skin','s',a,.76,-.02,.12,.15,.12)}return g}
const npcs=[];
// Static geometry batches for mobile. NPCs excluded from GLB.
for(const {g,k,p,ms} of batches.values()){const o=new T.InstancedMesh(geo[g],m[k],ms.length);ms.forEach((v,i)=>o.setMatrixAt(i,v));o.instanceMatrix.needsUpdate=true;o.castShadow=o.receiveShadow=true;p.add(o)}
for(const g of n3Objects)if(g.userData.kind!=='sign'&&!g.userData.n3MetricFixed)n3Center(g);
// Semantic points and floor connectivity. Collision proxies are conservative rectangular bounds.
zones.push({name:'Recepción',x:0,z:6.3,y:0,desc:'Punto previsto para aceptar y entregar misiones.'},{name:'Tablón de misiones',x:10.7,z:-6.5,y:0,desc:'Punto previsto para consultar encargos del gremio.'},{name:'Trofeos',x:-10,z:-7.5,y:0,desc:'Exhibición de recompensas y logros.'},{name:'Sala táctica',x:9.7,z:4.5,y:0,desc:'Planificación de expediciones.'},{name:'Archivo',x:-8.2,z:7.5,y:3.6,desc:'Consulta de registros y expediciones.'},{name:'Sala de reuniones',x:0,z:7.55,y:3.6,desc:'Reuniones de grupos de aventureros.'},{name:'Maestro del gremio',x:8.1,z:7.55,y:3.6,desc:'Punto previsto para misiones especiales.'});

return {root:building,scene,doors:[{"id":"main","label":"puerta principal","x":0,"z":-10.25,"w":3.45,"h":3.48,"y":0,"sign":1},{"id":"archive","label":"archivo","x":-8.2,"z":6.58,"w":2.4,"h":2.49,"y":3.6,"sign":-1},{"id":"meeting","label":"reuniones","x":0,"z":6.58,"w":2.55,"h":2.49,"y":3.6,"sign":-1},{"id":"master","label":"despacho","x":8.1,"z":6.58,"w":2.4,"h":2.49,"y":3.6,"sign":-1}],zones,solid:solids,model:{id:'guild-b',W:25,D:25,H:12,title:'Gremio Supremo',n:2},guildDimensions};}
