// N3 Golden HD: reusable prop generators, doors, sakura and purposeful interiors.
import * as THREE from 'three';
import {Acc,xf,cbox,lathe,sweep,beam} from './leon/hall-lib.js';
import {rosette,giboshi,monCrest} from './leon/hall-orn.js';
import {column} from './leon/hall-body.js';
import {bracketSet} from './leon/hall-bracket.js';
import {buildStoneLantern} from './leon/props-stone.js';
import {buildHangingLantern,buildBell} from './leon/props-hang.js';
import {buildJokoro,buildTsukubai} from './leon/props-plaza.js';
import {Acc as PropAcc,taperTube,mat4} from './leon/props-geo.js';
const TAU=Math.PI*2;
export const CLEARANCE={capsuleHeight:1.82,capsuleDiameter:.72,minDoorWidth:2.2,minDoorHeight:2.6,minAisle:1.6};
function seeded(seed=73){let s=seed;const next=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};return {next,range:(a,b)=>a+(b-a)*next(),int:(a,b)=>Math.floor(a+(b-a+1)*next()),pick:a=>a[Math.floor(next()*a.length)]}}
export function goldenKit(M){const cache=new Map(),lights=[],root=new THREE.Group();
 const local=(name,parts)=>{const g=new THREE.Group();g.name=name;for(const [a,k] of parts){if(!a||!a.n)continue;const m=new THREE.Mesh(a.build(),M[k]);g.add(m)}return g};
 function prop(kind,x,y,z,s=1,yaw=0){let c=cache.get(kind);if(!c){let p;
 if(kind.startsWith('stone')){p=buildStoneLantern(kind.slice(-1));c={g:local(kind,[[p.stone,'stone'],[p.paper,'lanternglow']]),light:p.fireY}}
 else if(kind==='hang'){p=buildHangingLantern();c={g:local(kind,[[p.metal,'bronze'],[p.panel,'lanternglow']]),light:p.lightY}}
 else if(kind==='bell'){p=buildBell();c={g:local(kind,[[p.metal,'bronze']])}}
 else if(kind==='incense'){p=buildJokoro(seeded());c={g:local(kind,[[p.stone,'stone'],[p.metal,'bronze'],[p.ash,'earth'],[p.glow,'lanternglow']])}}
 else if(kind==='basin'){p=buildTsukubai(seeded());c={g:local(kind,[[p.stone,'stone'],[p.bamboo,'wood'],[p.water,'water']])}}
 else{const a=new Acc(),b=a.m(M.bronze),g=a.m(M.gold),w=a.m(M.paper),f=a.m(M.lanternglow),r=a.m(M.vermilion),dark=a.m(M.darkwood);
 if(kind==='candle'){lathe(b,xf([0,0,0]),[[.18,0],[.18,.04],[.06,.1],[.045,.31],[.14,.34],[.13,.39]],20);lathe(w,xf([0,.39,0]),[[.07,0],[.065,.24],[.052,.25]],16);lathe(f,xf([0,.64,0]),[[0,0],[.045,.05],[.035,.12],[0,.19]],12);c={light:.73}}
 if(kind==='lamp'){lathe(dark,xf([0,0,0]),[[.30,0],[.30,.08],[.11,.14],[.09,.65],[.24,.72]],16);lathe(f,xf([0,.72,0]),[[.21,0],[.25,.10],[.25,.37],[.20,.46]],20);for(let j=0;j<8;j++){let t=j*TAU/8;cbox(b,xf([Math.cos(t)*.247,.95,Math.sin(t)*.247],t),.018,.24,.018,.005)}lathe(b,xf([0,1.18,0]),[[.31,0],[.28,.07],[.11,.20],[.04,.25]],20);giboshi(g,xf([0,1.43,0]),.055,.13,12);c={light:.94}}
 if(kind==='garland'){const pts=Array.from({length:33},(_,i)=>{const t=i/32;return [(t-.5)*3,-.5*Math.sin(Math.PI*t),0]});sweep(g,pts,[[-.025,-.025],[.025,-.025],[.025,.025],[-.025,.025]],{closed:true,caps:true});for(let i=0;i<13;i++){const t=i/12,x=(t-.5)*3,yy=-.5*Math.sin(Math.PI*t);rosette(g,xf([x,yy-.11,0]),.10,6,.035);lathe(r,xf([x,yy-.32,0]),[[.018,0],[.045,.035],[.023,.18],[.015,.20]],9)}c={}}
 if(kind==='statue'){// stylized original seated guardian: layered robe and lotus pedestal
 lathe(b,xf([0,0,0]),[[.64,0],[.64,.12],[.49,.22],[.42,.29]],32);for(let i=0;i<12;i++){const t=i*TAU/12;rosette(g,xf([Math.cos(t)*.48,.22,Math.sin(t)*.48],t),.13,5,.045)}lathe(b,xf([0,.30,0]),[[.42,0],[.48,.16],[.34,.38],[.23,.71],[.26,.88],[.16,1.0]],32);for(let j=0;j<7;j++){const t=(j-3)*.15;const pts=[[-.3+t,.53,.31],[-.17+t,.86,.26],[t,1.19,.17]];sweep(g,pts,[[-.018,0],[0,.035],[.018,0]],{closed:true,caps:true})}lathe(b,xf([0,1.28,0]),[[.12,0],[.20,.08],[.22,.23],[.17,.36],[.08,.40],[0,.41]],28);giboshi(g,xf([0,1.68,0]),.12,.24,16);for(let j=0;j<12;j++){const t=j*TAU/12;rosette(g,xf([Math.sin(t)*.62,1.38+Math.cos(t)*.62,-.24]),.12,6,.04)}c={}}
 c={...c,g:a.build(kind)}}
 cache.set(kind,c)}
 const g=c.g.clone(true);g.position.set(x,y,z);g.scale.setScalar(s);g.rotation.y=yaw;root.add(g);if(Number.isFinite(c.light))lights.push({x,y:y+c.light*s,z,intensity:kind==='candle'?8:kind==='hang'?32:24,range:kind==='candle'?4:10});return g}
 return {root,lights,prop}
}
export function slidingDoor(world,M,{x=0,y=0,z=0,w=2.8,h=3,kind='shoji',yaw=0}={}){
 if(w<CLEARANCE.minDoorWidth||h<CLEARANCE.minDoorHeight)throw Error('door clearance');
 const root=new THREE.Group();root.name='Puerta '+kind;root.position.set(x,y,z);root.rotation.y=yaw;const leaves=[],a=new Acc(),dark=a.m(M.darkwood),gold=a.m(M.bronze),paper=a.m(kind==='shoji'?M.paper:M.wood);
 const panelW=w/2;
 for(const s of [-1,1]){const leaf=new THREE.Group(),ac=new Acc(),d=ac.m(M.darkwood),p=ac.m(kind==='shoji'?M.paper:M.wood),g=ac.m(M.bronze);cbox(p,xf([0,h/2,0]),panelW/2-.045,h/2-.04,.045,.012);for(const k of [-1,1]){cbox(d,xf([k*(panelW/2-.05),h/2,0]),.05,h/2,.07,.008);cbox(d,xf([0,k===-1?.065:h-.065,0]),panelW/2,.065,.07,.009)}for(let j=1;j<5;j++)cbox(d,xf([(j/5-.5)*panelW,h/2,.055]),.018,h/2-.08,.018,.004);for(let j=1;j<7;j++)cbox(d,xf([0,j*h/7,.055]),panelW/2-.055,.018,.02,.004);for(const face of [-1,1])cbox(g,xf([-s*(panelW/2-.19),h*.43,face*.073]),.055,.12,.015,.009);leaf.add(ac.build('Hoja '+s));leaf.position.x=s*panelW/2;root.add(leaf);leaves.push({leaf,s})}
 cbox(dark,xf([0,h+.10,0]),w/2+.16,.10,.15,.018);cbox(dark,xf([0,.025,0]),w/2+.12,.025,.10,.006);for(const s of [-1,1])cbox(dark,xf([s*(w/2+.075),h/2,0]),.075,h/2,.11,.014);root.add(a.build('Guía de madera'));
 const g=new THREE.BoxGeometry(w,h,.14);g.rotateY(yaw);g.translate(x,y+h/2,z);world.addGeometry(g);const blocker=world.solids.at(-1);let value=0,target=0;
 function setBlocked(blocked){const i=world.solids.indexOf(blocker);if(blocked&&i<0)world.solids.push(blocker);if(!blocked&&i>=0)world.solids.splice(i,1)}
 return {root,x,y,z,w,h,yaw,kind,blocker,get opened(){return target===1},get fraction(){return value},toggle(player){if(target===1&&player&&Math.hypot(player.x-x,player.z-z)<1.0&&Math.abs(player.y-y)<2.3)return false;target=1-target;if(!target)setBlocked(true);return true},update(dt){value=target===1?Math.min(1,value+dt*2.5):Math.max(0,value-dt*2.5);const t=value*value*(3-2*value);for(const {leaf,s} of leaves)leaf.position.x=s*(panelW/2+panelW*t);if(value===1)setBlocked(false);else setBlocked(true)}}
}
export function sacredSakura(M,world,{x=0,y=0,z=0,scale=1,seed=902,density=38}={}){const transform=p=>[x+p[0]*scale,y+p[1]*scale,z+p[2]*scale];const root=new THREE.Group(),wood=new PropAcc(),rand=seeded(seed),V=(x,y,z)=>new THREE.Vector3(x,y,z),branches=[],tips=[];
 const trunk=[V(0,.16,0),V(-.35,2.8,.18),V(.45,5.5,-.2),V(.2,8.2,.45),V(-.4,11.4,0),V(.1,14.6,-.4)];
 function tube(points,r0,r1,n=12){taperTube(wood,points,t=>r0+(r1-r0)*t,{radial:n,segs:Math.max(8,points.length*3)});}
 tube(trunk,1.65,.12,24);world.addCapsule(transform([0,0,0]),transform([0,6,0]),1.65*scale);
 for(let j=0;j<10;j++){const a=j*TAU/10+.12,rr=3.7+rand.next()*1.2;const points=[V(Math.cos(a)*.65,.95,Math.sin(a)*.65),V(Math.cos(a)*1.7,.47,Math.sin(a)*1.7),V(Math.cos(a)*rr,.16,Math.sin(a)*rr)];tube(points,.60,.05,10);world.addCapsule(transform(points[1].toArray()),transform(points[2].toArray()),.25*scale)}
 function branch(start,angle,len,r,depth){const dy=len*(depth===2?.60:.35+rand.next()*.23),end=start.clone().add(V(Math.cos(angle)*len,dy,Math.sin(angle)*len)),mid=start.clone().lerp(end,.5).add(V(-Math.sin(angle)*len*.15,len*.13,Math.cos(angle)*len*.15));tube([start,mid,end],r,r*.20,depth===2?12:7);if(depth){for(let k=0;k<3;k++)branch(mid.clone().lerp(end,.3+k*.30),angle+(k-1)*.78+(rand.next()-.5)*.3,len*(.49+rand.next()*.12),r*.42,depth-1)}else tips.push(end)}
 for(let j=0;j<9;j++){const a=j*TAU/9+rand.next()*.35;branch(V(.1,7.2+(j%3)*1.3,0),a,4.3+rand.next()*2.3,.68,2)}
 const bark=new THREE.Mesh(wood.build(),M.wood);root.add(bark);
 // Thousands of actual five-petal blossoms in one instanced mesh, no solid pink spheres.
 const petal=new THREE.BufferGeometry();petal.setAttribute('position',new THREE.Float32BufferAttribute([0,.045,0,-.12,0,-.03,-.06,0,-.09,.08,0,-.09,.15,0,-.03,.12,0,.04,.025,0,.09,-.10,0,.05],3));petal.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,1]);petal.computeVertexNormals();const blossomMat=M.blossom,blossoms=new THREE.InstancedMesh(petal,blossomMat,tips.length*density*5);let ix=0;const o=new THREE.Object3D(),color=new THREE.Color();
 for(const p of tips)for(let j=0;j<density;j++){const a=rand.next()*TAU,u=rand.next()*2-1,rr=Math.cbrt(rand.next())*1.35,center=p.clone().add(V(Math.cos(a)*Math.sqrt(1-u*u)*rr,u*rr*.78,Math.sin(a)*Math.sqrt(1-u*u)*rr));const rot=rand.next()*TAU,sc=.8+rand.next()*.65;for(let k=0;k<5;k++){const t=k*TAU/5+rot;o.position.copy(center).add(V(Math.cos(t)*.09*sc,0,Math.sin(t)*.09*sc));o.rotation.set(.18*Math.sin(t),-t,0);o.scale.setScalar(sc);o.updateMatrix();blossoms.setMatrixAt(ix,o.matrix);color.setHSL(.93+rand.next()*.04,.53+rand.next()*.16,.65+rand.next()*.23);blossoms.setColorAt(ix++,color)}}
 blossoms.instanceMatrix.needsUpdate=true;blossoms.instanceColor.needsUpdate=true;blossoms.computeBoundingSphere();blossoms.castShadow=false;blossoms.userData.noShadow=true;root.add(blossoms);root.position.set(x,y,z);root.scale.setScalar(scale);return {root,flowers:ix/5,height:14.6*scale}
}
export function sacredCourt({cube,roof,append,M,world,kit,doors}){const w=32,d=30,inner=12,h=5.2,y=.22;
 // Four roofed galleries enclose a genuinely open courtyard for the ancient tree.
 for(const s of [-1,1]){cube('wood',s*11,y-.11,0,10,.22,30,true);cube('wood',0,y-.11,s*10.5,12,.22,9,true);
 cube('plaster',s*15.85,y+h/2,0,.28,h,d,true);cube('darkwood',s*15.7,y+.18,0,.3,.36,d);
 roof({x:s*11,y:y+h,z:0,w:12,d:32,h:2.0,iw:3,id:.18,top:true},true);
 roof({x:0,y:y+h+.02,z:s*10.5,w:13.7,d:10.5,h:1.65,iw:6,id:.18,top:true},true);
 for(const x of [s*5.8,s*15.3])for(let z=-13;z<=13;z+=3.25){const acc=new Acc(),m={red:M.vermilion,redA:M.vermilion,redDark:M.darkwood,gold:M.gold,goldB:M.gold,bkt:M.vermilion,granite:M.stone,black:M.black};column(acc,m,x,z,y,y+h-.32,.23,{foot:true});bracketSet(acc,m,xf([x,y+h-.55,z],s*Math.PI/2,0,0,.58),'demitsudo');append(acc.build('Gallery columns'));world.addCapsule([x,y,z],[x,y+h-.3,z],.25)}
 for(const z of [-11,0,11]){kit.prop('hang',s*10,y+h-.30,z,1.18);kit.prop('garland',s*7.2,y+h-.53,z,1.1,Math.PI/2)}
 cube('wood',s*12.5,y+.39,-10,3,.78,1.4,true);kit.prop('candle',s*12.5,y+.78,-10,1.15);kit.prop('statue',s*12.8,y,-12.8,1.25);kit.prop('stoneA',s*4.5,0,16,.83);kit.prop('incense',s*4.2,0,3,.78)}
 cube('plaster',0,y+h/2,-14.85,w,h,.3,true);for(const s of [-1,1])cube('plaster',s*(w+3.2)/4,y+h/2,14.85,(w-3.2)/2,h,.3,true);cube('darkwood',0,y+3.9,14.85,3.2,2.6,.3,true);
 const door=slidingDoor(world,M,{x:0,y,z:15,w:3.2,h:2.6,kind:'shoji'});doors.push(door);append(door.root);
 const tree=sacredSakura(M,world);append(tree.root);kit.prop('basin',-4.8,0,-3,1.15);kit.prop('lamp',4.8,0,-3,1.1);return {floors:[y],spawn:[0,0,19],flowers:tree.flowers}
}
