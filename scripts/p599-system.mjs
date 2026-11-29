import {attachHighflyTouch,applyHighflyTouch,isTouchDevice} from './highfly/mobile-touch.mjs';
import {installPremiumRpgUI} from './highfly/premium-rpg.mjs';
import {loadRpgState} from './highfly/rpg-core.mjs';
import {cartographicColor} from './highfly/p494-cartographic-map.mjs';
import {createFloorAtlas} from './hf-atlas.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function installFloorSystem(ctx,MW,status,ctl){
 const {player,hero,rig,collision:world,input}=status;
 const listeners=[];
 input._dx=0;input._dy=0;input.sensitivity=1;input.invertY=false;
 input.lockPointer=()=>{};input.unlockPointer=()=>{};
 // Keep the original save keys, do not initialize or replace a user's saved inventory.
 const native=(()=>{try{return JSON.parse(localStorage.getItem('unsung-vale-save-v1')||'{}')}catch{return {}}})();
 const saved=loadRpgState();
 Object.assign(player.up,native.up??{});player.health=player.healthMax;player.stamina=player.staminaMax;
 const targets=ctx.layout.LANDMARKS.map(s=>({id:'floor01:'+s.id,x:s.x,z:s.z,label:s.name,detail:'Monumento del Valle de los Titanes',kind:'landmark'}));
 targets.push({id:'floor01:arrival',x:ctx.layout.SPAWN.position[0],z:ctx.layout.SPAWN.position[2],label:'Mirador de llegada',detail:'Portal dimensional · visual',kind:'pylon'});
 const game={player,hero,rig,world,input,pipe:{scene:ctx.scene,renderer:ctx.renderer,camera:ctx.camera},state:'playing',menu:null,cine:false,xp:native.xp??0,objective:'Explorá el Valle de los Titanes',quests:{active:[],state:{},progress:()=>[0,0]},people:{list:[],talk:null},enemies:{list:[]},spires:[],hfFloorId:'floor_01',hfFloorTargets:targets,
 on(fn){listeners.push(fn)},emit(type,data={}){for(const fn of listeners)fn(type,data)},
 openMenu(name){if(this.state!=='playing')return;this.state='menu';this.menu=name;input.enabled=false;input.held.clear();input.pressed.clear();this.emit('state',{state:'menu',menu:name})},
 closeMenu(){this.state='playing';this.menu=null;input.enabled=true;this.emit('state',{state:'playing'})},
 hfFloorMap(){
  const c=document.createElement('canvas');c.width=c.height=560;const k=c.getContext('2d');const half=ctx.layout.WORLD.half,scale=560/(half*2),step=4;
  for(let x=0;x<560;x+=step)for(let z=0;z<560;z+=step){
   const wx=x/scale-half,wz=z/scale-half,h=ctx.heightAt(wx,wz),n=ctx.normalAt(wx,wz);
   const color=cartographicColor(h,h<0,Math.hypot(n.x,n.z),n.x*15+n.z*9);
   k.fillStyle='rgb('+color.map(Math.round).join(',')+')';k.fillRect(x,z,step,step);
  }
  const pin=(x,z,name,color)=>{const px=(x+half)*scale,pz=(z+half)*scale;k.fillStyle=color;k.beginPath();k.arc(px,pz,5,0,Math.PI*2);k.fill();k.font='bold 11px system-ui';k.strokeStyle='#0d1522';k.lineWidth=3;k.strokeText(name,px+8,pz-7);k.fillText(name,px+8,pz-7)};
  for(const t of targets)pin(t.x,t.z,t.label,'#e4ce90');pin(player.pos.x,player.pos.z,'Vos','#8af4ff');
  return c.toDataURL('image/webp',.85);
 }};
 const atlas=createFloorAtlas(ctx,game,status.integrity);
 game.hfPaintAtlas=atlas.paint;game.hfFloorMap=atlas.overview;
 window.__game=game;
 if(isTouchDevice()){
  attachHighflyTouch(input);
  if(input.highflyTouch){document.getElementById('hf592-hud')?.remove();input.highflyTouch.setSkillBindings?.(saved.skillSlots)}
 }
 const api=installPremiumRpgUI(game);
 if(!api)throw Error('HIGHFLY RPG UI unavailable');
 window.__highflyRpg=api;
 // The original editor and climate controls target Aetheria; prevent dead links here.
 const floorStyle=document.createElement('style');floorStyle.textContent='#hf-rpg .hf-world-forge-link,#hf-rpg .hf-climate-settings{display:none!important}';document.head.append(floorStyle);
 MW.hfSystem={game,api,targets,ready:true,initialCoins:api.state.coins};
 window.__highflySetGraphics=mode=>{if(ctx.hfUniversal)return ctx.hfUniversal.setProfile(mode);const r={performance:.65,balanced:.85,quality:1}[mode];if(!r)return false;ctx.renderer.setPixelRatio(r);ctx.resize();return true};
 return {
  game,
  beforeFrame(){if(game.state!=='playing'&&input.highflyTouch)applyHighflyTouch(input)},
  applyInput(){
   if(!input.highflyTouch)return;
   // Touch held actions are recomputed from the real HUD each frame.
   input.held.clear();applyHighflyTouch(input);
   const sens=clamp(input.sensitivity,.3,2.5)*.0025;
   input.look.x+=input._dx*sens;input.look.y+=input._dy*sens*(input.invertY?-1:1);input._dx=input._dy=0;
  },
  afterFrame(){if(input.highflyTouch)input.held.clear()}
 };
}
