// P592: one real R3 Player and KayKit actor inside the compact world.
import * as THREE from 'three';
import {Player} from './game/player.js';
import {CollisionWorld} from './game/collision.js';
import {CameraRig} from './game/camera.js';
import {installHighflyDash} from './highfly/dash.mjs';
import {installHighflyUniversalMotion} from './highfly/universal-motion.mjs';
import {KayKitFreeHero} from './highfly/kaykit-free-hero.mjs';
import {readAppearance,applyAppearance} from './highfly/p580-character-forge.mjs';
import {installFloorSystem} from './hf-system.js';
import {installIntegrity} from './hf-integrity.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function controls(canvas){
 const held=new Set(),pressed=new Set(),keys=new Set(),move={x:0,y:0},look={x:0,y:0};
 const input={held,pressed,move,look,zoom:0,enabled:true};
 const keyMap={Space:'jump',ShiftLeft:'sprint',ShiftRight:'sprint',KeyV:'dash',KeyF:'attack',KeyQ:'dodge',KeyE:'interact'};
 window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);const a=keyMap[e.code];if(a){if(!held.has(a))pressed.add(a);held.add(a)}});
 window.addEventListener('keyup',e=>{keys.delete(e.code);const a=keyMap[e.code];if(a)held.delete(a)});
 window.addEventListener('blur',()=>{keys.clear();held.clear();pressed.clear();move.x=move.y=0});
 const hud=document.createElement('div');hud.id='hf592-hud';
 hud.style.cssText='position:fixed;inset:0;z-index:1000;pointer-events:none;color:#fff;font:600 13px system-ui';
 const style=document.createElement('style');style.textContent='.hf592-btn{pointer-events:auto;touch-action:none;border-radius:50%;width:58px;height:58px;background:#211638c9;color:white;border:1px solid #b295ef;font:600 11px system-ui;user-select:none}.hf592-btn:active{background:#7951bd}';document.head.append(style);
 const title=document.createElement('div');title.style.cssText='position:absolute;top:12px;left:12px;background:#19132bba;padding:10px;border-radius:9px';title.textContent='HIGHFLY · Valle de los Titanes';hud.append(title);
 const stick=document.createElement('div');stick.id='hf592-stick';stick.style.cssText='position:absolute;bottom:26px;left:26px;width:116px;height:116px;border:2px solid #b398ed99;background:#23193977;border-radius:50%;pointer-events:auto;touch-action:none';
 const knob=document.createElement('div');knob.style.cssText='position:absolute;left:37px;top:37px;width:42px;height:42px;border-radius:50%;background:#bd9bf0aa;pointer-events:none';stick.append(knob);hud.append(stick);
 let sid=null,sx=0,sy=0;
 const pos=e=>{const b=stick.getBoundingClientRect();let x=(e.clientX-b.left-b.width/2)/47,y=(e.clientY-b.top-b.height/2)/47;const d=Math.hypot(x,y);if(d>.07){const a=Math.min(1,(d-.07)/.93)/d;sx=x*a;sy=-y*a}else sx=sy=0;knob.style.transform='translate('+sx*37+'px,'+(-sy*37)+'px)'};
 stick.onpointerdown=e=>{sid=e.pointerId;stick.setPointerCapture(sid);pos(e)};
 stick.onpointermove=e=>{if(e.pointerId===sid)pos(e)};
 const stop=e=>{if(e.pointerId===sid){sid=null;sx=sy=0;knob.style.transform=''}};
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=stop;
 let lid=null,lx=0,ly=0;
 canvas.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth*.36)return;lid=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(lid)});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId===lid){look.x+=(e.clientX-lx)*.004;look.y+=(e.clientY-ly)*.004;lx=e.clientX;ly=e.clientY}});
 const endLook=e=>{if(e.pointerId===lid)lid=null};canvas.addEventListener('pointerup',endLook);canvas.addEventListener('pointercancel',endLook);canvas.style.touchAction='none';
 const buttons=document.createElement('div');buttons.style.cssText='position:absolute;right:20px;bottom:20px;display:grid;grid-template-columns:repeat(3,58px);gap:10px';hud.append(buttons);
 for(const [a,label] of [['sprint','CORRER'],['jump','SALTO'],['dash','DASH'],['dodge','ROLL'],['attack','ATK'],['interact','USAR']]){
  const b=document.createElement('button');b.className='hf592-btn';b.id='hf592-'+a;b.textContent=label;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(!held.has(a))pressed.add(a);held.add(a)};
  const up=()=>held.delete(a);b.onpointerup=b.onpointercancel=b.onlostpointercapture=up;buttons.append(b);
 }
 document.body.append(hud);
 return {input,update(){let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),y=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);if(sid!==null){x=sx;y=sy}const n=Math.max(1,Math.hypot(x,y));move.x=x/n;move.y=y/n},clear(){pressed.clear();look.x=look.y=0},title};
}
export async function installAvatar(ctx,MW){
 const world=new CollisionWorld({heightAt:ctx.heightAt});
 // Original lake and pond levels; do not substitute the old cropped-map water plane.
 world.waterLevel=(x,z)=>{const y=ctx.heightAt(x,z);let level=y<(ctx.water?.level??0)?(ctx.water?.level??0):-Infinity;for(const pond of ctx.water?.ponds??[]){if((x-pond.x)**2+(z-pond.z)**2<pond.r**2&&y<pond.level)level=Math.max(level,pond.level)}return level};
 // Use actual immutable landmark surfaces in world space, built on approach.
 const eligible=[];
 for(const lm of [...ctx.landmarks,...(MW.moduleObjects.ruins??[]).map(object=>({object})),...(MW.moduleObjects.rocks??[]).map(object=>({object}))]){
  lm.object?.updateMatrixWorld(true);
  lm.object?.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry?.attributes?.position||o.material?.transparent||o.userData.hfLiquid||/float|glow|lamp|water|leaf|pools|mist|falls|sprite/i.test(o.name+' '+(o.material?.name??'')))return;
   const g=o.geometry;if(g.attributes.position.count>150000&&!o.name.startsWith('HF_TEMPLE_BASE_'))return;if(!g.boundingBox)g.computeBoundingBox();const box=g.boundingBox.clone().applyMatrix4(o.matrixWorld);const center=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
   if(![center.x,center.z,size.x,size.z].every(Number.isFinite))return;
   eligible.push({mesh:o,box});
   world.addLazy(center.x,center.z,Math.hypot(size.x,size.z)/2,()=>{
    const src=o.geometry,geo=new THREE.BufferGeometry();
    geo.setAttribute('position',src.attributes.position.clone());if(src.index)geo.setIndex(src.index.clone());geo.applyMatrix4(o.matrixWorld);geo.computeBoundingBox();return geo;
   });
  });
 }
 const integrity=installIntegrity(ctx,world);
 const p=new Player(world);installHighflyDash(p);installHighflyUniversalMotion(p);
 const [sx,,sz]=ctx.layout.SPAWN.position;
 // Original arrival hill, find nearest dry gentle ground; no change to terrain.
 let spawn=null;
 for(let r=0;r<=240&&!spawn;r+=8){for(let i=0;i<32;i++){const a=i*Math.PI/16,x=sx+r*Math.cos(a),z=sz+r*Math.sin(a),y=ctx.heightAt(x,z);if(y>5&&ctx.slopeAt(x,z)<.22&&!ctx.layout.isReserved(x,z,8)&&world.waterLevel(x,z)===-Infinity){spawn={x,y,z};break}}}
 if(!spawn)throw Error('No safe ground near original Monolith arrival');
 const {x,y,z}=spawn;
 const originalSpawn=ctx.layout.SPAWN;
 ctx.layout={...ctx.layout,SPAWN:{...originalSpawn,position:[x,y,z]}};
 const yaw=Math.atan2(originalSpawn.lookAt[0]-x,originalSpawn.lookAt[2]-z);p.spawn(x,y+.02,z,yaw);p.grounded=true;
 const camera=new CameraRig(ctx.camera,world);camera.snap(p);camera.yaw=yaw;
 const hero=await KayKitFreeHero.load({scene:ctx.scene});
 const appearance=readAppearance();if(appearance)applyAppearance(hero,appearance);
 const ctl=controls(ctx.canvas);hero.update(.016,p);
 const status={world:'floor_01',player:p,hero,rig:camera,collision:world,input:ctl.input,frames:0,maxY:p.pos.y,events:[],eligibleSolids:eligible.length,integrity,portalPos:{x:x+7,z},spawn:{x,y,z}};
 MW.hfAvatar=status;window.__hero=hero;
 const sys=installFloorSystem(ctx,MW,status,ctl);
 const portal=new THREE.Group();portal.name='HF592_MIRADOR_PORTAL';portal.position.set(x+7,ctx.heightAt(x+7,z)+2.8,z);
 const m=new THREE.MeshBasicMaterial({color:0xa879ff});portal.add(new THREE.Mesh(new THREE.TorusGeometry(2.45,.12,10,64),m));ctx.scene.add(portal);integrity.streamTrunks(x,z);world.stream(x,z,2);
 ctx.onUpdate(dt=>{
  const step=clamp(dt,0,.05);sys.beforeFrame();if(sys.game.state!=='playing'){ctl.clear();return;}ctl.update();sys.applyInput();p._hfCameraPitch=camera.pitch;
  integrity.streamTrunks(p.pos.x,p.pos.z);
  world.stream(p.pos.x,p.pos.z,2);
  p.update(step,ctl.input,camera.yaw);
  const r=Math.hypot(p.pos.x,p.pos.z);if(r>ctx.layout.WORLD.playRadius){p.pos.x*=ctx.layout.WORLD.playRadius/r;p.pos.z*=ctx.layout.WORLD.playRadius/r;p.vel.x=p.vel.z=0}
  if(p.pos.y>ctx.layout.WORLD.maxAltitude){p.pos.y=ctx.layout.WORLD.maxAltitude;p.vel.y=Math.min(0,p.vel.y)}
  if(p.state==='dead'||!Number.isFinite(p.pos.y)||p.pos.y<-70){p.spawn(x,y+.02,z,yaw);camera.snap(p)}
  camera.update(step,p,ctl.input);hero.update(step,p);sys.afterFrame();ctl.clear();
  status.frames++;status.maxY=Math.max(status.maxY,p.pos.y);
  for(const e of p.events.splice(0))if(status.events.length<300)status.events.push(e.type);
  if(status.frames%20===0)ctl.title.textContent='HIGHFLY · Piso 1 · HP '+Math.round(p.health)+' · Energía '+Math.round(p.stamina);
 },-100);
}
