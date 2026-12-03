// LEONIL: original procedural builders, native render + physics, no external models.
import * as T from 'three';
import {create as kilnBuild} from './kiln-native.js';
import {create as tradeBuild} from './r25/trade-engine.js';
import {create as worldBuild} from './r25/world-engine.js';
import {doors as doorBuild} from './r25/doors.js';
import {nativeFactory} from './native-bake.js';
import {layout,roadRoute} from './layout.mjs';
import {pick} from '../p712-arvelia-plaza.js';
import {palette} from '../p712-builders.js';
import {plazaPulse} from '../p711-masterplan.mjs';
const TAU=2*Math.PI;
const RECIPES=[
 ['inn-b','comercio'],['market-b','comercio'],['shop-b','comercio'],['bakery-b','comercio'],
 ['forge-works-b','artesanal'],['foundry-b','artesanal'],['carpenter-b','artesanal'],['alchemy-b','artesanal'],['armory-b','artesanal'],['tailor-b','artesanal'],['jewelry-b','artesanal'],['enchant-b','artesanal'],
 ['townhouse-b','residencial'],['house-porch-b','residencial'],['house-b','residencial'],['house-pair-b','residencial'],
 ['barracks-b','defensa'],['watchtower-b','defensa'],['military-store-b','defensa']
];
export async function install(g){
 const F=nativeFactory(g),K=F.K,W=g.world,pipe=g.pipe,s=pick(g),{x,z,y,lo}=s,mat=palette(g),lamps=[],root=new K.Group();
 root.name='HF720_LEONIL_ARVELIA_NATIVE';mat.uniforms.uCivicPulse={value:0};mat.fragmentShader='uniform float uCivicPulse;\n'+mat.fragmentShader.replace('gl_FragColor = vec4(col, 1.0);','if(kind==17)col+=vec3(.66,.20,1.65)*uCivicPulse; gl_FragColor = vec4(col, 1.0);');mat.needsUpdate=true;
 const b=new K.B(),d=new K.B(),water=new K.B();
 b.box(x,lo-.25,z,76,y-lo+.25,76,1);
 d.box(x,y+.014,z,75.6,.028,75.6,1);
 // Grid of subtle tile seams, gold perimeter, violet responsive radial inlay.
 for(let i=-36;i<=36;i+=4){d.box(x+i,y+.046,z,.038,.012,74,5);d.box(x,y+.046,z+i,74,.012,.038,5)}
 for(const r of [29,32,35])d.ring(x,y+.06,z,r,.14,.035,r===32?17:2,'y',96);
 for(const [u,v] of [[1,1],[-1,1],[1,-1],[-1,-1]]){
  d.beam([x+u*14,y+.06,z+v*14],[x+u*36,y+.06,z+v*36],.22,.045,17);
  d.beam([x+u*17,y+.06,z+v*14],[x+u*36,y+.06,z+v*33],.085,.035,2)
 }
 for(const e of s.edges){const {u,v,end,n,run}=e;
  for(let i=0;i<n;i++){const p=38+(i+.5)*run,Y=y+(end-y)*i/n,X=x+u*p,Z=z+v*p,base=Math.min(Y-.25,g.terrain.heightAt(X,Z)-.18);
   b.box(X,base,Z,u?run+.015:9,Y-base,u?9:run+.015,1);
   d.box(X,Y+.01,Z,u?.045:9,.025,u?9:.045,2)}
 }
 // Fountains on opposite sides of the ceremonial approach, kept out of stairs.
 const fountainCenters=[{x:x-23,z:z+14},{x:x+23,z:z+14}];
 for(const c of fountainCenters){
  b.ring(c.x,y+.38,c.z,4.3,.75,.76,1,'y',64);b.ring(c.x,y+.8,c.z,4.3,.20,.20,2,'y',64);b.column(c.x,y,c.z,.6,2.5,1);
  b.ring(c.x,y+2.12,c.z,1.1,.35,.24,1,'y',36);
  for(let i=0;i<64;i++){const a=i*TAU/64,v=(i+1)*TAU/64;water.quad([c.x,y+.33,c.z],[c.x+Math.cos(v)*3.9,y+.33,c.z+Math.sin(v)*3.9],[c.x+Math.cos(a)*3.9,y+.33,c.z+Math.sin(a)*3.9],[c.x,y+.33,c.z],15)}
 }
 for(const X of [-32,32])for(const Z of [-32,0,32]){b.column(x+X,y,z+Z,.46,4.4,1);d.box(x+X,y+4.4,z+Z,.62,.68,.62,6);lamps.push([x+X,y+4.75,z+Z])}
 // Stone benches and planter beds, with violet/gold borders.
 for(const side of [-1,1])for(const Z of [-23,23]){b.box(x+side*31,y,z+Z,4.2,.46,1.1,1);d.box(x+side*31,y+.46,z+Z,4.2,.14,1.12,8);b.box(x+side*33,y,z+Z+4,4,.62,2.8,1);d.box(x+side*33,y+.62,z+Z+4,3.7,.16,2.5,12)}

 const gm=b.geo(),primary=new K.Mesh(gm,mat),trim=new K.Mesh(d.geo(),mat),pool=new K.Mesh(water.geo(),mat);root.add(primary,trim,pool);
 const droplets=new K.B(),dropSpec=[];
 for(const c of fountainCenters)for(let j=0;j<8;j++)for(let k=0;k<5;k++){const i=droplets.p.length/3;droplets.box(0,0,0,.065,.11,.065,15);dropSpec.push({i,count:droplets.p.length/3-i,c,a:j*TAU/8,phase:k/5})}
 const dg=droplets.geo(),dm=new K.Mesh(dg,mat),dropBase=new Float32Array(dg.attributes.position.array);dm.frustumCulled=false;root.add(dm);
 function animateWater(t){const a=dg.attributes.position.array;for(const q of dropSpec){const v=(t*.65+q.phase)%1,r=.65+3.3*v,Y=y+2.18+5.2*v-7*v*v;for(let j=q.i;j<q.i+q.count;j++){a[j*3]=dropBase[j*3]+q.c.x+Math.cos(q.a)*r;a[j*3+1]=dropBase[j*3+1]+Y;a[j*3+2]=dropBase[j*3+2]+q.c.z+Math.sin(q.a)*r}}dg.attributes.position.needsUpdate=true}
 animateWater(0);
 const build=async(id,zone,index=0)=>{const recipe=await kilnBuild(id,zone,index);
  recipe.root.updateMatrixWorld(true);const box=new T.Box3().setFromObject(recipe.root);if(box.isEmpty()||![box.min.x,box.max.x,box.min.z,box.max.z].every(Number.isFinite))throw Error('Empty R25 recipe '+id);
  const w=2*Math.max(Math.abs(box.min.x),Math.abs(box.max.x)),d=2*Math.max(Math.abs(box.min.z),Math.abs(box.max.z));return {id,zone,w,d,front:recipe.front??d/2,recipe,bounds:box};
 };
 const blueprints=[],failed=[];
 for(const [index,[id,zone]] of RECIPES.entries()){try{blueprints.push(await build(id,zone,index))}catch(e){failed.push({id,error:String(e)})}await new Promise(r=>setTimeout(r,0))}
 const guild=await build('guild-b','central');
 const plan=layout(g,s,blueprints);
 const records=[],allDoors=[],roadBuilder=new K.B(),foundation=new K.B(),roads=[];
 const siteForGuild={id:'guild-b',x,z:z-5,y:y+.06,yaw:Math.PI,lo:y,w:guild.w+6,d:guild.d+6,approach:[]};
 function matrixFor(P){return new T.Matrix4().makeTranslation(P.x,P.y,P.z).multiply(new T.Matrix4().makeRotationY(P.yaw))}
 function make(P,BP){
  const recipe=BP.recipe,transform=matrixFor(P),baked=F.bake(recipe.root,transform);
  baked.group.name='HF720_'+BP.id;root.add(baked.group);
  const box=BP.bounds;const w=Math.abs(Math.sin(P.yaw))>.5?BP.d:BP.w,d=Math.abs(Math.sin(P.yaw))>.5?BP.w:BP.d;
  const plat=new K.B();plat.box(P.x,P.lo-.18,P.z,w+.25,P.y-P.lo+.13,d+.25,1);
  // Walkable foundation, individually adapted stair treads instead of a second terrain.
  if(P.id==='guild-b'){/* Already on the elevated native plaza; no second raised terrace or stair overlap. */}
  else for(const a of P.approach){const ground=Math.min(a.y-.12,g.terrain.heightAt(a.x,a.z)-.12);plat.box(a.x,ground,a.z,Math.abs(Math.sin(P.yaw))>.5?a.run+.02:3.6,a.y-ground,Math.abs(Math.sin(P.yaw))>.5?3.6:a.run+.02,1)}
  const pg=plat.geo(),pm=new K.Mesh(pg,mat);root.add(pm);
  const rec={id:BP.id,zone:BP.zone,site:P,baked,pg,pm,coll:null,baseColl:null,doors:[],triangles:baked.triangles,semanticZones:recipe.zones.length,source:recipe.source,doorCount:recipe.doors.length};
  for(const l of baked.lights)lamps.push(l);recipe.scene.updateMatrixWorld(true);for(const l of recipe.scene.children.filter(o=>o.isLight)){const p=new T.Vector3().setFromMatrixPosition(l.matrixWorld).applyMatrix4(transform);lamps.push([p.x,p.y,p.z])}
  // Reuse the R25 ornamental door geometry, preserving hinges.
  const holder=new T.Group(),ctl=doorBuild(holder,null,null,recipe.doors);
  holder.updateMatrixWorld(true);
  for(const D of ctl.list){const center=new T.Vector3(D.x,D.y||0,D.z).applyMatrix4(transform),leaves=[];
   for(const leaf of D.leaves){const h=new T.Vector3().setFromMatrixPosition(leaf.door.matrixWorld),worldH=h.clone().applyMatrix4(transform),relative=new T.Matrix4().makeRotationY(P.yaw).multiply(new T.Matrix4().makeTranslation(-h.x,-h.y,-h.z)),a=F.bake(leaf.door,relative,{collision:false});a.group.position.set(worldH.x,worldH.y,worldH.z);root.add(a.group);leaves.push({group:a.group,s:leaf.s})}
   const c=new K.B();c.box(center.x,center.y,center.z,Math.abs(Math.sin(P.yaw))>.5?.18:D.w,D.h,Math.abs(Math.sin(P.yaw))>.5?D.w:.18,8);
   const door={id:BP.id+':'+D.id,label:D.label,center,leaves,sign:D.sign||-1,amount:0,target:0,geo:c.geo(),coll:null,rec};rec.doors.push(door);allDoors.push(door)
  }
  records.push(rec);return rec
 }
 const main=make(siteForGuild,guild);
 for(const P of plan.plots){const BP=blueprints.find(b=>b.id===P.id);make(P,BP);await new Promise(r=>setTimeout(r,0))}
 if(records.length<8)throw Error('LEONIL city batch too small '+JSON.stringify({plan:plan.candidates,failed}));
 // Link the placed buildings to plaza stair endpoints, with slope and obstacle tests.
 for(const rec of records.slice(1)){const P=rec.site,starts=s.edges.map(e=>({x:x+e.u*(38+e.len+4),z:z+e.v*(38+e.len+4)})).sort((a,b)=>Math.hypot(a.x-P.entry.x,a.z-P.entry.z)-Math.hypot(b.x-P.entry.x,b.z-P.entry.z));
  let path=null;for(const dest of starts){path=roadRoute(g,P.entry,dest,plan.plots.filter(q=>q.id!==P.id),s);if(path)break}if(!path){roads.push({id:P.id,connected:false});continue}
  roads.push({id:P.id,connected:true,points:path.length});for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),u=-dz/L*1.8,v=dx/L*1.8;for(let j=0;j<4;j++){const A={x:a.x+dx*j/4,z:a.z+dz*j/4},B={x:a.x+dx*(j+1)/4,z:a.z+dz*(j+1)/4};const p=(p,side)=>[p.x+side*u,g.terrain.heightAt(p.x+side*u,p.z+side*v)+.09,p.z+side*v];roadBuilder.quad(p(A,-1),p(A,1),p(B,1),p(B,-1),4)}}}
 if(roadBuilder.i.length)root.add(new K.Mesh(roadBuilder.geo(),mat));
 // No independent renderer or physics world. Register native shadow casters and nearby collision only.
 root.updateMatrixWorld(true);pipe.scene.add(root);
 pipe.shadows?.addCaster(primary,g.arch.depthMaterial,{dynamic:true,fixed:false});
 for(const r of records){if(r.baked.meshes.shell)pipe.shadows?.addCaster(r.baked.meshes.shell,g.arch.depthMaterial,{dynamic:true,fixed:false});pipe.shadows?.addCaster(r.pm,g.arch.depthMaterial,{dynamic:true,fixed:false})}
 if(Array.isArray(pipe.lampList))for(const [x,y,z] of lamps)pipe.lampList.push({x,y,z,s:1.7,i:pipe.lampList.length,d:0});
 const add=geo=>{if(!geo)return null;const k=W.solids.length;W.addGeometry(geo.clone());return W.solids[k]},drop=c=>{if(c){const i=W.solids.indexOf(c);if(i>=0)W.solids.splice(i,1);c.bvh.geometry.dispose()}};
 let civic=null,lastTravel=null,loads=0,unloads=0;
 function updateDoor(D,dt){if(D.amount!==D.target){const dir=Math.sign(D.target-D.amount);D.amount=Math.abs(D.target-D.amount)<=dt*2?D.target:D.amount+dir*dt*2}for(const l of D.leaves)l.group.rotation.y=D.sign*l.s*D.amount*Math.PI*.48;
  if(D.rec.coll&&D.amount<.82&&!D.coll)D.coll=add(D.geo);else if((!D.rec.coll||D.amount>=.82)&&D.coll){drop(D.coll);D.coll=null}
 }
 function stream(X,Z){const dist=Math.hypot(X-x,Z-z);root.visible=dist<1100;
  if(dist<130&&!civic)civic=add(gm);else if(dist>210&&civic){drop(civic);civic=null}
  for(const R of records){const d=Math.hypot(X-R.site.x,Z-R.site.z),vis=d<480&&root.visible;R.baked.group.visible=R.pm.visible=vis;const near=Math.hypot(Math.max(0,Math.abs(X-R.site.x)-R.site.w/2),Math.max(0,Math.abs(Z-R.site.z)-R.site.d/2));if(R.baked.meshes.inside)R.baked.meshes.inside.visible=vis&&near<22;if(R.baked.meshes.fire)R.baked.meshes.fire.visible=vis&&near<15;
   for(const D of R.doors)for(const l of D.leaves)l.group.visible=vis;
   if(near<36&&!R.coll){R.coll=add(R.baked.collider);R.baseColl=add(R.pg);loads++}else if(near>62&&R.coll){drop(R.coll);drop(R.baseColl);R.coll=R.baseColl=null;unloads++}
   for(const D of R.doors)updateDoor(D,0)
  }
 }
 const oldStream=W.stream.bind(W);W.stream=function(X,Z,budget){oldStream(X,Z,budget);stream(X,Z)};
 function nearest(){const p=g.player.pos;if(g.state!=='playing'||g.cine||g.people?.talk||g.tuning?.active||g.player.inCombat)return null;let best=null,dist=3.0;for(const D of allDoors){const d=Math.hypot(p.x-D.center.x,p.z-D.center.z);if(d<dist&&Math.abs(p.y-D.center.y)<1){best=D;dist=d}}return best}
 const oldInput=g.input.update.bind(g.input);g.input.update=function(...args){const r=oldInput(...args),D=nearest();if(D&&this.pressed?.has('interact')){this.pressed.delete('interact');if(D.target||D.amount>.01){if(Math.hypot(g.player.pos.x-D.center.x,g.player.pos.z-D.center.z)>1.15)D.target=0}else D.target=1}return r};
 const oldUpdate=g.update.bind(g);g.update=function(dt){const r=oldUpdate(dt),D=nearest();if(D&&!g.prompt)g.prompt={key:'E',text:(D.target?'Cerrar ':'Abrir ')+D.label};return r};
 let last=performance.now();pipe.onBeforeScene.push(()=>{const p=g.player.pos,now=performance.now(),dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;stream(p.x,p.z);mat.uniforms.uArveliaHeat.value=now/1000;F.heat(now/1000);mat.uniforms.uCivicPulse.value=g.player.grounded&&Math.abs(p.y-y)<.5?plazaPulse(Math.hypot(p.x-x,p.z-z),now/1000):0;if(root.visible&&Math.hypot(p.x-x,p.z-z)<100)animateWater(now/1000);for(const D of allDoors)if(D.rec.coll)updateDoor(D,dt)});
 const initial={scene:pipe.scene,renderer:pipe.renderer,player:g.player,world:W,terrain:g.terrain};
 function travel(){const p=g.player;if(g.state!=='playing'||g.cine||g.people?.talk||!p.grounded||p.inCombat||p.state==='dead')return false;const X=x,Z=z+34,V=p.pos.constructor;
  W.stream(X,Z,8);const Y=W.floorBelow(X,y+.8,Z,1.6);if(!Number.isFinite(Y)||Math.abs(Y-y)>.12)return false;
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])if(W.raycast(new V(X,Y+1,Z),new V(Math.cos(a),0,Math.sin(a)),1.5)<1.45)return false;
  p.pos.set(X,Y+.025,Z);p.vel.set(0,0,0);p.yaw=Math.PI;p.viewY=p._viewY1=p.pos.y;p.fallStart=p.pos.y;p.airTime=0;p.speed=0;p.coyote=p.jumpBuffer=p.dodgeBuffer=0;p.grounded=true;p.lastSafe.copy(p.pos);p.setState('move');g.rig.snap(p);lastTravel=p.pos.toArray();return true
 }
 const state=()=>({site:s,plan:plan.candidates,missing:plan.missing,failed,roads,records:records.map(r=>({id:r.id,zone:r.zone,site:r.site,triangles:r.triangles,source:r.source,semanticZones:r.semanticZones,doorCount:r.doorCount})),triangles:records.reduce((a,r)=>a+r.triangles,0),visibleBuildingTriangles:records.reduce((a,r)=>a+(r.baked.group.visible?Object.values(r.baked.meshes).reduce((n,m)=>n+(m.visible?(m.geometry.index?.count??0)/3:0),0):0),0),lamps:lamps.length,doors:allDoors.length,loads,unloads,lastTravel,root:root.parent===pipe.scene,sceneSame:initial.scene===pipe.scene,rendererSame:initial.renderer===pipe.renderer,playerSame:initial.player===g.player,worldSame:initial.world===W,terrainSame:initial.terrain===g.terrain,crest:'original not yet transferred',cultures:'Aetheria; exact pinned Kiln source geometry + native interiors'});
 function audit(){if(!new URLSearchParams(location.search).has('hfqa'))throw Error('QA only');const floors=[];W.stream(x,z,8);for(const X of [-14,0,14])for(const Z of [22,28,33])floors.push({x:x+X,z:z+Z,expected:y,actual:W.floorBelow(x+X,y+.6,z+Z,1.2)});
  const D=main.doors[0];const V=g.player.pos.constructor,origin=new V(D.center.x,D.center.y+1.1,D.center.z+1.2),dir=new V(0,0,-1);let closed=W.raycast(origin,dir,2.1);D.target=1;updateDoor(D,.5);let opened=W.raycast(origin,dir,2.1);D.target=0;updateDoor(D,.5);
  W.stream(x+1500,z,8);const far=records.every(r=>!r.coll);W.stream(g.player.pos.x,g.player.pos.z,8);return {floors,closed,opened,far,entry:{x:D.center.x,z:D.center.z,expected:main.site.y,actual:W.floorBelow(D.center.x,main.site.y+.7,D.center.z+1.2,1.2)}}
 }
 const api={state,audit,travel,passage:()=>{if(!new URLSearchParams(location.search).has('hfqa'))throw Error('QA only');const D=main.doors[0],p=g.player,V=p.pos.constructor;const saved={pos:p.pos.clone(),vel:p.vel.clone(),yaw:p.yaw,state:p.state,grounded:p.grounded,viewY:p.viewY,health:p.health,stamina:p.stamina,lastSafe:p.lastSafe.clone()};let result;try{const X=D.center.x,Z=D.center.z+2.2;W.stream(X,Z,8);const Y=W.floorBelow(X,D.center.y+.7,Z,2);p.pos.set(X,Y+.025,Z);p.vel.set(0,0,0);p.yaw=Math.PI;p.setState('move');p.grounded=true;p.walking=true;p.viewY=p._viewY1=p.pos.y;p.lastSafe.copy(p.pos);D.target=1;updateDoor(D,.6);const initialZ=p.pos.z,trace=[];for(let i=0;i<220;i++){W.stream(p.pos.x,p.pos.z,8);p.update(1/60,{move:{x:0,y:1},pressed:new Set(),held:new Set()},Math.PI);if(i%20===0)trace.push(p.pos.toArray());if(p.pos.z<D.center.z-2.0)break}result={passed:p.pos.z<D.center.z-2.0,initialZ,doorZ:D.center.z,final:p.pos.toArray(),trace};return result}finally{p.pos.copy(saved.pos);p.vel.copy(saved.vel);p.yaw=saved.yaw;p.setState(saved.state);p.grounded=saved.grounded;p.viewY=p._viewY1=saved.viewY;p.health=saved.health;p.stamina=saved.stamina;p.lastSafe.copy(saved.lastSafe);D.target=0;updateDoor(D,.6);W.stream(p.pos.x,p.pos.z,8);g.rig.snap(p)}}};window.__hf720City=api;stream(g.player.pos.x,g.player.pos.z);console.info('HF720_CITY '+JSON.stringify(state()));return api
}
