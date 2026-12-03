import {livingFire,hearth,curvedLogo} from './n3-fire-brand.js';
// LEÓN N3 STYLED · original procedural hero props.
// Official project artwork reused via emblem.js, no external model or texture assets.
import * as T from 'three';
import {crest} from './emblem.js';
const pi=Math.PI,TAU=pi*2;
const materials={};
function material(id,color,metalness,roughness,extra={}){if(!materials[id])materials[id]=new T.MeshStandardMaterial({color,metalness,roughness,...extra});return materials[id]}
const M={
gold:material('gold',0xb88b4e,.81,.29),highlight:material('highlight',0xe3bf7b,.83,.23),bronze:material('bronze',0x78502d,.72,.38),shadow:material('shadow',0x4e3024,.55,.48),wood:material('wood',0x34242b,.05,.55),
velvet:material('velvet',0x42275c,.05,.64),velvetLight:material('velvetLight',0x613874,.04,.58),seam:material('seam',0x261b3b,.08,.76),cloth:material('cloth',0x332448,.04,.79),clothEdge:material('clothEdge',0x72507e,.03,.7),
gem:material('gem',0x583b90,.52,.21,{emissive:0x231340,emissiveIntensity:.12}),steel:material('steel',0xc8d2db,.9,.25),black:material('black',0x121722,.24,.35),navy:material('navy',0x183559,.38,.3),matteBlack:material('matteBlack',0x14151b,.31,.32),mate:material('mate',0x784325,.1,.58),yerba:material('yerba',0x68734a,0,.95)};
M.cloth.side=T.DoubleSide;M.clothEdge.side=T.DoubleSide;
function add(parent,geo,mat,x=0,y=0,z=0){let mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
function oval(parent,x,y,z,sx,sy,sz,mat,detail=16){let o=add(parent,new T.SphereGeometry(1,detail,Math.max(8,detail/2|0)),mat,x,y,z);o.scale.set(sx,sy,sz);return o}
function curve(parent,points,r,mat,detail=36,sides=7){let v=points.map(p=>p.isVector3?p:new T.Vector3(...p));return add(parent,new T.TubeGeometry(new T.CatmullRomCurve3(v),detail,r,sides,false),mat)}
function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function extrusion(parent,shape,depth,bevel,mat,x,y,z,segments=2){let geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelSegments:segments,curveSegments:14,steps:1});geo.translate(0,0,-depth/2);return add(parent,geo,mat,x,y,z)}
function roundedRect(w,h,r){let s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function box(parent,w,h,d,r,mat,x,y,z){return extrusion(parent,roundedRect(w-2*r,h-2*r,Math.min(r,w*.15,h*.15)),Math.max(.002,d-2*r),r,mat,x,y,z)}
function lathe(parent,profile,mat,x,y,z,n=24){return add(parent,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),mat,x,y,z)}
function leaf(parent,base,tip,width,mat,detail=12){
 let b=new T.Vector3(...base),t=new T.Vector3(...tip),axis=t.clone().sub(b),L=axis.length(),side=new T.Vector3(-axis.y,axis.x,0).normalize(),verts=[],idx=[];
 for(let i=0;i<=detail;i++){let u=i/detail,center=b.clone().addScaledVector(axis,u);center.z+=Math.sin(pi*u)*width*.27;let w=width*Math.pow(Math.sin(pi*u),.8)*(1-.35*u);
 for(let j=0;j<5;j++){let s=(j-2)/2,p=center.clone().addScaledVector(side,w*s);p.z+=w*.32*(1-Math.abs(s));verts.push(p.x,p.y,p.z);if(i<detail&&j<4){let k=i*5+j;idx.push(k,k+1,k+6,k,k+6,k+5)}}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();let o=add(parent,geo,mat);o.material=mat;return o
}
function scroll(parent,cx,cy,z,rad,side=1,phase=0,turn=1.25,mat=M.gold,mobile=false){
 let n=mobile?20:40,points=[];for(let i=0;i<=n;i++){let t=i/n,a=phase+t*TAU*turn,r=rad*(1-.88*t);points.push([cx+side*Math.cos(a)*r,cy+Math.sin(a)*r,z+.016*Math.sin(t*pi)])}
 curve(parent,points,rad*.065,mat,n, mobile?5:8);if(!mobile)curve(parent,points.map(p=>[p[0],p[1],p[2]+.015]),rad*.024,M.highlight,n,5);let e=points[points.length-1];oval(parent,...e,rad*.078,rad*.078,rad*.045,M.highlight,10)
}
function backWidth(t){return .64+.19*Math.sin(t*pi)-.16*t-.12*Math.pow(t,5)}
function backPoint(t,u,zOffset=0){return [u*backWidth(t),1.02+1.62*t+.27*Math.sin(t*pi/2)*(1-u*u),-.27-.21*t+.16*(1-u*u)+zOffset]}
function outline(){let p=[];for(let i=0;i<=24;i++){let t=i/24;p.push(backPoint(t,-1,0))}for(let i=1;i<=24;i++){let u=-1+2*i/24;p.push(backPoint(1,u,0))}for(let i=23;i>=0;i--)p.push(backPoint(i/24,1,0));for(let i=23;i>=0;i--)p.push(backPoint(0,-1+2*i/24,0));return p}
function backShell(parent,mobile){let pts=outline(),shape=new T.Shape();pts.forEach((p,i)=>i?shape.lineTo(p[0],p[1]):shape.moveTo(p[0],p[1]));shape.closePath();let backing=extrusion(parent,shape,.12,.035,M.wood,0,0,-.4);curve(parent,pts,.055,M.bronze,mobile?72:160,mobile?6:10);curve(parent,pts.map(p=>[p[0]*.98,p[1],p[2]+.035]),.027,M.highlight,mobile?72:160,7);curve(parent,pts.map(p=>[p[0]*.91,p[1]-.017,p[2]+.018]),.019,M.gold,mobile?64:140,6)}
function tuftBack(parent,mobile){let nu=mobile?36:84,nv=mobile?48:112,p=[],ix=[],colors=[],c1=new T.Color(0x3b2254),c2=new T.Color(0x81518d),c3=new T.Color(0x261832);
for(let j=0;j<=nv;j++){let t=j/nv;for(let i=0;i<=nu;i++){let u=(i/nu*2-1)*.91;let a=(u*2.85+t*3.7)*pi,b=(u*2.85-t*3.7)*pi;let q=Math.pow(Math.abs(Math.sin(a)*Math.sin(b)),.66),edge=Math.min(1,(1-Math.abs(u))/.12),top=Math.min(1,t/.07,(1-t)/.07),amount=Math.max(0,edge*top),pt=backPoint(t,u,.034+.102*q*amount);p.push(...pt);let c=c1.clone().lerp(c2,q*.52).lerp(c3,(1-q)*.25);colors.push(c.r,c.g,c.b);if(j<nv&&i<nu){let k=j*(nu+1)+i;ix.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1)}}}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(ix);geo.computeVertexNormals();let fabric=material('tuftFabric',0xffffff,.035,.64,{vertexColors:true,side:T.DoubleSide});add(parent,geo,fabric);
for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){let u=(i+j)/5.7,t=(i-j)/7.4;if(Math.abs(u)>.84||t<.09||t>.91)continue;let p=backPoint(t,u,.044);oval(parent,...p,.024,.024,.016,M.seam,10);oval(parent,p[0],p[1],p[2]+.012,.013,.013,.009,M.bronze,8)}
}
function cushion(parent,mobile){let verts=[],idx=[],n=mobile?40:80,rings=mobile?8:16;let cx=.76,cz=.57;for(let j=0;j<=rings;j++){let t=j/rings;for(let i=0;i<=n;i++){let a=i/n*TAU,co=Math.cos(a),si=Math.sin(a),x=cx*Math.sign(co)*Math.pow(Math.abs(co),.68)*t,z=cz*Math.sign(si)*Math.pow(Math.abs(si),.68)*t+.12,y=.83+.15*Math.sqrt(Math.max(0,1-t*t));verts.push(x,y,z);if(j<rings&&i<n){let k=j*(n+1)+i;idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}}
let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();add(parent,geo,M.velvetLight);box(parent,1.53,.17,1.13,.06,M.velvet,0,.76,.12);let path=[];for(let i=0;i<=64;i++){let a=i/64*TAU;path.push([cx*Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.68),.84,cz*Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.68)+.12])}curve(parent,path,.019,M.seam,mobile?48:90,7)}
function featherWing(parent,s,mobile){let n=mobile?6:10;for(let i=0;i<n;i++){let t=i/(n-1),bx=s*(.61+.19*t),by=1.55+.41*t,bz=-.21-.055*t,tx=s*(1.08+.24*Math.sin(t*pi*.9)),ty=2.12+.67*t,tz=-.28;leaf(parent,[bx,by,bz],[tx,ty,tz],.12-.027*t,i%3===0?M.highlight:M.gold,mobile?7:16);curve(parent,[[bx,by,bz+.035],[s*(Math.abs(bx)*.6+Math.abs(tx)*.4),by+(ty-by)*.43,bz+.075],[tx,ty,tz]],.014,M.bronze,mobile?12:24,5)}
curve(parent,[[s*.66,1.48,-.22],[s*1.04,1.74,-.23],[s*1.19,2.12,-.25],[s*1.1,2.5,-.31]],.039,M.highlight,mobile?32:58,8)
}
function arm(parent,s,mobile){let x=s*.91;let pts=[[s*.76,1.6,-.26],[s*.89,1.32,-.03],[s*.96,1.15,.29],[s*.97,1.13,.65],[s*.88,1.18,.79]];curve(parent,pts,.14,M.wood,mobile?28:56,12);curve(parent,pts.map(p=>[p[0],p[1]+.065,p[2]]),.10,M.velvet,mobile?28:56,12);curve(parent,pts.map(p=>[p[0]+s*.10,p[1]+.01,p[2]]),.025,M.highlight,mobile?28:56,7);
let front=group(parent,x,.78,.66);lathe(front,[[.1,-.15],[.17,-.1],[.18,-.02],[.13,.06],[.11,.18],[.17,.28],[.19,.34],[.1,.41]],M.bronze,0,0,0,mobile?16:28);scroll(parent,x,.92,.82,.24,s,.2,1.15,M.gold,mobile);scroll(parent,s*.91,1.21,.70,.13,-s,1,1,M.highlight,mobile);for(let i=0;i<(mobile?3:5);i++){let t=i/4;leaf(parent,[s*.87,1.13,.75],[s*(1.02+.12*t),1.41+.23*t,.70-.12*t],.066,M.gold,mobile?7:14)}}
function curtain(parent,s,mobile){let n=mobile?14:34,m=mobile?16:40,verts=[],ix=[];for(let j=0;j<=m;j++){let t=j/m,y=1.1*(1-t)+.055*t;for(let i=0;i<=n;i++){let u=i/n,spread=.13+.51*t*t,x=s*(.83+.14*t+spread*u),z=.22+.45*t+.105*Math.sin(u*pi*7)*Math.sin(t*pi/2)+.16*(1-t);verts.push(x,y,z);if(i<n&&j<m){let k=j*(n+1)+i;ix.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(ix);geo.computeVertexNormals();add(parent,geo,M.cloth);let pts=[];for(let j=0;j<=30;j++){let t=j/30;pts.push([s*(.83+.14*t+.13+.51*t*t),1.1*(1-t)+.055*t,.22+.45*t+.105*Math.sin(pi*7)*Math.sin(t*pi/2)+.16*(1-t)])}curve(parent,pts,.018,M.gold,mobile?22:40,6)}
export function makeThrone(mobile=false){let g=new T.Group();g.name=mobile?'Trono del Fénix · juego':'Trono del Fénix · Hero Styled';g.userData={originalGeometry:true,assetFamily:'throne',lod:mobile?'mobile-candidate':'hero',seatPoint:[0,.98,.1],collider:{center:[0,.55,.12],size:[1.9,1.1,1.2]}};
box(g,1.79,.26,1.27,.06,M.wood,0,.57,.1);box(g,1.86,.065,1.33,.025,M.gold,0,.69,.1);box(g,1.79,.06,1.24,.02,M.bronze,0,.43,.1);box(g,1.51,.18,.045,.012,M.bronze,0,.56,.755);
for(let x of [-.66,.66])for(let z of [-.37,.55]){lathe(g,[[.13,0],[.15,.035],[.13,.075],[.085,.14],[.12,.22],[.09,.28],[.14,.37],[.11,.43]],M.bronze,x,0,z,mobile?14:28);for(let y of [.055,.27,.4])lathe(g,[[.115,0],[.135,.014],[.115,.028]],M.highlight,x,y,z,mobile?12:24);if(z>0)for(let s of [-1,1])leaf(g,[x,.12,z+.12],[x+s*.08,.38,z+.12],.05,M.gold,mobile?7:12)}
for(let s of [-1,1]){for(let i=0;i<(mobile?2:4);i++)scroll(g,s*(.17+i*.15),.55,.791,.083,s,i*.9,1.1,M.gold,mobile);leaf(g,[s*.06,.53,.79],[s*.48,.62,.79],.045,M.highlight,mobile?8:16);arm(g,s,mobile);featherWing(g,s,mobile);curtain(g,s,mobile);for(let i=0;i<(mobile?3:6);i++){let t=i/(mobile?2:5);let p=backPoint(.27+.59*t,s,0);scroll(g,p[0]+s*.11,p[1],p[2]+.035,.13+(.06*Math.sin(t*pi)),s,1.5+t,1.25,M.gold,mobile)}}
backShell(g,mobile);tuftBack(g,mobile);cushion(g,mobile);
let crown=group(g,0,2.83,-.43);for(let s of [-1,1]){for(let i=0;i<(mobile?3:5);i++){let t=i/(mobile?2:4);leaf(crown,[s*.055,-.11,.05],[s*(.13+.35*t),.31-.26*t,.055],.07,M.gold,mobile?8:16);scroll(crown,s*(.2+.12*t),.02-.10*t,.08,.10,s,t*2,1.1,M.highlight,mobile)}}
let jewel=oval(crown,0,.15,.11,.095,.16,.075,M.gem,mobile?12:24);curve(crown,[[0,-.025,.13],[-.12,.13,.13],[0,.33,.13],[.12,.13,.13],[0,-.025,.13]],.021,M.highlight,mobile?22:42,7);
let plaque=group(g,0,2.32,-.17);let disc=add(plaque,new T.CylinderGeometry(.295,.295,.065,mobile?24:48),M.bronze);disc.rotation.x=pi/2;let border=add(plaque,new T.TorusGeometry(.283,.026,8,mobile?30:64),M.highlight,0,0,.043);let insert=add(plaque,new T.CircleGeometry(.26,mobile?24:48),M.wood,0,0,.044);crest(plaque,0,0,.051,.43,0,false);
for(let s of [-1,1])for(let i=0;i<(mobile?2:4);i++)leaf(g,[s*.04,2.02-i*.058,-.10],[s*(.18-.028*i),2.15-i*.055,-.10],.035,M.gold,mobile?6:12);
let baseLogo=group(g,0,.555,.812);let o=oval(baseLogo,0,0,0,.125,.105,.022,M.wood,16);crest(baseLogo,0,0,.025,.17);
return g}
export function makeThermos(black=false){let g=new T.Group();g.name=black?'Termo Fénix · negro obsidiana':'Termo Fénix · azul medianoche';g.userData={originalGeometry:true,assetFamily:'thermos'};
lathe(g,[[0,0],[.061,0],[.067,.009],[.069,.026],[.069,.285],[.063,.306],[.052,.316]],black?M.matteBlack:M.navy,0,0,0,40);
lathe(g,[[.069,0],[.069,.026],[.071,.032],[.071,.039],[.065,.041]],M.black,0,0,0,40);
lathe(g,[[.062,0],[.071,.006],[.071,.033],[.064,.048],[.052,.051]],M.steel,0,.306,0,40);lathe(g,[[.071,0],[.071,.015],[.071,.021]],M.black,0,.329,0,32);
curve(g,[[.065,.25,0],[.106,.255,0],[.113,.20,0],[.107,.12,0],[.066,.101,0]],.014,M.black,24,9);
curvedLogo(g,0,.18,0,.069,.093,.085);return g}
export function makeMateSet(black=false){let g=new T.Group();let t=makeThermos(black);t.position.x=-.11;g.add(t);lathe(g,[[.032,0],[.043,.014],[.064,.039],[.069,.075],[.055,.12]],M.mate,.12,0,0,28);lathe(g,[[.05,0],[.061,.01],[.055,.022]],M.steel,.12,.115,0,28);let yerba=add(g,new T.CylinderGeometry(.049,.049,.009,24),M.yerba,.12,.136,0);curve(g,[[.13,.125,0],[.145,.20,0],[.18,.25,0],[.205,.26,0]],.006,M.steel,18,8);return g}
export function upgradeDeskThermos(desk){let targets=[];desk.traverse(o=>{if(o.isMesh&&o.geometry?.type==='CylinderGeometry'&&o.position.x>=.195&&o.position.x<=.305&&o.position.y>.96&&Math.abs(o.position.z+.22)<.035)targets.push(o)});let parent=targets[0]?.parent;if(parent&&targets.length>=3){for(let o of targets)o.removeFromParent();let t=makeThermos(false);t.position.set(.2,.96,-.22);parent.add(t)}return desk}
