// P590 R3 pilot: no main menu on portal return. Only the experimental entry loads this.
const KEY='hf590-travel-v1', REGION='highfly-unsung-regional-resume-p581';
const params=new URLSearchParams(location.search);
const returning=params.get('hftravel')==='return';
const btn=document.createElement('button');
btn.id='hf590-enter';btn.textContent='Portal experimental · Valle de los Titanes';
btn.style.cssText='position:fixed;top:max(12px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:10000;background:#211535;color:#fff;border:1px solid #b69ae9;padding:10px 18px;border-radius:9px;font:600 14px system-ui;pointer-events:auto';
btn.hidden=true;document.body.append(btn);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,ms=120000){const end=performance.now()+ms;while(performance.now()<end){const v=fn();if(v)return v;await sleep(100)}throw Error('Tiempo de carga agotado')}
function snapshot(){
 const g=window.__game,r=window.__hfP555Regions,p=g?.player;
 if(!g||!r||r.busy||g.state!=='playing'||g.cine||!g.introSeen||!p?.grounded||p.health<=0||p.state!=='move')return null;
 const pos={x:p.pos.x,y:p.pos.y,z:p.pos.z,yaw:p.yaw};
 if(!Object.values(pos).every(Number.isFinite))return null;
 const inRegion=r.regions.find(v=>v.bounds&&pos.x>=v.bounds.minX&&pos.x<=v.bounds.maxX&&pos.z>=v.bounds.minZ&&pos.z<=v.bounds.maxZ);
 if(inRegion&&r.active!==inRegion.seed)return null;
 if(!window.__hfP521Resume?.save())return null;
 g.save?.();
 const record={v:2,region:inRegion?.seed??null,pos,at:Date.now()};
 localStorage.setItem(REGION,JSON.stringify(record));
 sessionStorage.setItem(KEY,JSON.stringify({v:1,destination:'aetheria',record}));
 return record;
}
btn.addEventListener('click',()=>{
 try{
  if(!snapshot()){alert('Para viajar, situate sobre suelo firme, fuera del combate y del vuelo.');return;}
  btn.disabled=true;
  if(document.pointerLockElement)document.exitPointerLock?.();
  location.replace('./monolith-p590/index.html?q=low&hftravel=1');
 }catch(e){console.error(e);alert('No se pudo guardar el punto de regreso. No se inició el viaje.');}
});
async function boot(){
 const g=await until(()=>window.__game?.player&&window.__ui&&window.__hfP555Regions&&window.__hfP521Resume&&window.__game);
 const r=window.__hfP555Regions;
 if(returning){
  const token=JSON.parse(sessionStorage.getItem(KEY)||'null');
  const rec=token?.record,p=rec?.pos;
  if(token?.v!==1||token.destination!=='aetheria'||rec?.v!==2||!p||![p.x,p.y,p.z,p.yaw].every(Number.isFinite)||!g.introSeen)throw Error('No hay un regreso guardado válido');
  localStorage.setItem(REGION,JSON.stringify(rec));
  // Start the existing game, not UI._begin(), which calls respawnAtCheckpoint().
  const lock=g.input.lockPointer;g.input.lockPointer=()=>{};
  try{g.start()}finally{g.input.lockPointer=lock}
  if(rec.region==null){
    g.world.stream(p.x,p.z,6);
    const floor=g.world.floorBelow(p.x,p.y+2.5,p.z,11);
    if(!Number.isFinite(floor)||Math.abs(floor-p.y)>2.5)throw Error('El suelo de regreso no coincide');
    g.player.spawn(p.x,p.y,p.z,p.yaw);g.rig.snap(g.player);g.rig.yaw=p.yaw;
  }
  // Native region resume opens its own sector and restores the recorded position.
  await until(()=>!r.busy&&(rec.region==null||r.active===rec.region)&&g.state==='playing'&&Math.hypot(g.player.pos.x-p.x,g.player.pos.z-p.z)<2&&Math.abs(g.player.pos.y-p.y)<3,90000);
  sessionStorage.removeItem(KEY);
  history.replaceState(null,'',location.pathname);
  document.documentElement.classList.remove('hf590-returning');
  window.__hf590Arrival={world:'aetheria',pos:{...p},region:rec.region,playing:g.state==='playing'};
 }
 btn.hidden=false;
 setInterval(()=>{btn.hidden=g.state!=='playing'||g.cine;btn.disabled=!!r.busy},250);
}
boot().catch(e=>{
 console.error('HF590 direct travel:',e);
 document.documentElement.classList.remove('hf590-returning');
 const error=document.createElement('div');error.setAttribute('role','alert');error.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#171020;color:white;display:grid;place-content:center;gap:16px;text-align:center;padding:24px;font:16px system-ui';
 error.textContent='No pudimos completar el viaje: '+e.message;
 const back=document.createElement('button');back.textContent='Abrir R3 original';back.onclick=()=>location.replace('./play-p581.html');error.append(back);document.body.append(error);
});
