import * as THREE from 'three';
import {installPremiumRpgUI} from './highfly/premium-rpg.mjs';
import {attachHighflyTouch,applyHighflyTouch,isTouchDevice} from './highfly/mobile-touch.mjs';
import {installEpicPortal} from './hf-portal.js';
const KEY='hf630-greece-travel-v1',q=new URLSearchParams(location.search);
const read=(s,k)=>{try{return JSON.parse(s.getItem(k)||'null')}catch{return null}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const vital=p=>({health:p.health,stamina:p.stamina,mana:p._hfMana});
const apply=(p,v)=>{for(const [k,m,s] of [['health','healthMax','health'],['stamina','staminaMax','stamina'],['_hfMana','_hfManaMax','mana']])if(Number.isFinite(v?.[s])&&Number.isFinite(p[m]))p[k]=clamp(v[s],0,p[m])};
export async function installGreekSystem(pipe,data,p,rig,hero,ctl){
 const input=ctl.input,native=read(localStorage,'unsung-vale-save-v1')??{},listeners=[],token=read(sessionStorage,KEY),arrival=q.get('hftravel')==='greece';
 Object.assign(p.up,native.up??{});p.health=p.healthMax;p.stamina=p.staminaMax;
 const game={player:p,hero,rig,world:data.world,input,pipe,state:'playing',menu:null,cine:false,xp:native.xp??0,objective:'Explorá Athenaion',quests:{active:[],state:{},progress:()=>[0,0]},people:{list:[],talk:null},enemies:{list:[]},spires:[],hfFloorId:'floor_02',hfFloorTargets:[{id:'floor02:arrival',x:data.spawn.x,z:data.spawn.z,label:'Portal de Athenaion',detail:'Regreso a Monolith',kind:'pylon'}],on(fn){listeners.push(fn)},emit(t,d={}){for(const fn of listeners)fn(t,d)},openMenu(name){if(this.state!=='playing')return;this.state='menu';this.menu=name;input.enabled=false;input.held.clear();input.pressed.clear();this.emit('state',{state:'menu',menu:name})},closeMenu(){this.state='playing';this.menu=null;input.enabled=true;this.emit('state',{state:'playing'})}};
 window.__game=game;input._dx=0;input._dy=0;input.sensitivity=1;input.invertY=false;input.lockPointer=()=>{};input.unlockPointer=()=>{};
 // Direct standalone testing remains independent of the RPG save.
 if(arrival){
  if(token?.phase!=='greece'||!token.pos||![token.pos.x,token.pos.y,token.pos.z,token.pos.yaw].every(Number.isFinite))throw Error('Viaje de Grecia sin registro válido');
  if(isTouchDevice()){attachHighflyTouch(input);if(input.highflyTouch)document.getElementById('hf592-hud')?.remove()}
  const api=installPremiumRpgUI(game);if(!api)throw Error('RPG no disponible');window.__highflyRpg=api;apply(p,token.vitals);
  const css=document.createElement('style');css.textContent='#hf-rpg .hf-world-forge-link,#hf-rpg .hf-climate-settings{display:none!important}';document.head.append(css);
  const site={x:data.spawn.x,z:data.spawn.z+3},portal=installEpicPortal(game,site,'MONOLITH');if(!portal)throw Error('Portal de regreso ausente');
  window.__hf630Portal=portal;
  const btn=document.createElement('button');btn.id='hf630-return';btn.textContent='✦ Portal · Volver a Monolith';btn.style.cssText='position:fixed;left:50%;top:72px;transform:translateX(-50%);z-index:100101;background:#231638ee;color:white;border:1px solid #e1bd71;border-radius:9px;padding:11px 15px;min-height:44px;font:600 13px system-ui';document.body.append(btn);
  const safe=()=>game.state==='playing'&&p.grounded&&p.state==='move'&&!p.inCombat&&p.health>0&&Math.hypot(p.pos.x-site.x,p.pos.z-site.z)<18;
  btn.onclick=()=>{if(!safe())return;const t=read(sessionStorage,KEY);if(t?.phase!=='greece')return;p._hfProfessionSave?.();sessionStorage.setItem(KEY,JSON.stringify({...t,phase:'return',vitals:vital(p)}));btn.disabled=true;const url=new URL('../floor01-p599/tower-p630.html',location.href);url.searchParams.set('hftravel','greek-return');for(const k of ['hfqa','hfpx','hfdebug','hfquality'])if(q.has(k))url.searchParams.set(k,q.get(k));location.replace(url)};
  const refresh=()=>{btn.hidden=Math.hypot(p.pos.x-site.x,p.pos.z-site.z)>18||game.state!=='playing';btn.disabled=!safe()};refresh();setInterval(refresh,250);window.__hf630Arrival='floor_02';
 }
 return {game,beforeFrame(){if(input.highflyTouch)applyHighflyTouch(input)},applyInput(){if(!input.highflyTouch)return;input.held.clear();applyHighflyTouch(input);const s=clamp(input.sensitivity,.3,2.5)*.0025;input.look.x=input._dx*s;input.look.y=input._dy*s*(input.invertY?-1:1);input._dx=input._dy=0},afterFrame(){if(input.highflyTouch)input.held.clear()}};
}
