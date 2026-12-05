import {installEpicPortal} from './p599-portal.js';
const KEY='hf610-greek-travel-v1';
function read(){try{return JSON.parse(sessionStorage.getItem(KEY)||'null')}catch{return null}}
function save(t){sessionStorage.setItem(KEY,JSON.stringify(t))}
function button(label,top){const b=document.createElement('button');b.id='hf610-greek-gate';b.textContent=label;b.hidden=true;b.style.cssText='position:fixed;left:50%;top:'+top+'px;transform:translateX(-50%);z-index:100101;background:#231638ee;color:#fff;border:1px solid #e1bd71;border-radius:9px;min-height:44px;padding:9px 14px;font:600 13px system-ui';document.body.append(b);return b}
function url(root,path,q,phase){const u=new URL(path,root);u.searchParams.set('hftravel',phase);for(const k of ['hfqa','hfpx','hfdebug','hfquality','hffixed','hfpace'])if(q.has(k))u.searchParams.set(k,q.get(k));return u}
export async function attachGreekTravel(g,a,root,q,record,store,validGround,safe,overlay,setVitals,vitals){
 const p=g.player,site={x:a.spawn.x-7,z:a.spawn.z};window.__hf610Portal=installEpicPortal(g,site,'ATHENAION');
 const t=read();if(q.get('hftravel')==='greek-return'){if(!t||t.phase!=='return')throw Error('No Greek return token');setVitals(p,t.vitals);sessionStorage.removeItem(KEY);window.__hf610Arrival='floor_01'}
 const b=button('✦ Portal · Athenaion',124);
 setInterval(()=>{b.hidden=!(record()?.phase==='floor'&&g.state==='playing'&&Math.hypot(p.pos.x-site.x,p.pos.z-site.z)<18);b.disabled=!safe(g)},250);
 b.onclick=()=>{if(!safe(g)||!record())return;save({phase:'greece',vitals:vitals(p)});overlay();location.replace(url(root,'floor02-p614/index.html',q,'greece'))};
}
export async function greekStart(){
 const q=new URLSearchParams(location.search),root=new URL('../',location.href);let a;
 for(let i=0;i<3600;i++){if(window.__RENDER_ERROR)throw Error(window.__RENDER_ERROR);a=window.__MW?.hfAvatar;if(window.__MW?.ready&&a?.frames>2)break;await new Promise(r=>setTimeout(r,150))}
 if(!a||!window.__MW?.ready)throw Error('Athenaion not ready');
 const g=window.__game,p=g.player,t=read();
 const apply=v=>{if(!v)return;for(const [key,max,source] of [['health','healthMax','health'],['stamina','staminaMax','stamina'],['_hfMana','_hfManaMax','mana']])if(Number.isFinite(v[source])&&Number.isFinite(p[max]))p[key]=Math.min(p[max],v[source])};
 if(q.get('hftravel')==='greece'){if(!t||t.phase!=='greece')throw Error('Missing Greek token');apply(t.vitals)}
 window.__hf610Portal=installEpicPortal(g,a.portalPos,'MONOLITH');
 // Athenaion replaces Three's fog vertex chunk with an expression referencing
 // transformed, which SpriteMaterial does not define. This UI billboard should
 // be fog-independent; keep atmosphere on the surrounding 3D architecture.
 if(!window.__hf610Portal)throw Error('Missing Athenaion portal');
 window.__hf610Portal.traverse(o=>{if(o.material?.isSpriteMaterial){o.material.fog=false;o.material.needsUpdate=true}});
 window.__hf610Arrival='floor_02';document.documentElement.classList.remove('hf594-transit');
 const b=button('✦ Portal · Volver a Monolith',72);
 setInterval(()=>{b.hidden=!(read()?.phase==='greece'&&g.state==='playing'&&Math.hypot(p.pos.x-a.portalPos.x,p.pos.z-a.portalPos.z)<18);b.disabled=!p.grounded||p.state!=='move'},250);
 b.onclick=()=>{if(!p.grounded||!read())return;save({phase:'return',vitals:{health:p.health,stamina:p.stamina,mana:p._hfMana}});document.documentElement.classList.add('hf594-transit');location.replace(url(root,'floor01-p599/tower-p614.html',q,'greek-return'))};
}
