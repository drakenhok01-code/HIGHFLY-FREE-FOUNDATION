import {installEpicPortal} from './p599-portal.js';
const KEY='hf630-greece-travel-v1';
const read=()=>{try{return JSON.parse(sessionStorage.getItem(KEY)||'null')}catch{return null}};
const snap=p=>({x:p.pos.x,y:p.pos.y,z:p.pos.z,yaw:p.yaw});
export async function attachGreekTravel(g,a,root,q,record,store,validGround,safe,overlay,setVitals,vitals){
 const p=g.player,site={x:a.spawn.x-7,z:a.spawn.z};window.__hf630Portal=installEpicPortal(g,site,'ATHENAION');
 const t=read();if(q.get('hftravel')==='greek-return'){
  if(t?.phase!=='return'||!record()||!validGround(g,t.pos))throw Error('Regreso de Grecia inválido');
  g.world.stream(t.pos.x,t.pos.z,6);p.spawn(t.pos.x,t.pos.y,t.pos.z,t.pos.yaw);g.rig.snap(p);p.grounded=true;setVitals(p,t.vitals);sessionStorage.removeItem(KEY);window.__hf630Arrival='floor_01';
 }
 const b=document.createElement('button');b.id='hf630-greek-gate';b.textContent='✦ Portal · Athenaion';b.hidden=true;b.style.cssText='position:fixed;left:50%;top:124px;transform:translateX(-50%);z-index:100101;background:#231638ee;color:white;border:1px solid #e1bd71;border-radius:9px;padding:10px 14px;min-height:44px;font:600 13px system-ui';document.body.append(b);
 const nearby=()=>Math.hypot(p.pos.x-site.x,p.pos.z-site.z)<18;
 setInterval(()=>{b.hidden=!(record()?.phase==='floor'&&g.state==='playing'&&nearby());b.disabled=!safe(g)},250);
 b.onclick=()=>{if(!safe(g)||!nearby()||!record())return;p._hfProfessionSave?.();sessionStorage.setItem(KEY,JSON.stringify({phase:'greece',pos:snap(p),vitals:vitals(p)}));b.disabled=true;overlay();const u=new URL('floor02-p630/index.html',root);u.searchParams.set('hftravel','greece');for(const k of ['hfqa','hfpx','hfdebug','hfquality'])if(q.has(k))u.searchParams.set(k,q.get(k));location.replace(u)};
}
