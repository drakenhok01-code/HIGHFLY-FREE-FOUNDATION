import * as THREE from 'three';
import {Pipeline} from './engine/pipeline.js';
import {Terrain} from './world/terrain.js';
import {WORLD,buildMesas} from './world/layout.js';
import {Water} from './world/water.js';
import {Waterfalls} from './world/waterfalls.js';
import {Forest} from './world/flora/forest.js';
import {GroundCover} from './world/flora/grass.js';
import {Rocks} from './world/rocks.js';
import {Architecture} from './world/arch/sites.js';
import {MeshBuilder,M,column,archFrame,balustrade} from './world/arch/builder.js';
import {terrace,arcade,viaduct,lantern} from './world/arch/kit.js';
import {CollisionWorld} from './game/collision.js';
import {Player} from './game/player.js';
import {CameraRig} from './game/camera.js';
import {Hero} from './anim/hero.js';

const $=id=>document.getElementById(id),canvas=$('view'),boot=$('boot');
const stage=async text=>{boot.textContent=text;await new Promise(r=>requestAnimationFrame(r))};
await stage('Creando el Mar de las Dos Lunas…');
const pipe=new Pipeline(canvas,{renderScale:.85,sky:{...WORLD.sun}});window.__pipe=pipe;
const resize=()=>pipe.setSize(Math.round(innerWidth*Math.min(devicePixelRatio,1.5)),Math.round(innerHeight*Math.min(devicePixelRatio,1.5)));
resize();window.addEventListener('resize',resize);
await stage('Cargando el nuevo relieve…');
const terrain=await Terrain.load(pipe);pipe.attachWorld();pipe.scene.add(terrain.mesh);
const water=new Water(pipe,terrain);pipe.sceneT.add(water.group);
const mesas=buildMesas(),arch=new Architecture(pipe,terrain,mesas),world=new CollisionWorld(terrain),H=(x,z)=>terrain.heightAt(x,z);
const sx=-460,sz=-300,sy=H(sx,sz)+.3;
const b=new MeshBuilder();
b.at(sx,sy,sz,Math.PI/2,q=>{
 terrace(q,{w:30,d:24,depth:6,rail:'',detail:1});
 for(const side of [-1,1])q.at(side*14,0,0,Math.PI/2,g=>balustrade(g,22,{detail:1}));
 q.at(0,0,-10,0,g=>arcade(g,20,{bay:5,colH:4.8,detail:1}));
 // Stone-and-gold portal arch on the rear side, open from both directions.
 q.at(0,0,-7,0,g=>{for(const x of [-3,3])g.at(x,0,0,0,k=>column(k,.48,3.7,{gold:true}));g.mat_(M.GOLD);archFrame(g,0,0,0,5.7,3.7,1,.38,.55,24);});
});
const m=arch.add(b,{near:true});world.addGeometry(m.geometry);
const bridgeData=[];
for(const [ax,az,bx,bz] of [[-155,-120,205,-120],[-165,420,235,420]]){
 const ay=H(ax,az)+.32,by=H(bx,bz)+.32,L=Math.hypot(bx-ax,bz-az);
 if(Math.min(ay,by)<1||Math.abs(ay-by)/L>.08)continue;
 const q=new MeshBuilder();viaduct(q,H,ax,az,bx,bz,ay,{width:6.5,span:24,detail:1,slope:(by-ay)/L,balusters:true});
 const bm=arch.add(q,{near:true});world.addGeometry(bm.geometry);bridgeData.push({ax,az,bx,bz,ay,by});
}
pipe.scene.add(arch.group);
arch.group.updateMatrixWorld(true);
pipe.setLamps([[sx,sy+3,sz-12],[sx,sy+3,sz+12]]);
const falls=new Waterfalls(pipe,terrain,mesas);pipe.sceneT.add(falls.group);
await stage('Generando árboles, praderas y rocas…');
const exclude=(x,z)=>Math.hypot(x-sx,z-sz)<34||Math.hypot(x-380,z-360)<100||bridgeData.some(b=>Math.abs(z-b.az)<9&&x>b.ax-12&&x<b.bx+12);
const forest=new Forest(pipe,terrain);forest.populate(exclude,[]);pipe.scene.add(forest.group);
const cover=new GroundCover(pipe,terrain,forest.leafAtlas,forest.wind);pipe.scene.add(cover.group);
const rocks=new Rocks(pipe,terrain,exclude);pipe.scene.add(rocks.group);forest.addShrubs(exclude);
forest.trunkColliders((a,b,r)=>world.addCapsule(a,b,r),2048);
for(const c of rocks.colliders())world.addLazy(c.cx,c.cz,c.r,c.build);
terrain.bakePaths([[[sx-36,sz],[sx,sz]],[[235,420],[380,420],[380,360]]],[[sx,sz,sx,sz,24]]);
// Use native CPU height field and the same BVH for the actual visible stone meshes.
const player=new Player(world),rig=new CameraRig(pipe.camera,world);
const spawn={x:sx+2,y:sy+.12,z:sz,yaw:Math.PI/2};
const reset=()=>{player.spawn(spawn.x,spawn.y,spawn.z,spawn.yaw);rig.snap(player)};
reset();
const input={move:new THREE.Vector2(),look:new THREE.Vector2(),pressed:new Set(),held:new Set(),zoom:0};
const game={world,spires:[],enemies:{list:[]},input,emit(){}};
let hero=null;
try{hero=await Hero.load(pipe,import.meta.env.BASE_URL+'models/hero.glb');}catch(e){console.warn('Hero placeholder',e)}
const marker=new THREE.Mesh(new THREE.CapsuleGeometry(.35,1.1,5,10),new THREE.MeshBasicMaterial({color:0xf2c66c}));if(!hero)pipe.scene.add(marker);
const gate=new THREE.Group();gate.position.set(sx-7,sy+3.1,sz);gate.rotation.y=Math.PI/2;
const ring=new THREE.Mesh(new THREE.TorusGeometry(2.65,.085,8,64),new THREE.MeshBasicMaterial({color:0xc29aff}));
const core=new THREE.Mesh(new THREE.CircleGeometry(2.6,64),new THREE.MeshBasicMaterial({color:0x7757dc,side:THREE.DoubleSide,transparent:true,opacity:.66,depthWrite:false}));
gate.add(ring,core);pipe.scene.add(gate);gate.updateMatrixWorld(true);
pipe.scene.updateMatrixWorld(true);pipe.sceneT.updateMatrixWorld(true);
pipe.onBeforeScene.push(cam=>{terrain.bakeStep(2);terrain.select(cam);forest.update(cam);cover.update(cam);rocks.update(cam)});
rig.update(1/60,player,input);
await stage('Preparando sombras y atmósfera…');
while(terrain._queue.length){for(let i=0;i<6&&terrain._queue.length;i++)pipe.render(1/60);boot.textContent='Preparando iluminación · '+terrain._queue.length;await new Promise(r=>requestAnimationFrame(r))}
for(let i=0;i<4;i++)pipe.render(1/60);
boot.hidden=true;
let survey=false;
$('survey').onclick=()=>{survey=!survey;$('survey').textContent=survey?'BAJAR':'VOLAR · VISTA';if(survey){player.pos.y=Math.max(player.pos.y,H(player.pos.x,player.pos.z)+60);player.vel.set(0,0,0)}else{player.pos.y=Math.max(H(player.pos.x,player.pos.z)+.2,player.pos.y);player.vel.set(0,0,0)}rig.snap(player)};
$('reset').onclick=()=>{survey=false;$('survey').textContent='VOLAR · VISTA';reset()};
$('return').onclick=()=>location.assign(new URL('../play-p581-factory.html?hfarrival=portal',location.href));
const keys=new Set();addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space')input.pressed.add('jump');if(e.code==='ShiftLeft')input.held.add('sprint')});addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='ShiftLeft')input.held.delete('sprint')});
const joy=$('joy'),stick=$('stick');let jid=null,lookId=null,lx=0,lz=0;
function moveJoy(e){const b=joy.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,r=b.width*.38,d=Math.max(r,Math.hypot(dx,dy));input.move.set(dx/d,-dy/d);stick.style.transform='translate('+input.move.x*r+'px,'+(-input.move.y*r)+'px)'}
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);moveJoy(e)};joy.onpointermove=e=>{if(e.pointerId===jid)moveJoy(e)};joy.onpointerup=joy.onpointercancel=e=>{if(e.pointerId===jid){jid=null;input.move.set(0,0);stick.style.transform='none'}};
canvas.onpointerdown=e=>{lookId=e.pointerId;lx=e.clientX;lz=e.clientY;canvas.setPointerCapture(lookId)};canvas.onpointermove=e=>{if(e.pointerId!==lookId)return;input.look.x+=(e.clientX-lx)*.004;input.look.y+=(e.clientY-lz)*.004;lx=e.clientX;lz=e.clientY};canvas.onpointerup=canvas.onpointercancel=()=>{lookId=null};
$('jump').onpointerdown=()=>input.pressed.add('jump');
let last=performance.now(),frames=0,report=last;window.__hfWorldFactory={id:'puertaria-pilot',terrain,world,player,spawn,bridgeData,mesas,ready:true};
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(jid===null)input.move.set((keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0));
 if(survey){const speed=90,fx=Math.sin(rig.yaw),fz=Math.cos(rig.yaw);player.pos.x+=(fx*input.move.y-fz*input.move.x)*speed*dt;player.pos.z+=(fz*input.move.y+fx*input.move.x)*speed*dt;player.pos.y=Math.max(H(player.pos.x,player.pos.z)+55,55);player.viewY=player.pos.y;}
 else{world.stream(player.pos.x,player.pos.z);player.update(dt,input,rig.yaw)}
 if(Math.max(Math.abs(player.pos.x),Math.abs(player.pos.z))>2010||!Number.isFinite(player.pos.y)||player.pos.y< -35){survey=false;reset()}
 if(hero)hero.update(dt,player,game);else{marker.position.copy(player.pos);marker.position.y+=.9;marker.updateMatrixWorld(true)}
 rig.update(dt,player,input);input.look.set(0,0);input.pressed.clear();player.events.length=0;ring.rotation.z=now*.0002;gate.updateMatrixWorld(true);pipe.render(dt);
 frames++;if(now-report>1000){$('status').textContent='PISO 2 · PUERTARIA | '+Math.round(frames*1000/(now-report))+' FPS';frames=0;report=now}
}
requestAnimationFrame(frame);
