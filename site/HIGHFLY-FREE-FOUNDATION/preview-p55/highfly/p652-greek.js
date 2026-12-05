import {installNexus,route,read,write,snap,vitals,finite,NATIVE,GREEK} from './p652-nexus.js';
import {installGreekIntegrity} from './p652-greek-integrity.js';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function start(){
 const deadline=performance.now()+540000;while(!window.__hfU072?.ready||window.__hf630Arrival!=='floor_02'){if(window.__RENDER_ERROR)throw Error(window.__RENDER_ERROR);if(performance.now()>deadline)throw Error('Grecia no recibió el viaje');await pause(100)}
 const g=window.__game,p=g.player,portal=window.__hf630Portal,root=new URL('../',location.href);installGreekIntegrity(g,window.__hfU072.data,portal);
 if(!portal)throw Error('Portal de Athenaion no registrado');
 const x=portal.position.x,z=portal.position.z,y=g.world.floorBelow(x,p.pos.y+3,z,12),site={x,z,y:Number.isFinite(y)?y:p.pos.y,yaw:Math.atan2(p.pos.x-x,p.pos.z-z)};
 const safe=()=>g.state==='playing'&&!g.cine&&!g.people?.talk&&p.grounded&&p.state==='move'&&!p.inCombat&&p.health>0&&!!read(NATIVE)&&!!read(GREEK);
 installNexus(g,'athenaion',portal,site,{safe,near:()=>Math.hypot(p.pos.x-x,p.pos.z-z)<=18,depart(target){
  const t=read(NATIVE),gr=read(GREEK);if(t?.phase!=='floor'||gr?.phase!=='greece'||!finite(t.returnPos))throw Error('Viaje sin registro válido');
  p._hfProfessionSave?.();const v=vitals(p);
  if(target==='aetheria'){write(NATIVE,{...t,phase:'return',vitals:v});sessionStorage.removeItem(GREEK);location.replace(route(root,target,'return'))}
  else if(target==='monolith'){if(gr.from==='monolith'&&finite(gr.pos)){write(GREEK,{...gr,phase:'return',vitals:v});location.replace(route(root,target,'greek-return'))}else{write(NATIVE,{...t,phase:'floor',vitals:v});sessionStorage.removeItem(GREEK);location.replace(route(root,target,'floor'))}}
 }});
}
start().catch(e=>{window.__hf640Error=String(e);console.error('NEXUS',e);const b=document.createElement('div');b.textContent='Nexus: '+e.message;b.style.cssText='position:fixed;top:90px;left:10px;color:white;background:#601b2c;padding:8px;z-index:100100';document.body.append(b)});
