import {installEpicPortal} from './p599-portal.js';
import {installNexus,route,read as nexusRead,write as nexusWrite,NATIVE,GREEK} from './p651-nexus.js';
import {installApexRuntime,placeApexPortal} from './p651-runtime.js';
// Shared transition bridge for approved R3 + approved compact floor.
const KEY='hf594-dimensional-gate-v1',REGION='highfly-unsung-regional-resume-p581',RPG='highfly-rpg-f014-v1',APPEARANCE='hf-p580-appearance-v1',SAVE='unsung-vale-save-v1';
const q=new URLSearchParams(location.search),floor=location.pathname.includes('/floor01-p599/'),travel=q.get('hftravel'),qa=q.get('hfqa')==='1';
const root=floor?new URL('../',location.href):new URL('./',location.href);
const overlay=()=>document.documentElement.classList.add('hf594-transit'),reveal=()=>document.documentElement.classList.remove('hf594-transit');
const read=(storage,key)=>{try{return JSON.parse(storage.getItem(key)||'null')}catch{return null}};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const log=(phase,extra={})=>{window.__hf594Stage={phase,...extra};console.info('HF594_GATE '+JSON.stringify(window.__hf594Stage))};
async function wait(fn,label,ms=240000){const end=performance.now()+ms;while(performance.now()<end){const result=fn();if(result)return result;await pause(100)}throw Error('Tiempo agotado: '+label)}
const finite=(p)=>p&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite);
const snap=p=>({x:p.pos.x,y:p.pos.y,z:p.pos.z,yaw:p.yaw});
const vitals=p=>({health:p.health,stamina:p.stamina,mana:p._hfMana});
function setVitals(p,v){if(!v)return;for(const [key,max,source] of [['health','healthMax','health'],['stamina','staminaMax','stamina'],['_hfMana','_hfManaMax','mana']])if(Number.isFinite(v[source])&&Number.isFinite(p[max]))p[key]=Math.max(key==='health'?1:0,Math.min(p[max],v[source]));}
function destination(path,phase){const url=new URL(path,root);if(phase)url.searchParams.set('hftravel',phase);if(qa)url.searchParams.set('hfqa','1');if(path.includes('floor01')){url.searchParams.set('q','low');url.searchParams.set('wrefl','0');url.searchParams.set('hfengine','unsung');url.searchParams.set('hfperf','gpu');if(qa)url.searchParams.set('hfpx','css');for(const k of ['hfdebug','hfpx','hfquality','hffixed'])if(q.has(k))url.searchParams.set(k,q.get(k))}return url.href}
function record(){const t=read(sessionStorage,KEY);return t?.v===1&&finite(t.returnPos)&&['floor','return'].includes(t.phase)?t:null}
function store(t){sessionStorage.setItem(KEY,JSON.stringify(t));if(read(sessionStorage,KEY)?.phase!==t.phase)throw Error('No se pudo guardar el viaje')}
function validGround(g,p){if(!finite(p))return false;const y=g.world.floorBelow(p.x,p.y+2.5,p.z,11),w=g.world.waterLevel(p.x,p.z);return Number.isFinite(y)&&Math.abs(y-p.y)<1.5&&(!Number.isFinite(w)||p.y>=w+.05)}
function safe(g){const p=g.player;return g.state==='playing'&&!g.cine&&!g.people?.talk&&p?.grounded&&p.state==='move'&&!p.inCombat&&p.health>0&&validGround(g,snap(p))}
function nativeStart(g){const lock=g.input.lockPointer;g.input.lockPointer=()=>{};try{g.start()}finally{g.input.lockPointer=lock}}
function button(label){
 const b=document.createElement('button');b.id='hf594-gate';b.type='button';b.textContent=label;b.hidden=true;
 // Dedicated center lane below the native P555 regional travel strip. Above HUD,
 // below all loading/error overlays. Never change the legacy travel button.
 b.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 72px);transform:translateX(-50%);z-index:100100;max-width:76vw;box-sizing:border-box;border:1px solid #bc9bef;border-radius:9px;background:#241735ee;color:#fff;font:600 13px system-ui;padding:10px 15px;touch-action:manipulation;pointer-events:auto;min-height:44px;white-space:normal;text-align:center';
 document.body.append(b);
 b.addEventListener('pointerdown',e=>log('portal-pointer',{world:floor?'floor_01':'aetheria',pointerType:e.pointerType,trusted:e.isTrusted,hit:document.elementFromPoint(e.clientX,e.clientY)?.id??null}));
 return b
}
function fail(e){console.error('HF594_GATE_FAILURE',e);log('error',{message:String(e)});reveal();const b=document.createElement('div');b.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#171025;color:white;display:grid;place-content:center;gap:16px;text-align:center;padding:24px;font:16px system-ui';b.textContent='No se pudo completar el viaje: '+e.message;const retry=document.createElement('button');retry.textContent='Reintentar este destino';retry.onclick=()=>location.reload();const original=document.createElement('button');original.textContent='Abrir Aetheria original';original.onclick=()=>location.replace(new URL('play-p581.html',root));b.append(retry,original);document.body.append(b)}
async function start(){
 log('waiting-world',{floor,travel,qa});
 if(floor){
  const a=await wait(()=>window.__MW?.ready&&window.__MW?.hfSystem?.ready&&window.__MW.hfAvatar?.frames>5&&window.__MW.hfAvatar,'Piso 1',360000),g=window.__game;
  const portal=a.portalPos;if(!portal)throw Error('Portal de llegada no registrado');
  window.__hf599Portal=installEpicPortal(g,portal,'PUERTA DE LOS TITANES');installApexRuntime(g,'monolith',q);if(!q.has('hfquality')&&!q.has('hfqa')&&!localStorage.getItem('highfly-graphics-profile-v1'))window.__hfUniversal?.setProfile?.('performance');
  const t=record();if(!t||t.phase!=='floor')throw Error('Viaje sin registro válido');
  if(travel==='greek-return'){
   const gr=nexusRead(GREEK);if(gr?.phase!=='return'||!validGround(g,gr.pos))throw Error('Regreso de Grecia inválido');
   g.world.stream(gr.pos.x,gr.pos.z,6);g.player.spawn(gr.pos.x,gr.pos.y,gr.pos.z,gr.pos.yaw);g.rig.snap(g.player);g.player.grounded=true;setVitals(g.player,gr.vitals);sessionStorage.removeItem(GREEK);window.__hf630Arrival='floor_01';
  }else if(travel==='floor')setVitals(g.player,t.vitals);
  window.__hf594Arrival={world:'floor_01',pos:snap(g.player),playing:g.state==='playing'};reveal();
  const pp=g.player.pos,y=g.world.floorBelow(portal.x,pp.y+5,portal.z,12),site={x:portal.x,z:portal.z,y:Number.isFinite(y)?y:pp.y,yaw:Math.atan2(pp.x-portal.x,pp.z-portal.z)};
  installNexus(g,'monolith',window.__hf599Portal,site,{safe:()=>safe(g)&&!!record(),near:()=>Math.hypot(g.player.pos.x-site.x,g.player.pos.z-site.z)<=18,depart(target){
   const token=record();if(!token||token.phase!=='floor')throw Error('No hay punto de regreso');g.player._hfProfessionSave?.();
   if(target==='aetheria'){store({...token,phase:'return',vitals:vitals(g.player)});overlay();location.replace(route(root,target,'return'))}
   else if(target==='athenaion'){nexusWrite(GREEK,{phase:'greece',from:'monolith',pos:snap(g.player),vitals:vitals(g.player)});overlay();location.replace(route(root,target,'greece'))}
  }});
  return;
 }
 let lastReady='';
 const g=await wait(()=>{
  const ready={player:!!window.__game?.player,ui:!!window.__ui,regions:Array.isArray(window.__hfP555Regions?.regions),hero:!!window.__hero?.diagnostics,director:!!window.__director,rpg:!!window.__highflyRpg};
  const key=JSON.stringify(ready);if(key!==lastReady){lastReady=key;log('native-readiness',ready)}
  return Object.values(ready).every(Boolean)&&window.__game;
 },'Aetheria: requisitos individuales registrados',480000);
 const regions=window.__hfP555Regions;
 const origin=g.sites?.spawn??{x:-519,z:-70};
 // The first experimental gate is at the ORIGINAL mirador, outside the Guildhall regions.
 const nativeGate={x:origin.x,z:origin.z};
 // Visible portal slightly off the arrival point, preserve the existing interaction radius.
 installApexRuntime(g,'aetheria',q);window.__hf599Portal=placeApexPortal(g,nativeGate,origin,installEpicPortal);
 const inRegion=p=>regions.regions.some(r=>p.x>r.bounds.minX&&p.x<r.bounds.maxX&&p.z>r.bounds.minZ&&p.z<r.bounds.maxZ);
 log('native-ready',{intro:g.introSeen,state:g.state,origin:nativeGate,boot:window.__boot?.at(-1)});
 if(travel==='return'){
  const t=record();if(!t||t.phase!=='return'||!g.introSeen||inRegion(t.returnPos))throw Error('Punto de regreso nativo inválido');
  const p=t.returnPos,stamp=Date.now();
  // P555 replaced P521 in R3. Restore only the current regional schema.
  localStorage.setItem(REGION,JSON.stringify({v:2,region:null,pos:p,at:stamp}));
  if(read(localStorage,REGION)?.at!==stamp)throw Error('No se pudo confirmar el guardado regional');
  g.world.stream(p.x,p.z,6);
  if(!validGround(g,p))throw Error('La colisión del punto de regreso cambió');
  g.player.spawn(p.x,p.y,p.z,p.yaw);g.rig.snap(g.player);g.rig.yaw=p.yaw;g.player.grounded=true;
  nativeStart(g);
  await wait(()=>g.state==='playing'&&!regions.busy&&Math.hypot(g.player.pos.x-p.x,g.player.pos.z-p.z)<1&&Math.abs(g.player.pos.y-p.y)<1.5&&g.player.grounded,'restauración de Aetheria',90000);
  // Allow native regional resume to finish its first frame before applying current vitals.
  await pause(500);setVitals(g.player,t.vitals);
  if(Math.hypot(g.player.pos.x-p.x,g.player.pos.z-p.z)>1.5)throw Error('La posición cambió durante la restauración');
  sessionStorage.removeItem(KEY);
  const clean=new URL(location.href);clean.searchParams.delete('hftravel');history.replaceState(null,'',clean);
  window.__hf594Arrival={world:'aetheria',pos:snap(g.player),playing:g.state==='playing'};
  log('native-arrived',{pos:snap(g.player)});reveal();
 }
 const site={...window.__hfApexPortal,yaw:Math.atan2(nativeGate.x-window.__hfApexPortal.x,nativeGate.z-window.__hfApexPortal.z)};
 installNexus(g,'aetheria',window.__hf599Portal,site,{safe:()=>g.introSeen&&safe(g)&&!regions.busy&&!inRegion(snap(g.player)),near:()=>Math.hypot(g.player.pos.x-site.x,g.player.pos.z-site.z)<=18,depart(target){
  const p=snap(g.player);g.player._hfProfessionSave?.();g.save();if(!read(localStorage,SAVE)?.intro)throw Error('Guardado nativo no confirmado');
  const stamp=Date.now();localStorage.setItem(REGION,JSON.stringify({v:2,region:null,pos:p,at:stamp}));if(read(localStorage,REGION)?.at!==stamp)throw Error('Guardado regional no confirmado');
  store({v:1,phase:'floor',returnPos:p,vitals:vitals(g.player),at:stamp});
  if(target==='athenaion')nexusWrite(GREEK,{phase:'greece',from:'aetheria',pos:p,vitals:vitals(g.player)});
  else sessionStorage.removeItem(GREEK);
  overlay();if(document.pointerLockElement)document.exitPointerLock?.();location.replace(route(root,target,target==='athenaion'?'greece':'floor'));
 }});
 window.__hf594Gate={world:'aetheria',origin:nativeGate};
}
start().catch(fail);
