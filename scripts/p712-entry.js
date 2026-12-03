import {regionManager} from './p712-region-manager.mjs';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function boot(){
 const deadline=performance.now()+900000;
 while(!window.__game?.arch?.group||!window.__hero?.diagnostics||!window.__hfP555Regions||!window.__director){if(window.__RENDER_ERROR)throw Error(window.__RENDER_ERROR);if(performance.now()>deadline)throw Error('Native world not ready');await sleep(100)}
 const g=window.__game,manager=regionManager(g,[
  {id:'arvelia',bounds:[520,2230,-1430,-220],preload:650,module:()=>import('./p712-arvelia-plaza.js')},
  {id:'monolith',bounds:[2400,7200,-3100,-480],preload:650,module:()=>import('./p712-monolith.js')}
 ]);
 const panel=document.createElement('div');panel.style.cssText='position:fixed;right:12px;top:65px;z-index:100079;background:#201832df;color:#ffe4b6;border:1px solid #ba9a61;border-radius:7px;padding:6px;max-width:170px;font:11px system-ui';
 const ar=document.createElement('button'),mo=document.createElement('button'),st=document.createElement('div');ar.id='hf712-travel';ar.textContent='Ir a plaza Arvelia';mo.id='hf712-monolith';mo.textContent='Activar Monolith';
 for(const b of [ar,mo])b.style.cssText='display:block;width:100%;padding:6px;margin:3px 0;background:#3b2857;color:#ffe4b6;border:1px solid #ae9662;border-radius:4px';panel.append(ar,mo,st);document.body.append(panel);
 ar.onclick=async()=>{ar.disabled=true;try{const a=await manager.load('arvelia');st.textContent=a.travel()?'Plaza alcanzada':'Aterrizá y salí del combate para viajar'}catch(e){st.textContent=String(e)}finally{ar.disabled=false}};
 mo.onclick=async()=>{mo.disabled=true;try{await manager.load('monolith');st.textContent='Monolith disponible; usá su mirador'}catch(e){st.textContent=String(e)}finally{mo.disabled=false}};
 let i=0;g.pipe.onBeforeScene.push(()=>{if(++i%12)return;panel.style.display=g.state==='playing'?'block':'none';const p=g.player.pos;manager.tick(p.x,p.z);const s=manager.status();if(s.monolith.status==='ready')mo.hidden=true});
 window.__hf712={...manager,engine:{scene:g.pipe.scene,renderer:g.pipe.renderer,player:g.player,world:g.world,terrain:g.terrain}};console.info('HF712_MODULAR_READY')
}
boot().catch(e=>{window.__hf712Error=String(e);console.error('HF712',e)});
