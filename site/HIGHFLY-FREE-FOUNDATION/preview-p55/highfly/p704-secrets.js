// P703 native secrets and first persistent monument quest.
const KEY='hf703-monolith-journal-v1',GROUP='hf703:temple:',N=16;
export const LORE={
 temple:['La corona invertida','El juramento de los dieciséis','El santuario permanece en silencio. Despertá a sus custodios, superá las dieciséis terrazas y reclamá la corona.'],
 loom:['Los hilos del tiempo','La trama que no se rompe','El telar conserva el recuerdo de la Fractura. Estudiá su inscripción de origen.'],
 wardens:['El último juramento','La vigilia de piedra','Los guardianes se arrodillaron ante algo que ya no existe. Registrá el juramento de los titanes.'],
 observatory:['El cielo perdido','Cartas del firmamento','El instrumento señala una estrella ausente. Leé el registro del observatorio.'],
 stair:['La puerta del vacío','El camino imposible','La escalera termina donde el mundo deja de responder. Alcanzá el umbral superior.'],
 choir:['Las voces de piedra','La primera resonancia','Las piedras recuerdan una melodía olvidada. Investigá el círculo del coro.'],
 needles:['La ciudad sin suelo','Las rutas del aire','Las agujas conservan las señales de una ciudad vertical. Registrá su plaza de llegada.'],
 span:['El esqueleto del valle','La senda del coloso','Un puente construido con la memoria de una bestia. Buscá la inscripción junto al cruce.'],
 orrery:['El calendario inmóvil','El círculo de los astros','Seis órbitas guardan un orden desaparecido. Investigá la base del mecanismo.'],
 cloister:['Los diez mil silencios','La celda del eco','Los habitantes del acantilado miraban una misma estrella. Leé su inscripción.'],
 isles:['La tierra que olvidó caer','El pacto del cielo','Las islas aún desafían la gravedad. Alcanzá el santuario de la isla madre.']
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x?.v===1)return x}catch{}return {v:1,discovered:{},read:{},temple:{status:'available',cleared:0,kills:{},rewarded:false},title:null}}
export function installSecrets(g,plan,buildings,ui,qa,inspect=false){
 const state=load(),p=g.player,W=g.world,t=plan.sites.find(s=>s.id==='temple'),live=new Map(),anchors=new Map();
 let frame=0,lastUI='',lastMessage='',until=0,encounter=null,regions=globalThis.__hfP555Regions?.regions;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch{return false}};
 const close=(a,d=10)=>a&&Math.hypot(p.pos.x-a.x,p.pos.z-a.z)<d&&Math.abs(p.pos.y-a.y)<3.5;
 const tell=(msg)=>{lastMessage=msg;until=performance.now()+6500;ui.message.textContent=msg;ui.message.hidden=false};
 const nativeClear=(a)=>{const V=p.pos.constructor,origin=new V(a.x,a.y+1.1,a.z);for(let i=0;i<8;i++){const d=new V(Math.cos(i*Math.PI/4),0,Math.sin(i*Math.PI/4));if(W.raycast(origin,d,1.2)<1.15)return false}return true};
 // Discover only after a physical visit to actual geometry (3D distance).
 function discover(s){if(state.discovered[s.id])return false;state.discovered[s.id]={at:Date.now()};save();syncPins();ui.refresh();tell('✦ Lugar descubierto: '+s.label);return true}
 function syncPins(){
  if(!Array.isArray(regions))return;
  const desired=plan.sites.filter(s=>state.discovered[s.id]).map(s=>({seed:'hf703:'+s.id,x:s.x,z:s.z,city:{name:s.label,theme:LORE[s.id][0]},hf703:true}));
  const previous=regions.filter(v=>v.hf703).map(v=>v.seed).join(',');
  if(previous===desired.map(v=>v.seed).join(','))return;
  for(let i=regions.length-1;i>=0;i--)if(regions[i].hf703)regions.splice(i,1);
  regions.push(...desired);
 }
 // The pre-existing map collector reads this array. Do not register undiscovered sites.
 if(!inspect)syncPins();
 function findAnchor(s){
  if(anchors.has(s.id))return anchors.get(s.id);
  const b=buildings.find(b=>b.site.id===s.id),bb=b.geo.boundingBox;
  const candidates=[];
  if(s.id==='temple')candidates.push({x:s.x,z:s.z+11,y:s.y});
  else if(s.interest)candidates.push(...s.interest);
  // Ground-level fallback for terrestrial sites, never for the summit/sky/sea objectives.
  if(!['stair','isles','observatory'].includes(s.id)){
   candidates.push(s.entry);
   for(let r=12;r<=Math.min(120,s.r*.65);r+=12)for(let i=0;i<16;i++){const a=i*Math.PI/8,x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r,y=g.terrain.heightAt(x,z);if(y>1.4)candidates.push({x,z,y})}
  }
  for(const a of candidates){if(!a||![a.x,a.y,a.z].every(Number.isFinite))continue;
   const f=W.floorBelow(a.x,a.y+1.2,a.z,3.5),water=W.waterLevel(a.x,a.z);
   if(!Number.isFinite(f)||Math.abs(f-a.y)>.55||(Number.isFinite(water)&&f<water+.1))continue;
   if(!nativeClear({...a,y:f}))continue;
   const out={x:a.x,y:f,z:a.z};anchors.set(s.id,out);return out;
  }
  return null;
 }
 function eraseWave(){
  if(!live.size)return;const owned=new Set(live.keys());
  g.enemies.list=g.enemies.list.filter(e=>!owned.has(e)||!e.alive);
  for(const k of ['projectiles','rings','blasts'])if(Array.isArray(g.enemies[k]))g.enemies[k]=g.enemies[k].filter(v=>!String(v.group??'').startsWith(GROUP));
  live.clear();encounter=null;
 }
 function waveLevel(){return state.temple.cleared*3+1}
 function waveY(){return t.y+waveLevel()*6}
 function waveSpec(k){if(k===15)return ['warden','brute'];if(k%4===3)return ['warden','seeker'];if(k%3===2)return ['toller','seeker'];return k<3?['hound','seeker']:['shade','hound']}
 function spawnWave(){
  const q=state.temple,stage=q.cleared;if(q.status!=='active'||stage>=N||encounter===stage)return;
  const Y=waveY(),positions=[{x:t.x+8.5,z:t.z-7},{x:t.x-8.5,z:t.z+7},{x:t.x+9,z:t.z+8},{x:t.x-9,z:t.z-8}],spec=waveSpec(stage);
  let staged=[];for(let i=0;i<spec.length;i++){
   const key=stage+':'+i;if(q.kills[key])continue;let found=null;
   for(const a of [positions[i],...positions]){if(staged.some(b=>Math.hypot(a.x-b.x,a.z-b.z)<3))continue;const f=W.floorBelow(a.x,Y+1.2,a.z,3.5);if(Math.abs(f-Y)>.12||!nativeClear({...a,y:f}))continue;found={...a,y:f,key,kind:spec[i]};break}
   if(!found){tell('El custodio no tiene una superficie segura. Reintentá al acercarte.');return}
   staged.push(found)
  }
  for(const a of staged){const e=g.enemies.spawn(a.kind,a.x,a.z,GROUP+stage,{hp:.9+stage*.035,dmg:.8+stage*.025,tint:.5,scale:1+stage*.012},a.y);
   if(!e||Math.abs(e.pos.y-a.y)>.2){g.enemies.list=g.enemies.list.filter(v=>v!==e);eraseWave();return}
   // Native combat/AI and drops. Quest progress is one-time per individual;
   // the native definition is cloned by mods, so XP can be bounded separately.
   live.set(e,a.key);
  }
  encounter=stage;
 }
 function finishStage(){
  const q=state.temple,k=q.cleared;if(waveSpec(k).every((_,i)=>q.kills[k+':'+i])){
   q.cleared++;q.status=q.cleared===N?'ready':'active';save();live.clear();encounter=null;
   tell(q.status==='ready'?'✦ Las dieciséis terrazas liberadas. Buscá la corona en la cima.':'✦ Terraza '+(k+1)+' liberada · siguiente piso: '+(q.cleared*3+1));
  }
 }
 g.on((type,event)=>{
  if(type!=='enemy'||event?.type!=='death'||!live.has(event.enemy)||state.temple.status!=='active')return;
  const key=live.get(event.enemy);live.delete(event.enemy);if(state.temple.kills[key])return;state.temple.kills[key]=true;save();finishStage();
 });
 const crown={x:t.x+9,z:t.z+8,y:t.y+288};
 function action(){if(inspect)return false;
  if(g.state!=='playing'||g.cine||p.state==='dead'||!p.grounded||p.health<=0)return false;
  const q=state.temple;
  if(state.discovered.temple&&q.status==='available'&&close(findAnchor(t),10)&&!p.inCombat){
   q.status='active';save();tell('✦ Misión EX iniciada: '+LORE.temple[1]);return true
  }
  if(q.status==='ready'&&close(crown,12)&&!p.inCombat){
   const api=g.__highflyRpg??globalThis.__highflyRpg;if(typeof api?.livingAward!=='function'){tell('La bolsa todavía no está disponible.');return false}
   // Commit the claim first; no repeat reward on reload. If saving fails, do not pay.
   q.status='done';q.rewarded=true;state.title='Ascendente de Monolith';if(!save()){q.status='ready';q.rewarded=false;state.title=null;return false}
   api.livingAward(500);g.xp+=350;g.save?.();api.render?.();tell('✦ Corona reclamada · 500 monedas · 350 resonancia · Ascendente de Monolith');return true
  }
  for(const s of plan.sites){if(s.id==='temple'||!state.discovered[s.id]||state.read[s.id])continue;
   const a=findAnchor(s);if(close(a,10)){state.read[s.id]={at:Date.now(),text:LORE[s.id][2]};save();tell('✦ Archivo registrado: '+LORE[s.id][1]);return true}
  }
  return false
 }
 function summary(){return {discovered:plan.sites.filter(s=>state.discovered[s.id]).map(s=>s.id),read:Object.keys(state.read),temple:{...state.temple,kills:{...state.temple.kills}},title:state.title,activeEnemies:[...live.keys()].filter(e=>e.alive).length,anchorCount:anchors.size,anchors:Object.fromEntries(anchors),mapPins:(regions??[]).filter(v=>v.hf703).map(v=>v.seed)}}
 function tick(){if(inspect){ui.action.hidden=true;return}
  if(g.state!=='playing'||g.cine||p.state==='dead'){ui.action.hidden=true;if(p.state==='dead')eraseWave();return}
  for(const b of buildings){const a=b.geo.boundingBox,dx=Math.max(a.min.x-p.pos.x,0,p.pos.x-a.max.x),dy=Math.max(a.min.y-p.pos.y,0,p.pos.y-a.max.y),dz=Math.max(a.min.z-p.pos.z,0,p.pos.z-a.max.z);
   if(Math.hypot(dx,dy,dz)<75&&Math.hypot(p.pos.x-b.site.x,p.pos.z-b.site.z)<b.site.r+50)discover(b.site)
  }
  const q=state.temple;
  if(q.status==='active'){
   const near=Math.hypot(p.pos.x-t.x,p.pos.z-t.z)<22&&Math.abs(p.pos.y-waveY())<2.1;
   if(near&&p.grounded)spawnWave();
   else if(live.size&&(Math.hypot(p.pos.x-t.x,p.pos.z-t.z)>85||Math.abs(p.pos.y-waveY())>15))eraseWave();
  }
  let label='';
  if(q.status==='available'&&state.discovered.temple&&close(findAnchor(t),10))label='Aceptar · El juramento de los dieciséis';
  if(q.status==='ready'&&close(crown,12))label='Reclamar la corona';
  if(!label)for(const s of plan.sites){if(s.id==='temple'||!state.discovered[s.id]||state.read[s.id]||Math.hypot(p.pos.x-s.x,p.pos.z-s.z)>s.r+50)continue;const a=findAnchor(s);if(close(a,10)){label='Investigar · '+LORE[s.id][1];break}}
  ui.action.hidden=!label||!p.grounded;ui.action.textContent=label;
  const details=Object.keys(state.discovered).length+'/11 descubiertos · '+Object.keys(state.read).length+'/10 archivos'+(q.status==='active'?' · Terraza '+(q.cleared+1)+'/16':q.status==='ready'?' · Corona disponible':q.status==='done'?' · Ascendente de Monolith':'');
  if(details!==lastUI){ui.progress.textContent=details;lastUI=details}
  if(performance.now()>until)ui.message.hidden=true;
 }
 const before=g.update;g.update=function(dt){const result=before.call(this,dt);if(++frame%8===0)tick();return result};
 ui.action.addEventListener('click',action);
 const api={summary,discovered:id=>!!state.discovered[id],objective:id=>{const s=plan.sites.find(s=>s.id===id);return anchors.get(id)??s?.interest?.[0]??s?.entry},lore:LORE};
 if(qa)api.qa={tick,action,findAnchor,waveY,crown,live};
 globalThis.__hfMonolithSecrets=api;return api
}
