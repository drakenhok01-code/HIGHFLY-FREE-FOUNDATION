import {installCharacterForge} from './p580-character-forge.mjs';
import {validResumePosition} from './p521-resume-position.mjs';
const KEY='highfly-unsung-regional-resume-p581',ARCHIVE='hf650-retired-region-resume-v1';
export async function installP555Regions(game,{pipe,terrain,water,forest=globalThis.__forest}){
 const forge=installCharacterForge(game),nativeIds=(game.people?.list??[]).map(n=>n.def.id);
 const oldRead=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}};
 let restored=false,last=0,migrated=false;
 const qa=new URLSearchParams(location.search).has('hfqa');
 function save(){if(qa||!restored||game.cine||!['playing','paused','menu'].includes(game.state))return false;const p=game.player;if(!p?.grounded||p.state!=='move'||p.health<=0)return false;const pos={x:p.pos.x,y:p.pos.y,z:p.pos.z,yaw:p.yaw};if(!validResumePosition(pos,game.world))return false;try{localStorage.setItem(KEY,JSON.stringify({v:2,region:null,pos,at:Date.now()}));return true}catch{return false}}
 function restore(){if(restored||game.state!=='playing'||game.cine||!game.introSeen)return;restored=true;const saved=oldRead();if(!saved)return;
  let p=saved.pos;if(saved.region!=null){try{localStorage.setItem(ARCHIVE,JSON.stringify(saved))}catch{};migrated=true;p=game.sites?.spawn??game.checkpoint}
  if(!p||![p.x,p.y,p.z].every(Number.isFinite))return;game.world.stream(p.x,p.z,8);const yaw=Number.isFinite(p.yaw)?p.yaw:0;
  const candidate={x:p.x,y:p.y,z:p.z,yaw};
  if(!validResumePosition(candidate,game.world)){if(migrated)game.respawnAtCheckpoint();return}
  game.player.spawn(candidate.x,candidate.y,candidate.z,yaw);game.player.grounded=true;game.rig.snap(game.player);game.rig.yaw=yaw;
  if(migrated)try{localStorage.setItem(KEY,JSON.stringify({v:2,region:null,pos:candidate,at:Date.now()}))}catch{}
 }
 // Original native systems retain their own geometry, terrain/water/forest, professions, story NPCs and quests.
 // No Guildhall terrain hook, no region tree masking, no region NPC loader, no region asset requests.
 const metrics=()=>({nativeOnly:true,seed:null,destination:null,visible:0,total:0,solids:0,queued:0,busy:false,waterMeshes:0,nativeIds:[...nativeIds],population:0,migrated,restored,forestTrees:forest?.trees?.length??null,opaque:null});
 globalThis.__hfLivingWorld={forge,native:{residents:[],metrics:()=>({population:0,active:0,drawn:0,seed:null})},residents:[],nodes:[],near:()=>null,talk:()=>false,record:()=>null,update:()=>forge.update(),seed:null};
 pipe.onBeforeScene.push(()=>{forge.update();if(!qa){restore();if(performance.now()-last>8000){last=performance.now();save()}}});
 if(!qa){document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save()});window.addEventListener('pagehide',save);for(const k of ['pause','toHome']){const original=game[k];if(typeof original==='function')game[k]=function(...a){save();return original.apply(this,a)}}}
 game.world.hfRegionWalkway=()=>null;
 const api={regions:[],beacons:{},active:null,busy:false,metrics,open:async()=>false,clear:()=>true,travelToBeacon:()=>false,nearSeat:()=>null,nearBoat:()=>false,boatStep:()=>false,fishingWater:()=>false,ensureFishing:()=>false,qaBoat:()=>null,qaIntegrity:()=>null,qaJumpCenter:()=>false};
 globalThis.__hf650Native=api;return api;
}
