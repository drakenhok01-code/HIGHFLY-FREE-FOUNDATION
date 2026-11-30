import * as THREE from 'three';import {Player} from './game/player.js';import {CameraRig} from './game/camera.js';import {KayKitFreeHero} from './highfly/kaykit-free-hero.mjs';import {installHighflyDash} from './highfly/dash.mjs';import {installHighflyUniversalMotion} from './highfly/universal-motion.mjs';import {readAppearance,applyAppearance} from './highfly/p580-character-forge.mjs';import {installGreekSystem} from './hf-greek-system.js';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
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

export async function avatar(pipe,data){
 const p=new Player(data.world);installHighflyDash(p);installHighflyUniversalMotion(p);const {x,y,z}=data.spawn;p.spawn(x,y+.02,z,Math.PI);p.grounded=true;data.world.stream(x,z,4);
 const rig=new CameraRig(pipe.camera,data.world);rig.snap(p);const hero=await KayKitFreeHero.load(pipe);const appearance=readAppearance();if(appearance)applyAppearance(hero,appearance);
 const ctl=controls(pipe.renderer.domElement);ctl.title.textContent='HIGHFLY · ATHENAION SUPREMA HD LAB';window.__game={state:'playing',player:p,rig,world:data.world,input:ctl.input};window.__hero=hero;const system=await installGreekSystem(pipe,data,p,rig,hero,ctl);
 function tick(dt){if(system.game.state!=='playing'){system.beforeFrame();return}ctl.update();system.applyInput();p._hfCameraPitch=rig.pitch;data.world.stream(p.pos.x,p.pos.z,2);p.update(dt,ctl.input,rig.yaw);rig.update(dt,p,ctl.input);hero.update(dt,p);ctl.clear();system.afterFrame();p.events.length=0;hero.group?.updateMatrixWorld(true)}
 tick(1/60);return {p,rig,hero,tick};
}
