import {installArvelia} from './p710-arvelia.js';
import {installInspector} from './p704-inspector.js';
import {installSecrets,LORE} from './p704-secrets.js';
import {planSupreme} from './p704-placement.js';
import {buildSupreme} from './p704-monuments.js';
// HIGHFLY ONE WORLD - original native Unsung engine, original procedural art.
// Monument inspirations: Monolith Wilds MIT, Leonxlnx, 02dbcd3e790c21861dfecb47f4d9e23cccee35ec.
// No donor meshes, terrain, renderers, shaders, or imported Three instance.
const q=new URLSearchParams(location.search),qa=q.has('hfqa'),sleep=ms=>new Promise(r=>setTimeout(r,ms)),TAU=Math.PI*2;
const M={stone:0,marble:1,gold:2,roof:3,paving:4,frieze:5,glass:6,dark:7};
// Small original mesh builder: world-space positions, exact native aMat attribute.
// The same geometry drives collision; no phantom floor or second physics engine.
function kit(g){
 const sample=g.arch.group.children.find(m=>m.isMesh&&m.geometry?.attributes?.aMat);
 if(!sample)throw Error('Native Unsung architecture mesh unavailable');
 const Geo=sample.geometry.constructor,Attr=sample.geometry.attributes.position.constructor,Mesh=sample.constructor,Group=g.arch.group.constructor;
 class B{
  constructor(){this.p=[];this.n=[];this.m=[];this.i=[]}
  quad(a,b,c,d,mat){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,o=this.p.length/3;for(const p of [a,b,c,d]){this.p.push(...p);this.n.push(...n.map(x=>x/l));this.m.push(mat)}this.i.push(o,o+1,o+2,o,o+2,o+3)}
  box(x,y,z,w,h,d,mat){const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;
   this.quad([b,y,e],[b,y,c],[b,t,c],[b,t,e],mat);this.quad([a,y,c],[a,y,e],[a,t,e],[a,t,c],mat);
   this.quad([a,t,e],[b,t,e],[b,t,c],[a,t,c],mat);this.quad([a,y,c],[b,y,c],[b,y,e],[a,y,e],mat);
   this.quad([a,y,e],[b,y,e],[b,t,e],[a,t,e],mat);this.quad([b,y,c],[a,y,c],[a,t,c],[b,t,c],mat)}
  beam(a,b,w,d,mat){const u=a.map((x,i)=>b[i]-x),L=Math.hypot(...u);if(L<.01)return;const ax=u.map(x=>x/L);let e=[-ax[2],0,ax[0]],el=Math.hypot(...e);if(el<.001){e=[1,0,0];el=1}e=e.map(x=>x/el*w/2);const f=[ax[1]*e[2]-ax[2]*e[1],ax[2]*e[0]-ax[0]*e[2],ax[0]*e[1]-ax[1]*e[0]],fl=Math.hypot(...f);const v=f.map(x=>x/fl*d/2);const corners=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((x,i)=>x+s*e[i]+t*v[i]));const A=corners(a),B=corners(b);for(let i=0;i<4;i++)this.quad(A[i],A[(i+1)%4],B[(i+1)%4],B[i],mat);this.quad(...A.slice().reverse(),mat);this.quad(...B,mat)}
  ring(x,y,z,r,thick,depth,mat,axis='y',n=48){const p=(a,R)=>axis==='y'?[x+Math.cos(a)*R,y,z+Math.sin(a)*R]:axis==='x'?[x,y+Math.cos(a)*R,z+Math.sin(a)*R]:[x+Math.cos(a)*R,y+Math.sin(a)*R,z];for(let i=0;i<n;i++){const a=i*TAU/n,b=(i+1)*TAU/n;this.beam(p(a,r),p(b,r),thick,depth,mat)}}
  column(x,y,z,r,h,mat=M.stone){this.box(x,y,z,r*2.8,.32,r*2.8,M.marble);this.box(x,y+.32,z,r*2,h-.64,r*2,mat);this.box(x,y+h-.32,z,r*2.8,.32,r*2.8,M.gold)}
  geo(){const o=new Geo();o.setAttribute('position',new Attr(new Float32Array(this.p),3));o.setAttribute('normal',new Attr(new Float32Array(this.n),3));o.setAttribute('aMat',new Attr(new Float32Array(this.m),1));o.setIndex(this.i);o.computeBoundingBox();o.computeBoundingSphere();return o}
 }
 return {B,Mesh,Group};
}
function install(g){
 const world=g.world,pipe=g.pipe,plan=planSupreme(g),K=kit(g),root=new K.Group();root.name='HIGHFLY_MONOLITH_NATIVE';pipe.scene.add(root);
 const buildings=plan.sites.map(s=>buildSupreme(g,K,s,plan.nativeIntersects));let active=0,loads=0,unloads=0,epoch=0;
 // Render silhouette remains on horizon. Region-specific collision BVHs
 // are loaded ahead of the player and explicitly released when far away.
 for(const b of buildings){root.add(b.group);b.collider=null;b.group.visible=false;for(const m of b.group.children)m.visible=false;const m=b.group.children[0];g.pipe.shadows?.addCaster(m,g.arch.depthMaterial,{dynamic:true,fixed:false})}
 // Distance to actual solid geometry, not the much larger planning parcel.
 function solidDistance(b,x,z){const a=b.geo.boundingBox;return Math.hypot(Math.max(a.min.x-x,0,x-a.max.x),Math.max(a.min.z-z,0,z-a.max.z))}
 function stream(x,z,force=false){for(const b of buildings){const d=Math.hypot(x-b.site.x,z-b.site.z);b.group.visible=d<b.site.r+2350;for(const m of b.group.children)m.visible=b.group.visible&&(m===b.group.children[0]||d<b.site.r+850);
  if((force||solidDistance(b,x,z)<220)&&!b.collider){const before=world.solids.length;world.addGeometry(b.geo.clone());b.collider=world.solids[before];loads++}
  if(!force&&solidDistance(b,x,z)>420&&b.collider){const i=world.solids.indexOf(b.collider);if(i>=0)world.solids.splice(i,1);b.collider.bvh.geometry.dispose();b.collider=null;unloads++}}
  active=buildings.filter(b=>b.collider).length;
 }
 const nativeStream=world.stream.bind(world);world.stream=function(x,z,budget){nativeStream(x,z,budget);stream(x,z)};
 // Native camera and native player remain untouched. No portals or location
 // replacement; region discovery is a navigational overlay only.
 const panel=document.createElement('div');panel.style.cssText='position:fixed;left:12px;top:65px;z-index:100080;color:#f4e7c1;background:#181329d9;border:1px solid #ad9261;border-radius:8px;padding:8px 10px;font:600 11px system-ui;max-width:210px;pointer-events:auto';
 const label=document.createElement('div'),btn=document.createElement('button'),list=document.createElement('div');btn.textContent='Diario de Monolith';btn.style.cssText='background:#302443;border:1px solid #b9a06d;color:#fff0c4;border-radius:5px;margin-top:5px;padding:5px 8px';list.hidden=true;list.style.cssText='max-height:45vh;overflow:auto;margin-top:6px';btn.onclick=()=>list.hidden=!list.hidden;panel.append(label,btn,list);document.body.append(panel);
 let target=plan.sites[0],secrets=null;const inspect=location.pathname.endsWith('/play-p704-inspect.html');
 const progress=document.createElement('div'),message=document.createElement('div'),action=document.createElement('button');progress.style.cssText='font:10px system-ui;color:#e1ca9c;margin-top:4px';message.style.cssText='font:11px system-ui;color:#fff0be;margin-top:4px';message.hidden=true;action.id='hf703-action';action.hidden=true;action.style.cssText='background:#3a285a;color:#ffeab4;border:1px solid #c6a265;border-radius:5px;padding:6px;margin-top:5px;max-width:100%';panel.append(progress,message,action);
 // A short same-world fast travel, not a second world or a reload.
 const jump=document.createElement('button'),status=document.createElement('div');
 jump.id='hf701-waypoint';jump.textContent='✦ Mirador Monolith (1.500 m)';jump.style.cssText='display:block;background:#483668;border:1px solid #d8b46a;color:#fff0c4;border-radius:5px;margin-top:6px;padding:7px;width:100%;font:600 11px system-ui';
 status.style.cssText='color:#e0d4ef;font:10px system-ui;margin-top:4px';panel.insertBefore(jump,list);panel.insertBefore(status,list);
 const temple=plan.sites[0],V=g.player.pos.constructor;
 const origin=g.sites?.spawn??{x:-519,z:-70},toward=Math.atan2(origin.x-temple.x,origin.z-temple.z);
 const candidates=[],reject={terrain:0,relief:0,monument:0,native:0,tree:0};const angles=[0,...Array.from({length:36},(_,i)=>[(i+1)*Math.PI/36,-(i+1)*Math.PI/36]).flat(),.42,-.42];
 const trees=(window.__forest?.trees??[]).filter(t=>Math.abs(Math.hypot(t.x-temple.x,t.z-temple.z)-1500)<180);
 for(const radius of [1500,1475,1525,1450,1550,1425,1575,1400,1600,1375,1625,1350,1650])for(const angle of angles){
  const yaw=toward+angle,x=temple.x+Math.sin(yaw)*radius,z=temple.z+Math.cos(yaw)*radius,dist=Math.hypot(x-temple.x,z-temple.z),h=g.terrain.heightAt(x,z);
  if(!Number.isFinite(h)||h<2||h>450||Math.max(Math.abs(x),Math.abs(z))>7600){reject.terrain++;continue}
  const samples=[];for(let a=-4;a<=4;a+=2)for(let b=-4;b<=4;b+=2)samples.push(g.terrain.heightAt(x+a,z+b));
  const relief=Math.max(...samples)-Math.min(...samples);if(relief>.85||Math.min(...samples)<1.4){reject.relief++;continue}
  if(buildings.some(b=>solidDistance(b,x,z)<245)){reject.monument++;continue}
  if(g.arch.group.children.some(m=>{const b=m.geometry?.boundingBox;return b&&x+4>b.min.x&&x-4<b.max.x&&z+4>b.min.z&&z-4<b.max.z})){reject.native++;continue}
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<4.5)){reject.tree++;continue}
  candidates.push({x,z,y:h,dist,score:Math.abs(dist-1500)*.025+Math.abs(angle)*1.7+relief*2});
 }
 candidates.sort((a,b)=>a.score-b.score);
 let destination=null,lastTravel=null,busy=false,landingAttempts=0,lastFailure=null;
 function clearLanding(a){landingAttempts++;for(let i=0;i<6;i++)world.stream(a.x,a.z,8);
  const floor=world.floorBelow(a.x,a.y+2.5,a.z,5),water=world.waterLevel(a.x,a.z);
  if(!Number.isFinite(floor)||Math.abs(floor-a.y)>.35||(Number.isFinite(water)&&floor<water+.1))return null;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]]){const d=new V(dx,0,dz);if(world.raycast(new V(a.x,floor+1,a.z),d,2.2)<2.15)return null;const f=world.floorBelow(a.x+dx*1.4,floor+1.5,a.z+dz*1.4,3);if(Math.abs(f-floor)>.35)return null}
  if(world.raycast(new V(a.x,floor+.12,a.z),new V(0,1,0),2.8)<2.75)return null;
  return {...a,y:floor};
 }
 function travel(){
  const p=g.player;if(busy)return false;
  if(g.state!=='playing'||g.cine||g.people?.talk||!p.grounded||p.state!=='move'||p.inCombat||p.health<=0){status.textContent='Aterrizá y salí del combate para viajar.';return false}
  busy=true;try{
   destination=destination?clearLanding(destination):null;
   if(!destination)for(const a of candidates){destination=clearLanding(a);if(destination)break}
   if(!destination){lastFailure='No safe landing';status.textContent='No encontramos un mirador seguro.';stream(p.pos.x,p.pos.z);return false}lastFailure=null;
   const from=p.pos.toArray(),yaw=Math.atan2(temple.x-destination.x,temple.z-destination.z);
   // Preserve health, stamina, XP, skills, inventory, checkpoint, combat
   // cooldowns and object identity. Never call Player.spawn (heals/refills).
   p.pos.set(destination.x,destination.y+.025,destination.z);p.vel.set(0,0,0);p.yaw=yaw;p.viewY=p._viewY1=p.pos.y;p.fallStart=p.pos.y;p.airTime=0;p.speed=0;p.coyote=p.jumpBuffer=p.dodgeBuffer=0;p.grounded=true;p.lastSafe.copy(p.pos);p.setState('move');
   g.rig.snap(p);g.rig.yaw=yaw;g.rig.pitch=-.12;g.rig.updateMatrixWorld?.(true);
   target=temple;list.hidden=true;stream(p.pos.x,p.pos.z);lastTravel={from,to:p.pos.toArray(),distance:destination.dist,active};status.textContent='Mirador alcanzado. Seguí el rumor.';hud();return true;
  }finally{busy=false}
 }
 jump.addEventListener('click',travel);
function refreshJournal(){list.replaceChildren();for(const s of plan.sites){const b=document.createElement('button'),known=secrets?.discovered(s.id);b.textContent=known?s.label+' · '+LORE[s.id][0]:'? · Lugar desconocido';b.disabled=!known;b.style.cssText='display:block;background:#252034;color:#f3e7d1;border:0;border-bottom:1px solid #665778;text-align:left;width:100%;padding:6px;opacity:'+(known?1:.55);b.onclick=()=>{if(!known)return;target=s;list.hidden=true};list.append(b)}}
 secrets=installSecrets(g,plan,buildings,{progress,message,action,refresh:refreshJournal},qa,inspect);refreshJournal();if(inspect){btn.hidden=true;jump.hidden=true;progress.hidden=true;action.hidden=true;installInspector(g,plan,buildings,panel,stream)}
 const hud=()=>{if(g.state!=='playing'){panel.style.display='none';return}panel.style.display='block';if(inspect){label.textContent='MONOLITH · CONTROL VISUAL';return}const p=g.player.pos,goal=secrets?.discovered(target.id)?secrets.objective(target.id)??target:target,d=Math.hypot(p.x-goal.x,p.z-goal.z),heading=Math.atan2(goal.x-p.x,goal.z-p.z),angle=Math.atan2(Math.sin(heading-g.rig.yaw),Math.cos(heading-g.rig.yaw));const arrows=['↑','↗','→','↘','↓','↙','←','↖'];label.textContent='MONOLITH · '+(secrets?.discovered(target.id)?target.label:'Rumor de la meseta')+' '+arrows[(Math.round(angle/(Math.PI/4))+8)%8]+' '+Math.round(d)+' m'};
 pipe.onBeforeScene.push(()=>{const p=g.player.pos;stream(p.x,p.z);if(++epoch%20===0)hud()});
 const initial={scene:pipe.scene,renderer:pipe.renderer,player:g.player,world:g.world,people:g.people.list.map(n=>n.def.id),terrain:g.terrain};
 function measure(){return {world:'unsung-one-world',secrets:secrets?.summary(),waypoint:{candidates:candidates.length,reject,landingAttempts,lastFailure,destination,lastTravel},bounds:plan.bounds,reservation:plan.reservation,survey:plan.survey,center:[plan.cx,plan.cz],sites:plan.sites,triangles:buildings.reduce((a,b)=>a+b.triangles,0),meshes:buildings.reduce((a,b)=>a+b.group.children.length,0),active,loads,unloads,sceneSame:initial.scene===g.pipe.scene,rendererSame:initial.renderer===g.pipe.renderer,playerSame:initial.player===g.player,terrainSame:initial.terrain===g.terrain,peopleSame:initial.people.join()===g.people.list.map(n=>n.def.id).join(),worldSame:initial.world===g.world}}
 function qaWalk(){
  if(!qa)throw Error('QA only');const s=plan.sites[0],route=s.route;
  const p=new g.player.constructor(world),first=route[0];stream(first.x,first.z);p.spawn(first.x,first.y+.025,first.z,Math.PI);p.grounded=true;
  const input={move:{x:0,y:1},look:{x:0,y:0},held:new Set(),pressed:new Set()},trace=[];
  function follow(points){let reached=true;for(const t of points){let i=0;for(;i<2000&&Math.hypot(p.pos.x-t.x,p.pos.z-t.z)>.32;i++){world.stream(p.pos.x,p.pos.z,4);p.update(1/60,input,Math.atan2(t.x-p.pos.x,t.z-p.pos.z));if(!Number.isFinite(p.pos.y)||p.state==='dead')break}const delta=Math.hypot(p.pos.x-t.x,p.pos.z-t.z),dy=Math.abs(p.pos.y-t.y);trace.push({target:t,actual:p.pos.toArray(),delta,dy,frames:i});if(delta>.65||dy>.65){reached=false;break}}return reached}
  const up=follow(route.slice(1)),down=up&&follow(route.slice(0,-1).reverse());const floors=s.floorSamples.map(t=>({expected:t.y,actual:world.floorBelow(t.x,t.y+.8,t.z,1.6)}));const floorsPassed=floors.every(t=>Math.abs(t.actual-t.expected)<.12);
  // Explicit load/unload audit using same regional world, not fake GPU FPS.
  stream(s.x,s.z);const near=measure();stream(plan.cx-2500,plan.cz-2500);const far=measure();stream(g.player.pos.x,g.player.pos.z);
  return {up,down,trace,floorsPassed,floors,near:near.active,far:far.active,loads:measure().loads,unloads:measure().unloads};
 }
 window.__hfOneWorld={measure,qaWalk,buildings,plan};console.info('HF704_PLAN '+JSON.stringify(measure()));installArvelia(g,K);hud();return window.__hfOneWorld;
}
async function start(){const deadline=performance.now()+900000;let last=-Infinity;
 const readiness=()=>({game:!!window.__game,arch:!!window.__game?.arch?.group,hero:!!window.__hero?.diagnostics,regions:!!window.__hfP555Regions,director:!!window.__director});
 while(!Object.values(readiness()).every(Boolean)){if(window.__RENDER_ERROR)throw Error(window.__RENDER_ERROR);
 if(performance.now()-last>30000){last=performance.now();console.info('HF704_BOOT '+JSON.stringify(readiness()))}
 if(performance.now()>deadline)throw Error('Native world not ready: '+JSON.stringify(readiness()));await sleep(100)}
 install(window.__game)}
start().catch(e=>{window.__hf710Error=String(e);console.error('HF704',e);const el=document.createElement('div');el.style.cssText='position:fixed;z-index:100100;top:95px;left:10px;background:#5c2034;color:white;padding:8px';el.textContent='Monolith Native: '+e.message;document.body.append(el)});
